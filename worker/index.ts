interface D1Result<T = Record<string, unknown>> { results?: T[]; success: boolean; }
interface D1PreparedStatement {
  bind(...values: unknown[]): D1PreparedStatement;
  first<T = Record<string, unknown>>(): Promise<T | null>;
  all<T = Record<string, unknown>>(): Promise<D1Result<T>>;
  run(): Promise<D1Result>;
}
interface D1Database { prepare(query: string): D1PreparedStatement; }
interface Env { DB: D1Database; FRONTEND_ORIGINS: string; BOT_TOKEN?: string; BOT_ADMIN_CHAT_ID?: string; CARD_NUMBER?: string; CARD_HOLDER?: string; }
interface AdminSession { user_id: string; role: string; status: string; }
interface NodeCredential { node_id: string; revoked_at: string | null; node_status: string; }

const ENGINE_IDS = new Set(['xray','sing-box','openvpn','wireguard','shadowsocks','hysteria2','tuic','ipsec','openconnect']);
const MAX_BODY_BYTES = 24 * 1024;

function json(data: unknown, status = 200, headers: HeadersInit = {}): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...headers },
  });
}
async function sha256(value: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return Array.from(new Uint8Array(digest)).map((byte) => byte.toString(16).padStart(2, '0')).join('');
}
function randomToken(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}
function cookieValue(request: Request, name: string): string {
  const item = (request.headers.get('Cookie') ?? '').split(';').map((part) => part.trim()).find((part) => part.startsWith(name + '='));
  return item ? decodeURIComponent(item.slice(name.length + 1)) : '';
}
async function readJson<T>(request: Request): Promise<T | null> {
  const length = Number(request.headers.get('Content-Length') ?? 0);
  if (length > MAX_BODY_BYTES) return null;
  const raw = await request.text();
  if (new TextEncoder().encode(raw).byteLength > MAX_BODY_BYTES) return null;
  try { return JSON.parse(raw) as T; } catch { return null; }
}
function safeText(value: unknown, max = 120): string {
  return typeof value === 'string' ? value.trim().slice(0, max) : '';
}
function numberOrNull(value: unknown, min: number, max: number): number | null {
  return typeof value === 'number' && Number.isFinite(value) && value >= min && value <= max ? value : null;
}
function corsHeaders(request: Request, env: Env): Headers {
  const origin = request.headers.get('Origin') ?? '';
  const allowed = env.FRONTEND_ORIGINS.split(',').map((value) => value.trim()).filter(Boolean);
  const headers = new Headers({
    Vary: 'Origin',
    'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type,Authorization,X-Requested-With,Accept',
    'Access-Control-Allow-Credentials': 'true',
    'Access-Control-Max-Age': '86400',
  });
  if (allowed.includes(origin)) headers.set('Access-Control-Allow-Origin', origin);
  return headers;
}
async function audit(env: Env, actor: string | null, nodeId: string | null, action: string, details: Record<string, unknown> = {}): Promise<void> {
  await env.DB.prepare('INSERT INTO infra_audit_events (id,actor_user_id,node_id,action,details_json) VALUES (?,?,?,?,?)')
    .bind(crypto.randomUUID(), actor, nodeId, action, JSON.stringify(details)).run();
}

async function requireAdmin(request: Request, env: Env): Promise<AdminSession | Response> {
  const token = cookieValue(request, 'access_session');
  if (!token || token.length > 512) return json({ error: 'برای این عملیات باید وارد حساب مدیر شوید.' }, 401);
  const session = await env.DB.prepare(
    "SELECT s.user_id,u.role,u.status FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.token_hash=? AND s.expires_at>datetime('now') LIMIT 1"
  ).bind(await sha256(token)).first<AdminSession>();
  if (!session || session.role !== 'admin' || session.status !== 'active') return json({ error: 'دسترسی مدیر تأیید نشد.' }, 403);
  return session;
}

function publicUser(row: Record<string, unknown>): Record<string, unknown> {
  return {
    id: row.id, fullName: row.full_name, organization: row.organization ?? '',
    email: row.email, phone: row.phone ?? '', role: row.role,
    emailVerified: Boolean(row.email_verified), status: row.status,
    twoFactorEnabled: Boolean(row.two_factor_enabled),
    createdAt: row.created_at, lastActiveAt: row.last_active_at,
  };
}
async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const parts = stored.split('$');
  if (parts.length !== 4 || parts[0] !== 'pbkdf2') return false;
  const iterations = Number(parts[1]);
  if (!Number.isInteger(iterations) || iterations < 100000 || iterations > 600000) return false;
  try {
    const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits']);
    const salt = Uint8Array.from(atob(parts[2]), (char) => char.charCodeAt(0));
    const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt, iterations, hash: 'SHA-256' }, key, 256);
    return btoa(String.fromCharCode(...new Uint8Array(bits))) === parts[3];
  } catch { return false; }
}
async function handleAuth(request: Request, env: Env, path: string): Promise<Response | null> {
  const token = cookieValue(request, 'access_session');
  if (path === '/api/v1/auth/me' && request.method === 'GET') {
    if (!token) return json({ data: null });
    const row = await env.DB.prepare(
      "SELECT u.*,s.id AS session_id,s.expires_at FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.token_hash=? AND s.expires_at>datetime('now') AND u.status='active' LIMIT 1"
    ).bind(await sha256(token)).first<Record<string, unknown>>();
    if (!row) return json({ data: null });
    return json({ data: { user: publicUser(row), mode: 'workers-session', sessionId: row.session_id, expiresAt: row.expires_at } });
  }
  if (path === '/api/v1/auth/logout' && request.method === 'POST') {
    if (token) await env.DB.prepare('DELETE FROM sessions WHERE token_hash=?').bind(await sha256(token)).run();
    return json({ data: { message: 'خروج انجام شد.' } }, 200, {
      'Set-Cookie': 'access_session=; Path=/; HttpOnly; Secure; SameSite=None; Max-Age=0',
    });
  }
  if (path === '/api/v1/auth/login' && request.method === 'POST') {
    const body = await readJson<{ email?: unknown; password?: unknown }>(request);
    const email = safeText(body?.email, 254).toLowerCase();
    const password = typeof body?.password === 'string' ? body.password : '';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length < 1 || password.length > 256) {
      return json({ error: 'اطلاعات ورود معتبر نیست.' }, 400);
    }
    const ip = request.headers.get('CF-Connecting-IP') ?? 'unknown';
    const rateKey = await sha256(email + '|' + ip);
    const rate = await env.DB.prepare('SELECT attempts,window_started_at,locked_until FROM auth_login_attempts WHERE identifier_hash=?')
      .bind(rateKey).first<{ attempts: number; window_started_at: string; locked_until: string | null }>();
    if (rate?.locked_until && Date.parse(rate.locked_until.replace(' ', 'T') + 'Z') > Date.now()) {
      return json({ error: 'تعداد تلاش‌ها بیش از حد است؛ بعداً دوباره تلاش کنید.' }, 429);
    }
    const user = await env.DB.prepare('SELECT * FROM users WHERE email=? LIMIT 1').bind(email).first<Record<string, unknown>>();
    const valid = !!user && user.status === 'active' && Number(user.email_verified) === 1 &&
      await verifyPassword(password, String(user.password_hash ?? ''));
    if (!valid) {
      const fresh = !rate || Date.now() - Date.parse(rate.window_started_at.replace(' ', 'T') + 'Z') > 900000;
      const attempts = fresh ? 1 : rate!.attempts + 1;
      const lockedUntil = attempts >= 8 ? new Date(Date.now() + 900000).toISOString().replace('T', ' ').slice(0, 19) : null;
      await env.DB.prepare(
        "INSERT INTO auth_login_attempts(identifier_hash,attempts,window_started_at,locked_until) VALUES(?,?,datetime('now'),?) ON CONFLICT(identifier_hash) DO UPDATE SET attempts=excluded.attempts,window_started_at=CASE WHEN ?=1 THEN datetime('now') ELSE auth_login_attempts.window_started_at END,locked_until=excluded.locked_until"
      ).bind(rateKey, attempts, lockedUntil, fresh ? 1 : 0).run();
      return json({ error: 'ایمیل یا رمز عبور اشتباه است.' }, 401);
    }
    await env.DB.prepare('DELETE FROM auth_login_attempts WHERE identifier_hash=?').bind(rateKey).run();
    const sessionToken = randomToken();
    const sessionId = crypto.randomUUID();
    const expiresAt = new Date(Date.now() + 604800000).toISOString().replace('T', ' ').slice(0, 19);
    await env.DB.prepare('INSERT INTO sessions(id,user_id,token_hash,device_label,ip_hint,expires_at) VALUES(?,?,?,?,?,?)')
      .bind(sessionId, user.id, await sha256(sessionToken), safeText(request.headers.get('User-Agent'), 180) || 'Browser', ip.slice(0, 64), expiresAt).run();
    await env.DB.prepare("UPDATE users SET last_active_at=datetime('now') WHERE id=?").bind(user.id).run();
    return json({ data: { user: publicUser(user), mode: 'workers-session', sessionId, expiresAt } }, 200, {
      'Set-Cookie': 'access_session=' + sessionToken + '; Path=/; HttpOnly; Secure; SameSite=None; Max-Age=604800',
    });
  }
  if (['/api/v1/auth/register','/api/v1/auth/forgot-password','/api/v1/auth/reset-password','/api/v1/auth/verify-email'].includes(path) && request.method === 'POST') {
    return json({ error: 'این قابلیت تا زمان راه‌اندازی امن سرویس ایمیل و تأیید حساب فعال نیست.' }, 503);
  }
  return null;
}

async function handleHeartbeat(request: Request, env: Env, nodeId: string): Promise<Response> {
  const header = request.headers.get('Authorization') ?? '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : '';
  if (!token || token.length > 512) return json({ error: 'اعتبارنامه Agent نامعتبر است.' }, 401);
  const credential = await env.DB.prepare(
    'SELECT c.node_id,c.revoked_at,n.status AS node_status FROM infra_node_credentials c JOIN infra_nodes n ON n.id=c.node_id WHERE c.token_hash=? AND c.node_id=? LIMIT 1'
  ).bind(await sha256(token), nodeId).first<NodeCredential>();
  if (!credential || credential.revoked_at) return json({ error: 'اعتبارنامه Agent لغو شده یا معتبر نیست.' }, 401);
  if (credential.node_status === 'disabled') return json({ error: 'این نود توسط مدیر غیرفعال شده است.' }, 403);

  const body = await readJson<{
    hostname?: unknown; osName?: unknown; agentVersion?: unknown;
    engines?: unknown;
    metrics?: { cpuPercent?: unknown; memoryUsedBytes?: unknown; memoryTotalBytes?: unknown; diskUsedBytes?: unknown; diskTotalBytes?: unknown; uptimeSeconds?: unknown };
  }>(request);
  if (!body || !Array.isArray(body.engines) || body.engines.length > ENGINE_IDS.size) return json({ error: 'گزارش موجودی نامعتبر است.' }, 400);
  const engines = body.engines.filter((item): item is Record<string, unknown> =>
    !!item && typeof item === 'object' && ENGINE_IDS.has(String((item as Record<string, unknown>).engineId)));
  if (engines.length !== body.engines.length) return json({ error: 'شناسه یکی از هسته‌ها پشتیبانی نمی‌شود.' }, 400);
  const engineIds = engines.map((engine) => String(engine.engineId));
  if (new Set(engineIds).size !== engineIds.length) return json({ error: 'گزارش هسته‌ها دارای شناسه تکراری است.' }, 400);

  const now = new Date().toISOString().slice(0, 19).replace('T', ' ');
  const receivedAt = new Date().toISOString();
  await env.DB.prepare("UPDATE infra_nodes SET hostname=?,os_name=?,agent_version=?,status='online',last_seen_at=?,updated_at=datetime('now') WHERE id=?")
    .bind(safeText(body.hostname, 180), safeText(body.osName, 120), safeText(body.agentVersion, 40), now, nodeId).run();
  const observedIds = engines.map((engine) => String(engine.engineId));
  if (observedIds.length === 0) {
    await env.DB.prepare('DELETE FROM infra_engine_inventory WHERE node_id=?').bind(nodeId).run();
  } else {
    const placeholders = observedIds.map(() => '?').join(',');
    await env.DB.prepare('DELETE FROM infra_engine_inventory WHERE node_id=? AND engine_id NOT IN (' + placeholders + ')')
      .bind(nodeId, ...observedIds).run();
  }
  await env.DB.prepare("DELETE FROM infra_node_metrics WHERE node_id=? AND observed_at < datetime('now','-30 days')").bind(nodeId).run();
  for (const engine of engines) {
    const engineId = String(engine.engineId);
    const state = ['detected','running','stopped','error','unknown'].includes(String(engine.state)) ? String(engine.state) : 'unknown';
    const capabilities = Array.isArray(engine.capabilities) ? engine.capabilities.filter((value) => typeof value === 'string').slice(0, 20) : [];
    await env.DB.prepare(
      'INSERT INTO infra_engine_inventory(id,node_id,engine_id,implementation,version,state,capabilities_json,observed_at) VALUES(?,?,?,?,?,?,?,?) ON CONFLICT(node_id,engine_id) DO UPDATE SET implementation=excluded.implementation,version=excluded.version,state=excluded.state,capabilities_json=excluded.capabilities_json,observed_at=excluded.observed_at'
    ).bind(crypto.randomUUID(), nodeId, engineId, safeText(engine.implementation, 100), safeText(engine.version, 80), state, JSON.stringify(capabilities), now).run();
  }
  const metrics = body.metrics ?? {};
  const memoryTotal = numberOrNull(metrics.memoryTotalBytes, 1, 1e15);
  const diskTotal = numberOrNull(metrics.diskTotalBytes, 1, 1e15);
  const memoryUsedCandidate = numberOrNull(metrics.memoryUsedBytes, 0, 1e15);
  const diskUsedCandidate = numberOrNull(metrics.diskUsedBytes, 0, 1e15);
  const memoryUsed = memoryTotal !== null && memoryUsedCandidate !== null && memoryUsedCandidate <= memoryTotal ? memoryUsedCandidate : null;
  const diskUsed = diskTotal !== null && diskUsedCandidate !== null && diskUsedCandidate <= diskTotal ? diskUsedCandidate : null;
  await env.DB.prepare(
    'INSERT INTO infra_node_metrics(id,node_id,cpu_percent,memory_used_bytes,memory_total_bytes,disk_used_bytes,disk_total_bytes,uptime_seconds) VALUES(?,?,?,?,?,?,?,?)'
  ).bind(
    crypto.randomUUID(), nodeId,
    numberOrNull(metrics.cpuPercent, 0, 100),
    memoryUsed, memoryTotal, diskUsed, diskTotal,
    numberOrNull(metrics.uptimeSeconds, 0, 1e12),
  ).run();
  await env.DB.prepare('UPDATE infra_node_credentials SET last_used_at=datetime(\'now\') WHERE node_id=? AND revoked_at IS NULL').bind(nodeId).run();
  return json({ data: { accepted: true, receivedAt } });
}

async function handleAdmin(request: Request, env: Env, path: string): Promise<Response> {
  const session = await requireAdmin(request, env);
  if (session instanceof Response) return session;

  if (path === '/api/v1/admin/infrastructure' && request.method === 'GET') {
    const nodes = await env.DB.prepare(
      "SELECT n.id,n.name,n.region,n.hostname,n.os_name,n.agent_version,CASE WHEN n.status='online' AND n.last_seen_at<datetime('now','-120 seconds') THEN 'offline' ELSE n.status END AS status,n.last_seen_at,n.created_at,(SELECT cpu_percent FROM infra_node_metrics m WHERE m.node_id=n.id ORDER BY observed_at DESC LIMIT 1) AS cpu_percent,(SELECT memory_used_bytes FROM infra_node_metrics m WHERE m.node_id=n.id ORDER BY observed_at DESC LIMIT 1) AS memory_used_bytes,(SELECT memory_total_bytes FROM infra_node_metrics m WHERE m.node_id=n.id ORDER BY observed_at DESC LIMIT 1) AS memory_total_bytes,(SELECT disk_used_bytes FROM infra_node_metrics m WHERE m.node_id=n.id ORDER BY observed_at DESC LIMIT 1) AS disk_used_bytes,(SELECT disk_total_bytes FROM infra_node_metrics m WHERE m.node_id=n.id ORDER BY observed_at DESC LIMIT 1) AS disk_total_bytes FROM infra_nodes n ORDER BY n.created_at DESC"
    ).all();
    const engines = await env.DB.prepare('SELECT node_id,engine_id,implementation,version,state,capabilities_json,observed_at FROM infra_engine_inventory ORDER BY node_id,engine_id').all();
    return json({ data: { nodes: nodes.results ?? [], engines: engines.results ?? [] } });
  }

  if (path === '/api/v1/admin/service-drafts' && request.method === 'POST') {
    const body = await readJson<{
      name?: unknown; engineId?: unknown; trafficLimitGb?: unknown;
      validityDays?: unknown; deviceLimit?: unknown; idempotencyKey?: unknown;
    }>(request);
    const name = safeText(body?.name, 60);
    const engineId = safeText(body?.engineId, 32);
    const traffic = numberOrNull(body?.trafficLimitGb, 1, 10000);
    const days = numberOrNull(body?.validityDays, 1, 3650);
    const devices = numberOrNull(body?.deviceLimit, 1, 20);
    const key = safeText(body?.idempotencyKey, 128);
    const allowedDraftEngines = new Set(['auto', ...ENGINE_IDS]);
    if (name.length < 2 || !allowedDraftEngines.has(engineId) ||
        traffic === null || !Number.isInteger(traffic) ||
        days === null || !Number.isInteger(days) ||
        devices === null || !Number.isInteger(devices) || key.length < 16) {
      return json({ error: 'اطلاعات پیش‌نویس معتبر نیست؛ مقادیر را بررسی کنید.' }, 400);
    }
    const requestHash = await sha256(JSON.stringify({
      name, engineId, trafficLimitGb: traffic, validityDays: days, deviceLimit: devices,
    }));
    const id = crypto.randomUUID();
    await env.DB.prepare(
      'INSERT INTO vpn_service_drafts(id,created_by,name,engine_id,traffic_limit_gb,validity_days,device_limit,idempotency_key,request_hash) VALUES(?,?,?,?,?,?,?,?,?) ON CONFLICT(created_by,idempotency_key) DO NOTHING'
    ).bind(id, session.user_id, name, engineId, traffic, days, devices, key, requestHash).run();
    const saved = await env.DB.prepare(
      'SELECT id,state,request_hash FROM vpn_service_drafts WHERE created_by=? AND idempotency_key=? LIMIT 1'
    ).bind(session.user_id, key).first<{ id: string; state: string; request_hash: string }>();
    if (!saved) return json({ error: 'ذخیره پیش‌نویس انجام نشد.' }, 500);
    if (saved.request_hash !== requestHash) {
      return json({ error: 'این کلید جلوگیری از درخواست تکراری قبلاً برای اطلاعات دیگری استفاده شده است؛ صفحه را تازه‌سازی و دوباره تلاش کنید.' }, 409);
    }
    if (saved.id !== id) return json({ data: { id: saved.id, state: saved.state, message: 'پیش‌نویس قبلی همین درخواست بازیابی شد.' } });
    await audit(env, session.user_id, null, 'vpn_service_draft.created', {
      draftId: id, engineId, trafficLimitGb: traffic, validityDays: days, deviceLimit: devices,
    });
    return json({ data: { id, state: 'draft', message: 'پیش‌نویس در D1 ذخیره شد؛ هنوز اشتراک واقعی ساخته نشده است.' } }, 201);
  }

  if (path === '/api/v1/admin/service-drafts' && request.method === 'GET') {
    const drafts = await env.DB.prepare(
      'SELECT id,name,engine_id,traffic_limit_gb,validity_days,device_limit,state,created_at FROM vpn_service_drafts WHERE created_by=? ORDER BY created_at DESC LIMIT 100'
    ).bind(session.user_id).all();
    return json({ data: { drafts: drafts.results ?? [] } });
  }

  if (path === '/api/v1/admin/nodes' && request.method === 'POST') {
    const body = await readJson<{ name?: unknown; region?: unknown }>(request);
    const name = safeText(body?.name, 80);
    if (name.length < 2) return json({ error: 'نام نود الزامی است.' }, 400);
    const id = crypto.randomUUID();
    const enrollmentToken = randomToken();
    await env.DB.prepare('INSERT INTO infra_nodes(id,name,region,status) VALUES(?,?,?,?)')
      .bind(id, name, safeText(body?.region, 80), 'pending').run();
    await env.DB.prepare('INSERT INTO infra_node_credentials(id,node_id,token_hash) VALUES(?,?,?)')
      .bind(crypto.randomUUID(), id, await sha256(enrollmentToken)).run();
    await audit(env, session.user_id, id, 'node.created', { name });
    return json({ data: { id, name, enrollmentToken, warning: 'این توکن فقط همین یک‌بار نمایش داده می‌شود.' } }, 201);
  }

  const rotate = path.match(/^\/api\/v1\/admin\/nodes\/([a-f0-9-]+)\/rotate-token$/i);
  if (rotate && request.method === 'POST') {
    const nodeId = rotate[1];
    const exists = await env.DB.prepare('SELECT id FROM infra_nodes WHERE id=?').bind(nodeId).first<{ id: string }>();
    if (!exists) return json({ error: 'نود پیدا نشد.' }, 404);
    const enrollmentToken = randomToken();
    await env.DB.prepare("UPDATE infra_node_credentials SET revoked_at=datetime('now') WHERE node_id=? AND revoked_at IS NULL")
      .bind(nodeId).run();
    await env.DB.prepare('INSERT INTO infra_node_credentials(id,node_id,token_hash) VALUES(?,?,?)')
      .bind(crypto.randomUUID(), nodeId, await sha256(enrollmentToken)).run();
    await audit(env, session.user_id, nodeId, 'node.credential_rotated');
    return json({ data: { enrollmentToken, warning: 'توکن قبلی لغو شد؛ این مقدار فقط یک‌بار نمایش داده می‌شود.' } });
  }
  return json({ error: 'مسیر مدیریتی پیدا نشد.' }, 404);
}


function escapeTelegramHtml(value: string): string {
  return value.replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char] ?? char);
}
const OFFICIAL_VPN_PLANS = [
  { id: 'vpn10', gb: 10, price: 40000 },
  { id: 'vpn20', gb: 20, price: 75000 },
  { id: 'vpn30', gb: 30, price: 110000 },
  { id: 'vpn50', gb: 50, price: 180000 },
  { id: 'vpn100', gb: 100, price: 350000 },
  { id: 'vpn200', gb: 200, price: 680000 },
  { id: 'vpn300', gb: 300, price: 990000 },
  { id: 'vpn400', gb: 400, price: 1280000 },
] as const;

async function handleVpnWebOrder(request: Request, env: Env, path: string): Promise<Response | null> {
  if (path === '/api/v1/vpn/plans' && request.method === 'GET') return json({ data: { plans: OFFICIAL_VPN_PLANS } });
  const origin = request.headers.get('Origin') ?? '';
  const allowed = env.FRONTEND_ORIGINS.split(',').map((v) => v.trim()).filter(Boolean);
  if (path === '/api/v1/vpn/orders' && request.method === 'POST') {
    if (!origin || !allowed.includes(origin)) return json({ error: 'مبدأ ثبت سفارش مجاز نیست.' }, 403);
    const body = await readJson<{planId?:unknown;fullName?:unknown;telegramUsername?:unknown;phone?:unknown;note?:unknown}>(request);
    const plan = OFFICIAL_VPN_PLANS.find((p) => p.id === safeText(body?.planId, 20));
    const fullName = safeText(body?.fullName, 80);
    const username = safeText(body?.telegramUsername, 40).replace(/^@/, '');
    if (!plan || fullName.length < 2 || !/^[A-Za-z0-9_]{5,32}$/.test(username)) return json({ error: 'اطلاعات سفارش معتبر نیست.' }, 400);
    if (!env.CARD_NUMBER || !env.CARD_HOLDER) return json({ error: 'اطلاعات کارت پرداخت هنوز در تنظیمات امن سرور ثبت نشده است.' }, 503);
    const id = crypto.randomUUID();
    const publicId = id.replace(/-/g, '').slice(0, 10).toUpperCase();
    const customerToken = randomToken();
    const adminToken = randomToken();
    await env.DB.prepare('INSERT INTO limoovpn_orders(id,public_id,plan_id,plan_gb,amount_toman,full_name,telegram_username,phone,note,customer_token_hash,admin_token_hash) VALUES(?,?,?,?,?,?,?,?,?,?,?)')
      .bind(id, publicId, plan.id, plan.gb, plan.price, fullName, username, safeText(body?.phone,32), safeText(body?.note,240), await sha256(customerToken), await sha256(adminToken)).run();
    return json({ data: { orderId: publicId, customerToken, amount: plan.price, planGb: plan.gb, cardNumber: env.CARD_NUMBER, cardHolder: env.CARD_HOLDER } }, 201);
  }
  const receiptMatch = path.match(/^\/api\/v1\/vpn\/orders\/([A-Z0-9]+)\/receipt$/);
  if (receiptMatch && request.method === 'POST') {
    if (!origin || !allowed.includes(origin)) return json({ error: 'مبدأ درخواست مجاز نیست.' }, 403);
    if (!env.BOT_TOKEN || !env.BOT_ADMIN_CHAT_ID) return json({ error: 'اتصال ربات مدیر پیکربندی نشده است.' }, 503);
    const form = await request.formData();
    const token = safeText(form.get('token'), 128);
    const receipt = form.get('receipt');
    if (!(receipt instanceof File) || receipt.size < 1 || receipt.size > 5 * 1024 * 1024 || !['image/jpeg','image/png','image/webp'].includes(receipt.type)) return json({ error: 'رسید باید تصویر JPG، PNG یا WEBP و حداکثر ۵ مگابایت باشد.' }, 400);
    const order = await env.DB.prepare('SELECT * FROM limoovpn_orders WHERE public_id=? AND customer_token_hash=? LIMIT 1').bind(receiptMatch[1], await sha256(token)).first<Record<string,unknown>>();
    if (!order) return json({ error: 'سفارش یا کد پیگیری معتبر نیست.' }, 404);
    if (order.status !== 'awaiting_receipt' && order.status !== 'rejected') return json({ error: 'رسید این سفارش قبلاً ارسال شده یا در حال بررسی است.' }, 409);
    const adminToken = randomToken();
    await env.DB.prepare('UPDATE limoovpn_orders SET admin_token_hash=?,updated_at=datetime(\'now\') WHERE id=?').bind(await sha256(adminToken), order.id).run();
    const reviewUrl = new URL('/api/v1/vpn/admin-review', request.url);
    reviewUrl.searchParams.set('token', adminToken);
    const caption = ['🍋 <b>رسید پرداخت جدید LIMOOVPN</b>','کد سفارش: <code>'+escapeTelegramHtml(String(order.public_id))+'</code>','بسته: <b>'+Number(order.plan_gb)+' گیگابایت</b>','مبلغ: <b>'+Number(order.amount_toman).toLocaleString('fa-IR')+' تومان</b>','نام: '+escapeTelegramHtml(String(order.full_name)),'تلگرام: @'+escapeTelegramHtml(String(order.telegram_username)),order.phone ? 'تماس: '+escapeTelegramHtml(String(order.phone)) : '',order.note ? 'توضیحات: '+escapeTelegramHtml(String(order.note)) : ''].filter(Boolean).join('\n');
    const data = new FormData();
    data.set('chat_id', env.BOT_ADMIN_CHAT_ID);
    data.set('photo', receipt, 'receipt.'+(receipt.type === 'image/png' ? 'png' : receipt.type === 'image/webp' ? 'webp' : 'jpg'));
    data.set('caption', caption);
    data.set('parse_mode', 'HTML');
    data.set('reply_markup', JSON.stringify({ inline_keyboard: [[{ text: 'بررسی و تأیید / رد سفارش', url: reviewUrl.toString() }]] }));
    const sent = await fetch('https://api.telegram.org/bot'+env.BOT_TOKEN+'/sendPhoto', { method: 'POST', body: data });
    const result = await sent.json().catch(() => ({})) as {ok?:boolean};
    if (!sent.ok || !result.ok) return json({ error: 'ارسال رسید به تلگرام ناموفق بود؛ دوباره تلاش کنید.' }, 502);
    await env.DB.prepare("UPDATE limoovpn_orders SET status='awaiting_review',updated_at=datetime('now') WHERE id=?").bind(order.id).run();
    return json({ data: { status: 'awaiting_review', message: 'رسید برای مدیر ارسال شد و در انتظار بررسی است.' } });
  }
  const statusMatch = path.match(/^\/api\/v1\/vpn\/orders\/([A-Z0-9]+)$/);
  if (statusMatch && request.method === 'GET') {
    const token = new URL(request.url).searchParams.get('token') || '';
    const order = await env.DB.prepare('SELECT public_id,plan_gb,amount_toman,status,delivery_started_at,config_link,reject_reason FROM limoovpn_orders WHERE public_id=? AND customer_token_hash=? LIMIT 1').bind(statusMatch[1], await sha256(token)).first<Record<string,unknown>>();
    if (!order) return json({ error: 'سفارش یا کد پیگیری معتبر نیست.' }, 404);
    const started = order.delivery_started_at ? Date.parse(String(order.delivery_started_at).replace(' ','T')+'Z') : null;
    const remaining = started === null ? null : Math.max(0, 600-Math.floor((Date.now()-started)/1000));
    const visibleStatus = order.config_link ? 'completed' : order.status;
    if (visibleStatus === 'completed' && order.status !== 'completed') {
      await env.DB.prepare("UPDATE limoovpn_orders SET status='completed',updated_at=datetime('now') WHERE public_id=? AND status='approved'").bind(order.public_id).run();
    }
    return json({ data: { orderId: order.public_id, planGb: order.plan_gb, amount: order.amount_toman, status: visibleStatus, remainingSeconds: remaining, configLink: visibleStatus === 'completed' ? order.config_link ?? null : null, rejectReason: order.reject_reason ?? null } });
  }
  if (path === '/api/v1/vpn/admin-review' && request.method === 'GET') {
    const token = new URL(request.url).searchParams.get('token') || '';
    const order = await env.DB.prepare('SELECT public_id,plan_gb,amount_toman,full_name,telegram_username,status FROM limoovpn_orders WHERE admin_token_hash=? LIMIT 1').bind(await sha256(token)).first<Record<string,unknown>>();
    if (!order) return new Response('لینک بررسی نامعتبر یا منقضی شده است.', {status:404});
    const html = `<!doctype html><html lang="fa" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#080b12"><title>مرکز بررسی سفارش | LIMOO VPN</title><style>
      *{box-sizing:border-box}body{margin:0;min-height:100vh;padding:24px;background:radial-gradient(ellipse at 50% -15%,#283719 0,transparent 48%),#070a10;color:#edf2f7;font-family:Tahoma,Arial,sans-serif;display:grid;place-items:center}
      main{width:min(100%,560px);border:1px solid #ffffff1a;border-radius:28px;background:linear-gradient(145deg,#111a27f5,#0b111bf5);padding:clamp(22px,5vw,36px);box-shadow:0 28px 90px #0009}
      .brand{display:flex;align-items:center;gap:12px;color:#c6f432;font-size:11px;letter-spacing:3px;font-weight:bold}.mark{width:38px;height:38px;border-radius:13px;display:grid;place-items:center;background:#c6f43216;border:1px solid #c6f43255;font-size:20px}
      h1{font-size:23px;margin:22px 0 8px;color:#fff}.sub{color:#91a0b4;font-size:12px;line-height:2}.grid{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:24px 0}.item{padding:14px;border:1px solid #ffffff12;background:#ffffff06;border-radius:15px}.item small{display:block;color:#8290a4;font-size:10px;margin-bottom:8px}.item b{font-size:14px;color:#fff;overflow-wrap:anywhere}.field{margin-top:18px}.field label{display:block;font-size:12px;color:#b9c3d1;margin-bottom:9px}.field input,.field textarea{width:100%;border:1px solid #ffffff20;background:#070b12;color:#fff;border-radius:13px;padding:14px;font:13px Tahoma;outline:none}.field input:focus,.field textarea:focus{border-color:#c6f43299}.field textarea{min-height:86px;resize:vertical;line-height:1.8}.hint{font-size:10px;color:#78879b;line-height:1.9;margin-top:8px}.actions{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:22px}.btn{border:0;border-radius:13px;padding:15px;font-weight:bold;font-family:Tahoma;cursor:pointer}.approve{background:#c6f432;color:#101407}.reject{background:#ffffff0b;color:#f4a4a4;border:1px solid #f8717133}.btn:disabled{opacity:.5;cursor:wait}#out{margin:18px 0 0;padding:13px;border-radius:12px;background:#ffffff08;color:#c6f432;font-size:12px;line-height:1.9;display:none}.foot{margin-top:24px;border-top:1px solid #ffffff12;padding-top:16px;color:#657389;font-size:10px;text-align:center}
      @media(max-width:420px){.grid{grid-template-columns:1fr 1fr}.actions{grid-template-columns:1fr}}
      </style></head><body><main><div class="brand"><span class="mark">L</span><span>LIMOO VPN · ACCESS NETWORK</span></div><h1>مرکز بررسی و تحویل سفارش</h1><p class="sub">ابتدا رسید را تأیید کن تا زمان آماده‌سازی شروع شود. هر زمان کانفیگ آماده شد، آن را جداگانه ارسال کن تا همان لحظه برای مشتری نمایش داده شود.</p>
      <div class="grid"><div class="item"><small>کد سفارش</small><b>#${escapeTelegramHtml(String(order.public_id))}</b></div><div class="item"><small>وضعیت فعلی</small><b>${escapeTelegramHtml(String(order.status))}</b></div><div class="item"><small>مشتری</small><b>${escapeTelegramHtml(String(order.full_name))}</b></div><div class="item"><small>آیدی تلگرام</small><b dir="ltr">@${escapeTelegramHtml(String(order.telegram_username))}</b></div><div class="item"><small>حجم بسته</small><b>${Number(order.plan_gb).toLocaleString('fa-IR')} گیگابایت</b></div><div class="item"><small>مبلغ پرداختی</small><b>${Number(order.amount_toman).toLocaleString('fa-IR')} تومان</b></div></div>
      <div class="field"><label for="config">لینک کانفیگ مشتری</label><textarea id="config" dir="ltr" placeholder="vless://… یا https://…"></textarea><p class="hint">این بخش فقط برای ارسال کانفیگ است. با ثبت کانفیگ، لینک بلافاصله در صفحه مشتری نمایش داده می‌شود و تایمر ندارد.</p></div>
      <div class="field"><label for="reason">دلیل رد رسید (فقط در صورت رد)</label><input id="reason" maxlength="240" placeholder="مثلاً مبلغ واریزی با مبلغ سفارش مطابقت ندارد"/></div>
      <div class="actions"><button id="approve" class="btn approve" onclick="act('approve')">فقط تأیید رسید و شروع تایمر</button><button id="deliver" class="btn approve" onclick="act('deliver')">ارسال فوری کانفیگ آماده</button><button id="reject" class="btn reject" onclick="act('reject')">رد رسید</button></div><div id="out" role="status" aria-live="polite"></div><div class="foot">SECURE ORDER REVIEW · این لینک محرمانه است و فقط برای بررسی همین سفارش استفاده می‌شود.</div>
      </main><script>const token='${token}';async function act(decision){const out=document.getElementById('out');const buttons=[document.getElementById('approve'),document.getElementById('deliver'),document.getElementById('reject')];const config=document.getElementById('config').value.trim();const reason=document.getElementById('reason').value.trim();if(decision==='deliver'&&!config){out.style.display='block';out.textContent='برای ارسال فوری، لینک کانفیگ را وارد کن.';return;}buttons.forEach(b=>b.disabled=true);out.style.display='block';out.textContent='در حال ثبت عملیات…';try{const response=await fetch(location.pathname+location.search,{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify({token,decision,configLink:config,rejectReason:reason})});const data=await response.json();if(!response.ok)throw new Error(data.error||'ثبت عملیات ناموفق بود.');out.textContent=data.data?.message||'عملیات با موفقیت ثبت شد.';out.style.background='#c6f43218';out.style.color='#d9ff70';if(decision==='deliver'||decision==='reject'){document.getElementById('config').disabled=true;document.getElementById('reason').disabled=true;}}catch(error){out.textContent=error instanceof Error?error.message:'خطای ارتباط با سرور';buttons.forEach(b=>b.disabled=false);}}</script></body></html>`;
    return new Response(html, {headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
  }
  if (path === '/api/v1/vpn/admin-review' && request.method === 'POST') {
    const body = await readJson<{token?:unknown;decision?:unknown;configLink?:unknown;rejectReason?:unknown}>(request);
    const token = safeText(body?.token,128);
    const decision = safeText(body?.decision,10);
    const configLink = safeText(body?.configLink,8192);
    const rejectReason = safeText(body?.rejectReason,240);
    if (!token || !['approve','deliver','reject'].includes(decision)) return json({error:'درخواست معتبر نیست.'},400);
    const order = await env.DB.prepare('SELECT id,status FROM limoovpn_orders WHERE admin_token_hash=? LIMIT 1').bind(await sha256(token)).first<{id:string;status:string}>();
    if (!order) return json({error:'لینک بررسی نامعتبر یا قبلاً استفاده شده است.'},404);
    if (decision === 'approve') {
      if (order.status !== 'awaiting_review') return json({error:'این رسید قبلاً بررسی شده است.'},409);
      await env.DB.prepare("UPDATE limoovpn_orders SET status='approved',config_link=NULL,reject_reason=NULL,delivery_started_at=datetime('now'),updated_at=datetime('now') WHERE id=? AND status='awaiting_review'").bind(order.id).run();
      return json({data:{status:'approved',message:'رسید تأیید شد؛ تایمر ۱۰ دقیقه‌ای از همین لحظه شروع شد. هر زمان کانفیگ آماده شد، آن را جداگانه ارسال کن تا فوری نمایش داده شود.'}});
    }
    if (decision === 'deliver') {
      if (order.status !== 'approved') return json({error:'ابتدا باید رسید پرداخت را تأیید کنی.'},409);
      if (!/^(https:\/\/|vless:\/\/|vmess:\/\/|trojan:\/\/|ss:\/\/|hysteria2:\/\/|tuic:\/\/|wireguard:\/\/)[^\s]+$/i.test(configLink) || configLink.length < 12) {
        return json({error:'لینک کانفیگ معتبر وارد کنید.'},400);
      }
      await env.DB.prepare("UPDATE limoovpn_orders SET status='completed',config_link=?,admin_token_hash='',updated_at=datetime('now') WHERE id=? AND status='approved'").bind(configLink,order.id).run();
      return json({data:{status:'completed',message:'کانفیگ با موفقیت ارسال شد و همین حالا برای مشتری قابل مشاهده است.'}});
    }
    if (order.status !== 'awaiting_review') return json({error:'فقط رسیدهای در انتظار بررسی قابل رد هستند.'},409);
    await env.DB.prepare("UPDATE limoovpn_orders SET status='rejected',config_link=NULL,reject_reason=?,admin_token_hash='',updated_at=datetime('now') WHERE id=? AND status='awaiting_review'").bind(rejectReason || 'رسید پرداخت تأیید نشد؛ لطفاً رسید را دوباره بررسی و ارسال کنید.',order.id).run();
    return json({data:{status:'rejected',message:'رسید رد شد؛ مشتری می‌تواند رسید جدید ارسال کند.'}});
  }
  return null;
}
export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const cors = corsHeaders(request, env);
    const origin = request.headers.get('Origin');
    const allowedOrigins = env.FRONTEND_ORIGINS.split(',').map((value) => value.trim()).filter(Boolean);
    const isSameOriginAdminReview = url.pathname === '/api/v1/vpn/admin-review' && origin === url.origin;
    if (origin && !allowedOrigins.includes(origin) && !isSameOriginAdminReview) return json({ error: 'مبدأ درخواست مجاز نیست.' }, 403);
    // Cookie-authenticated state changes must carry an exact allow-listed browser Origin.
    // The Agent heartbeat uses bearer credentials and is intentionally handled separately.
    const isCookieMutation = request.method !== 'GET' && request.method !== 'HEAD' &&
      (url.pathname.startsWith('/api/v1/admin/') ||
       ['/api/v1/auth/login','/api/v1/auth/logout','/api/v1/auth/register',
        '/api/v1/auth/forgot-password','/api/v1/auth/reset-password','/api/v1/auth/verify-email'].includes(url.pathname));
    if (isCookieMutation && (!origin || !allowedOrigins.includes(origin))) {
      return json({ error: 'مبدأ درخواست برای این عملیات تأیید نشد.' }, 403);
    }
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    let response: Response;
    try {
      const vpnOrderResponse = await handleVpnWebOrder(request, env, url.pathname);
      if (vpnOrderResponse) {
        response = vpnOrderResponse;
      } else {
        const authResponse = await handleAuth(request, env, url.pathname);
        if (authResponse) {
          response = authResponse;
        } else {
          const heartbeat = url.pathname.match(/^\/api\/v1\/agent\/nodes\/([a-f0-9-]+)\/heartbeat$/i);
          if (heartbeat && request.method === 'POST') {
            response = await handleHeartbeat(request, env, heartbeat[1]);
          } else if (url.pathname.startsWith('/api/v1/admin/')) {
            response = await handleAdmin(request, env, url.pathname);
          } else if (url.pathname === '/health' && request.method === 'GET') {
            response = json({ data: { service: 'ACCESS Infrastructure API', status: 'ok' } });
          } else {
            response = json({ error: 'مسیر پیدا نشد.' }, 404);
          }
        }
      }
    } catch {
      response = json({ error: 'خطای داخلی سرویس. شناسه پیگیری را با پشتیبانی در میان بگذارید.' }, 500);
    }
    cors.forEach((value, key) => response.headers.set(key, value));
    return response;
  },
};

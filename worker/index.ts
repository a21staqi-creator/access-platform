interface D1Result<T = Record<string, unknown>> { results?: T[]; success: boolean; meta?: { changes?: number }; }
interface D1PreparedStatement {
  bind(...values: unknown[]): D1PreparedStatement;
  first<T = Record<string, unknown>>(): Promise<T | null>;
  all<T = Record<string, unknown>>(): Promise<D1Result<T>>;
  run(): Promise<D1Result>;
}
interface D1Database {
  prepare(query: string): D1PreparedStatement;
  batch<T = unknown>(statements: D1PreparedStatement[]): Promise<D1Result<T>[]>;
}
interface Env {
  DB: D1Database;
  FRONTEND_ORIGINS: string;
}
interface AdminSession {
  user_id: string;
  role: string;
  status: string;
  expires_at: string;
}
interface NodeCredential { node_id: string; revoked_at: string | null; }

const ENGINE_IDS = new Set(['xray','sing-box','openvpn','wireguard','shadowsocks','hysteria2','tuic','ipsec','openconnect']);
const MAX_BODY_BYTES = 24 * 1024;
const json = (data: unknown, status = 200, headers: HeadersInit = {}) =>
  new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...headers } });
const sha256 = async (value: string) => {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
};
const randomToken = () => {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
};
const cookieValue = (request: Request, name: string) => {
  const raw = request.headers.get('Cookie') ?? '';
  const part = raw.split(';').map((item) => item.trim()).find((item) => item.startsWith(name + '='));
  return part ? decodeURIComponent(part.slice(name.length + 1)) : '';
};
const readJson = async <T>(request: Request): Promise<T | null> => {
  const length = Number(request.headers.get('Content-Length') ?? 0);
  if (length > MAX_BODY_BYTES) return null;
  const text = await request.text();
  if (new TextEncoder().encode(text).byteLength > MAX_BODY_BYTES) return null;
  try { return JSON.parse(text) as T; } catch { return null; }
};
const safeText = (value: unknown, max = 120) => typeof value === 'string' ? value.trim().slice(0, max) : '';
const numberOrNull = (value: unknown, min: number, max: number) =>
  typeof value === 'number' && Number.isFinite(value) && value >= min && value <= max ? value : null;

async function handleAuth(request: Request, env: Env, path: string): Promise<Response | null> {
  const token = cookieValue(request, 'access_session');
  if (path === '/api/v1/auth/logout' && request.method === 'POST') {
    if (token) await env.DB.prepare('DELETE FROM sessions WHERE token_hash=?').bind(await sha256(token)).run();
    return json({ data: { message: 'خروج انجام شد.' } }, 200, { 'Set-Cookie': 'access_session=; Path=/; HttpOnly; Secure; SameSite=None; Max-Age=0' });
  }
  if (path === '/api/v1/auth/me' && request.method === 'GET') {
    if (!token) return json({ data: null });
    const row = await env.DB.prepare(
      "SELECT u.*,s.id AS session_id,s.expires_at FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.token_hash=? AND s.expires_at>datetime('now') AND u.status='active' LIMIT 1"
    ).bind(await sha256(token)).first<Record<string, unknown>>();
    if (!row) return json({ data: null });
    return json({ data: { user: { id:row.id,fullName:row.full_name,organization:row.organization,email:row.email,phone:row.phone,role:row.role,emailVerified:Boolean(row.email_verified),status:row.status,twoFactorEnabled:Boolean(row.two_factor_enabled),createdAt:row.created_at,lastActiveAt:row.last_active_at },mode:'workers-session',sessionId:row.session_id,expiresAt:row.expires_at } });
  }
  if (path === '/api/v1/auth/login' && request.method === 'POST') {
    const body = await readJson<{email?:unknown;password?:unknown}>(request);
    const email = safeText(body?.email,254).toLowerCase();
    const password = typeof body?.password === 'string' ? body.password : '';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length < 1 || password.length > 256) return json({error:'اطلاعات ورود معتبر نیست.'},400);
    const ip = request.headers.get('CF-Connecting-IP') ?? 'unknown';
    const key = await sha256(email+'|'+ip);
    const rate = await env.DB.prepare('SELECT attempts,window_started_at,locked_until FROM auth_login_attempts WHERE identifier_hash=?').bind(key).first<{attempts:number;window_started_at:string;locked_until:string|null}>();
    if (rate?.locked_until && Date.parse(rate.locked_until.replace(' ','T')+'Z')>Date.now()) return json({error:'تعداد تلاش‌ها بیش از حد است؛ بعداً دوباره تلاش کنید.'},429);
    const user = await env.DB.prepare('SELECT * FROM users WHERE email=? LIMIT 1').bind(email).first<Record<string,unknown>>();
    let valid = false;
    if (user && user.status==='active') {
      const parts=String(user.password_hash??'').split('request: Request, env: Env): Promise<AdminSession | Response> {
  const token = cookieValue(request, 'access_session');
  if (!token || token.length > 512) return json({ error: 'برای این عملیات باید وارد حساب مدیر شوید.' }, 401);
  const tokenHash = await sha256(token);
  const session = await env.DB.prepare(
    `SELECT s.user_id, u.role, u.status, s.expires_at
     FROM sessions s JOIN users u ON u.id = s.user_id
     WHERE s.token_hash = ? AND s.expires_at > datetime('now') LIMIT 1`
  ).bind(tokenHash).first<AdminSession>();
  if (!session || session.role !== 'admin' || session.status !== 'active') {
    return json({ error: 'دسترسی مدیر تأیید نشد.' }, 403);
  }
  return session;
}

function corsHeaders(request: Request, env: Env): Headers {
  const origin = request.headers.get('Origin') ?? '';
  const allowed = env.FRONTEND_ORIGINS.split(',').map((item) => item.trim()).filter(Boolean);
  const headers = new Headers({ 'Vary': 'Origin', 'Access-Control-Allow-Methods': 'GET,POST,OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type,Authorization,X-Requested-With,Accept', 'Access-Control-Allow-Credentials': 'true', 'Access-Control-Max-Age': '86400' });
  if (allowed.includes(origin)) headers.set('Access-Control-Allow-Origin', origin);
  return headers;
}

async function audit(env: Env, actor: string | null, nodeId: string | null, action: string, details: Record<string, unknown> = {}) {
  await env.DB.prepare(
    'INSERT INTO infra_audit_events (id, actor_user_id, node_id, action, details_json) VALUES (?, ?, ?, ?, ?)'
  ).bind(crypto.randomUUID(), actor, nodeId, action, JSON.stringify(details)).run();
}

async function handleAgentHeartbeat(request: Request, env: Env, nodeId: string): Promise<Response> {
  const bearer = request.headers.get('Authorization') ?? '';
  const token = bearer.startsWith('Bearer ') ? bearer.slice(7) : '';
  if (!token || token.length > 512) return json({ error: 'اعتبارنامه Agent نامعتبر است.' }, 401);
  const credential = await env.DB.prepare(
    'SELECT node_id, revoked_at FROM infra_node_credentials WHERE token_hash = ? AND node_id = ? LIMIT 1'
  ).bind(await sha256(token), nodeId).first<NodeCredential>();
  if (!credential || credential.revoked_at) return json({ error: 'اعتبارنامه Agent لغو شده یا معتبر نیست.' }, 401);

  const body = await readJson<{
    hostname?: unknown; osName?: unknown; agentVersion?: unknown;
    engines?: unknown; metrics?: { cpuPercent?: unknown; memoryUsedBytes?: unknown; memoryTotalBytes?: unknown; diskUsedBytes?: unknown; diskTotalBytes?: unknown; uptimeSeconds?: unknown };
  }>(request);
  if (!body || !Array.isArray(body.engines) || body.engines.length > ENGINE_IDS.size) return json({ error: 'گزارش موجودی نامعتبر است.' }, 400);

  const engines = body.engines.filter((item): item is Record<string, unknown> =>
    !!item && typeof item === 'object' && ENGINE_IDS.has(String((item as Record<string, unknown>).engineId))
  );
  if (engines.length !== body.engines.length) return json({ error: 'شناسه یکی از هسته‌ها پشتیبانی نمی‌شود.' }, 400);

  const metrics = body.metrics ?? {};
  const now = new Date().toISOString();
  await env.DB.prepare(
    `UPDATE infra_nodes SET hostname = ?, os_name = ?, agent_version = ?, status = 'online',
     last_seen_at = ?, updated_at = datetime('now') WHERE id = ?`
  ).bind(safeText(body.hostname, 180), safeText(body.osName, 120), safeText(body.agentVersion, 40), now, nodeId).run();

  for (const engine of engines) {
    const engineId = String(engine.engineId);
    const state = ['detected','running','stopped','error','unknown'].includes(String(engine.state)) ? String(engine.state) : 'unknown';
    const capabilities = Array.isArray(engine.capabilities) ? engine.capabilities.filter((x) => typeof x === 'string').slice(0, 20) : [];
    await env.DB.prepare(
      `INSERT INTO infra_engine_inventory (id, node_id, engine_id, implementation, version, state, capabilities_json, observed_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(node_id, engine_id) DO UPDATE SET implementation=excluded.implementation, version=excluded.version,
       state=excluded.state, capabilities_json=excluded.capabilities_json, observed_at=excluded.observed_at`
    ).bind(crypto.randomUUID(), nodeId, engineId, safeText(engine.implementation, 100), safeText(engine.version, 80), state, JSON.stringify(capabilities), now).run();
  }

  const cpu = numberOrNull(metrics.cpuPercent, 0, 100);
  const memUsed = numberOrNull(metrics.memoryUsedBytes, 0, 1e15);
  const memTotal = numberOrNull(metrics.memoryTotalBytes, 1, 1e15);
  const diskUsed = numberOrNull(metrics.diskUsedBytes, 0, 1e15);
  const diskTotal = numberOrNull(metrics.diskTotalBytes, 1, 1e15);
  const uptime = numberOrNull(metrics.uptimeSeconds, 0, 1e12);
  await env.DB.prepare(
    `INSERT INTO infra_node_metrics (id,node_id,cpu_percent,memory_used_bytes,memory_total_bytes,disk_used_bytes,disk_total_bytes,uptime_seconds)
     VALUES (?,?,?,?,?,?,?,?)`
  ).bind(crypto.randomUUID(), nodeId, cpu, memUsed, memTotal, diskUsed, diskTotal, uptime).run();

  return json({ data: { accepted: true, receivedAt: now } });
}

async function handleAdmin(request: Request, env: Env, path: string): Promise<Response> {
  const session = await requireAdmin(request, env);
  if (session instanceof Response) return session;

  if (path === '/api/v1/admin/infrastructure' && request.method === 'GET') {
    const nodes = await env.DB.prepare(
      `SELECT n.id,n.name,n.region,n.hostname,n.os_name,n.agent_version,
       CASE WHEN n.status='online' AND n.last_seen_at < datetime('now','-120 seconds') THEN 'offline' ELSE n.status END AS status,
       n.last_seen_at,n.created_at,
       (SELECT cpu_percent FROM infra_node_metrics m WHERE m.node_id=n.id ORDER BY observed_at DESC LIMIT 1) AS cpu_percent,
       (SELECT memory_used_bytes FROM infra_node_metrics m WHERE m.node_id=n.id ORDER BY observed_at DESC LIMIT 1) AS memory_used_bytes,
       (SELECT memory_total_bytes FROM infra_node_metrics m WHERE m.node_id=n.id ORDER BY observed_at DESC LIMIT 1) AS memory_total_bytes
       FROM infra_nodes n ORDER BY n.created_at DESC`
    ).all();
    const engines = await env.DB.prepare(
      'SELECT node_id,engine_id,implementation,version,state,capabilities_json,observed_at FROM infra_engine_inventory ORDER BY node_id,engine_id'
    ).all();
    return json({ data: { nodes: nodes.results ?? [], engines: engines.results ?? [] } });
  }

  if (path === '/api/v1/admin/nodes' && request.method === 'POST') {
    const body = await readJson<{ name?: unknown; region?: unknown }>(request);
    const name = safeText(body?.name, 80);
    if (!name) return json({ error: 'نام نود الزامی است.' }, 400);
    const id = crypto.randomUUID();
    const token = randomToken();
    await env.DB.prepare('INSERT INTO infra_nodes (id,name,region,status) VALUES (?,?,?,?)')
      .bind(id, name, safeText(body?.region, 80), 'pending').run();
    await env.DB.prepare('INSERT INTO infra_node_credentials (id,node_id,token_hash) VALUES (?,?,?)')
      .bind(crypto.randomUUID(), id, await sha256(token)).run();
    await audit(env, session.user_id, id, 'node.created', { name });
    return json({ data: { id, name, enrollmentToken: token, warning: 'این توکن فقط همین یک‌بار نمایش داده می‌شود. آن را در مخزن اسرار Agent نگهداری کنید.' } }, 201);
  }

  const rotate = path.match(/^\/api\/v1\/admin\/nodes\/([a-f0-9-]+)\/rotate-token$/i);
  if (rotate && request.method === 'POST') {
    const nodeId = rotate[1];
    const exists = await env.DB.prepare('SELECT id FROM infra_nodes WHERE id = ?').bind(nodeId).first<{id:string}>();
    if (!exists) return json({ error: 'نود پیدا نشد.' }, 404);
    const token = randomToken();
    await env.DB.prepare('UPDATE infra_node_credentials SET revoked_at=datetime(\'now\') WHERE node_id=? AND revoked_at IS NULL').bind(nodeId).run();
    await env.DB.prepare('INSERT INTO infra_node_credentials (id,node_id,token_hash) VALUES (?,?,?)').bind(crypto.randomUUID(), nodeId, await sha256(token)).run();
    await audit(env, session.user_id, nodeId, 'node.credential_rotated');
    return json({ data: { enrollmentToken: token, warning: 'توکن قبلی لغو شد؛ این مقدار فقط یک‌بار نمایش داده می‌شود.' } });
  }

  return json({ error: 'مسیر مدیریتی پیدا نشد.' }, 404);
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const cors = corsHeaders(request, env);
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    let response: Response;
    try {
      const authResponse = await handleAuth(request, env, url.pathname);\n      if (authResponse) { response = authResponse; } else {\n      const heartbeat = url.pathname.match(/^\/api\/v1\/agent\/nodes\/([a-f0-9-]+)\/heartbeat$/i);
      if (heartbeat && request.method === 'POST') {
        response = await handleAgentHeartbeat(request, env, heartbeat[1]);
      } else if (url.pathname.startsWith('/api/v1/admin/')) {
        response = await handleAdmin(request, env, url.pathname);
      } else if (url.pathname === '/health' && request.method === 'GET') {
        response = json({ data: { service: 'ACCESS Infrastructure API', status: 'ok' } });
      } else {
        response = json({ error: 'مسیر پیدا نشد.' }, 404);
      }
      }\n    } catch {
      response = json({ error: 'خطای داخلی سرویس. شناسه پیگیری را با پشتیبانی در میان بگذارید.' }, 500);
    }
    cors.forEach((value, key) => response.headers.set(key, value));
    return response;
  },
};
);
      if(parts.length===4 && parts[0]==='pbkdf2' && Number(parts[1])>=100000 && Number(parts[1])<=600000) {
        const keyMaterial=await crypto.subtle.importKey('raw',new TextEncoder().encode(password),'PBKDF2',false,['deriveBits']);
        const bits=await crypto.subtle.deriveBits({name:'PBKDF2',salt:Uint8Array.from(atob(parts[2]),ch=>ch.charCodeAt(0)),iterations:Number(parts[1]),hash:'SHA-256'},keyMaterial,256);
        valid=btoa(String.fromCharCode(...new Uint8Array(bits)))===parts[3];
      }
    }
    if(!valid) {
      const fresh=!rate || Date.now()-Date.parse(rate.window_started_at.replace(' ','T')+'Z')>900000;
      const attempts=fresh?1:rate!.attempts+1;
      const locked=attempts>=8?new Date(Date.now()+900000).toISOString().replace('T',' ').slice(0,19):null;
      await env.DB.prepare("INSERT INTO auth_login_attempts(identifier_hash,attempts,window_started_at,locked_until) VALUES(?,?,datetime('now'),?) ON CONFLICT(identifier_hash) DO UPDATE SET attempts=excluded.attempts,window_started_at=CASE WHEN ?=1 THEN datetime('now') ELSE auth_login_attempts.window_started_at END,locked_until=excluded.locked_until")
        .bind(key,attempts,locked,fresh?1:0).run();
      return json({error:'ایمیل یا رمز عبور اشتباه است.'},401);
    }
    await env.DB.prepare('DELETE FROM auth_login_attempts WHERE identifier_hash=?').bind(key).run();
    const sessionToken=randomToken(), sessionId=crypto.randomUUID();
    const expires=new Date(Date.now()+604800000).toISOString().replace('T',' ').slice(0,19);
    await env.DB.prepare('INSERT INTO sessions(id,user_id,token_hash,device_label,ip_hint,expires_at) VALUES(?,?,?,?,?,?)')
      .bind(sessionId,user!.id,await sha256(sessionToken),safeText(request.headers.get('User-Agent'),180)||'Browser',ip.slice(0,64),expires).run();
    await env.DB.prepare("UPDATE users SET last_active_at=datetime('now') WHERE id=?").bind(user!.id).run();
    return json({data:{user:{id:user!.id,fullName:user!.full_name,organization:user!.organization,email:user!.email,phone:user!.phone,role:user!.role,emailVerified:Boolean(user!.email_verified),status:user!.status,twoFactorEnabled:Boolean(user!.two_factor_enabled),createdAt:user!.created_at,lastActiveAt:user!.last_active_at},mode:'workers-session',sessionId,expiresAt:expires}},200,{ 'Set-Cookie':`access_session=${sessionToken}; Path=/; HttpOnly; Secure; SameSite=None; Max-Age=604800` });
  }
  if (['/api/v1/auth/register','/api/v1/auth/forgot-password','/api/v1/auth/reset-password','/api/v1/auth/verify-email'].includes(path) && request.method==='POST') return json({error:'این قابلیت تا زمان راه‌اندازی امن سرویس ایمیل و گردش تأیید حساب فعال نیست.'},503);
  return null;
}

async function requireAdmin(request: Request, env: Env): Promise<AdminSession | Response> {
  const token = cookieValue(request, 'access_session');
  if (!token || token.length > 512) return json({ error: 'برای این عملیات باید وارد حساب مدیر شوید.' }, 401);
  const tokenHash = await sha256(token);
  const session = await env.DB.prepare(
    `SELECT s.user_id, u.role, u.status, s.expires_at
     FROM sessions s JOIN users u ON u.id = s.user_id
     WHERE s.token_hash = ? AND s.expires_at > datetime('now') LIMIT 1`
  ).bind(tokenHash).first<AdminSession>();
  if (!session || session.role !== 'admin' || session.status !== 'active') {
    return json({ error: 'دسترسی مدیر تأیید نشد.' }, 403);
  }
  return session;
}

function corsHeaders(request: Request, env: Env): Headers {
  const origin = request.headers.get('Origin') ?? '';
  const allowed = env.FRONTEND_ORIGINS.split(',').map((item) => item.trim()).filter(Boolean);
  const headers = new Headers({ 'Vary': 'Origin', 'Access-Control-Allow-Methods': 'GET,POST,OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type,Authorization', 'Access-Control-Allow-Credentials': 'true', 'Access-Control-Max-Age': '86400' });
  if (allowed.includes(origin)) headers.set('Access-Control-Allow-Origin', origin);
  return headers;
}

async function audit(env: Env, actor: string | null, nodeId: string | null, action: string, details: Record<string, unknown> = {}) {
  await env.DB.prepare(
    'INSERT INTO infra_audit_events (id, actor_user_id, node_id, action, details_json) VALUES (?, ?, ?, ?, ?)'
  ).bind(crypto.randomUUID(), actor, nodeId, action, JSON.stringify(details)).run();
}

async function handleAgentHeartbeat(request: Request, env: Env, nodeId: string): Promise<Response> {
  const bearer = request.headers.get('Authorization') ?? '';
  const token = bearer.startsWith('Bearer ') ? bearer.slice(7) : '';
  if (!token || token.length > 512) return json({ error: 'اعتبارنامه Agent نامعتبر است.' }, 401);
  const credential = await env.DB.prepare(
    'SELECT node_id, revoked_at FROM infra_node_credentials WHERE token_hash = ? AND node_id = ? LIMIT 1'
  ).bind(await sha256(token), nodeId).first<NodeCredential>();
  if (!credential || credential.revoked_at) return json({ error: 'اعتبارنامه Agent لغو شده یا معتبر نیست.' }, 401);

  const body = await readJson<{
    hostname?: unknown; osName?: unknown; agentVersion?: unknown;
    engines?: unknown; metrics?: { cpuPercent?: unknown; memoryUsedBytes?: unknown; memoryTotalBytes?: unknown; diskUsedBytes?: unknown; diskTotalBytes?: unknown; uptimeSeconds?: unknown };
  }>(request);
  if (!body || !Array.isArray(body.engines) || body.engines.length > ENGINE_IDS.size) return json({ error: 'گزارش موجودی نامعتبر است.' }, 400);

  const engines = body.engines.filter((item): item is Record<string, unknown> =>
    !!item && typeof item === 'object' && ENGINE_IDS.has(String((item as Record<string, unknown>).engineId))
  );
  if (engines.length !== body.engines.length) return json({ error: 'شناسه یکی از هسته‌ها پشتیبانی نمی‌شود.' }, 400);

  const metrics = body.metrics ?? {};
  const now = new Date().toISOString();
  await env.DB.prepare(
    `UPDATE infra_nodes SET hostname = ?, os_name = ?, agent_version = ?, status = 'online',
     last_seen_at = ?, updated_at = datetime('now') WHERE id = ?`
  ).bind(safeText(body.hostname, 180), safeText(body.osName, 120), safeText(body.agentVersion, 40), now, nodeId).run();

  for (const engine of engines) {
    const engineId = String(engine.engineId);
    const state = ['detected','running','stopped','error','unknown'].includes(String(engine.state)) ? String(engine.state) : 'unknown';
    const capabilities = Array.isArray(engine.capabilities) ? engine.capabilities.filter((x) => typeof x === 'string').slice(0, 20) : [];
    await env.DB.prepare(
      `INSERT INTO infra_engine_inventory (id, node_id, engine_id, implementation, version, state, capabilities_json, observed_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(node_id, engine_id) DO UPDATE SET implementation=excluded.implementation, version=excluded.version,
       state=excluded.state, capabilities_json=excluded.capabilities_json, observed_at=excluded.observed_at`
    ).bind(crypto.randomUUID(), nodeId, engineId, safeText(engine.implementation, 100), safeText(engine.version, 80), state, JSON.stringify(capabilities), now).run();
  }

  const cpu = numberOrNull(metrics.cpuPercent, 0, 100);
  const memUsed = numberOrNull(metrics.memoryUsedBytes, 0, 1e15);
  const memTotal = numberOrNull(metrics.memoryTotalBytes, 1, 1e15);
  const diskUsed = numberOrNull(metrics.diskUsedBytes, 0, 1e15);
  const diskTotal = numberOrNull(metrics.diskTotalBytes, 1, 1e15);
  const uptime = numberOrNull(metrics.uptimeSeconds, 0, 1e12);
  await env.DB.prepare(
    `INSERT INTO infra_node_metrics (id,node_id,cpu_percent,memory_used_bytes,memory_total_bytes,disk_used_bytes,disk_total_bytes,uptime_seconds)
     VALUES (?,?,?,?,?,?,?,?)`
  ).bind(crypto.randomUUID(), nodeId, cpu, memUsed, memTotal, diskUsed, diskTotal, uptime).run();

  return json({ data: { accepted: true, receivedAt: now } });
}

async function handleAdmin(request: Request, env: Env, path: string): Promise<Response> {
  const session = await requireAdmin(request, env);
  if (session instanceof Response) return session;

  if (path === '/api/v1/admin/infrastructure' && request.method === 'GET') {
    const nodes = await env.DB.prepare(
      `SELECT n.id,n.name,n.region,n.hostname,n.os_name,n.agent_version,
       CASE WHEN n.status='online' AND n.last_seen_at < datetime('now','-120 seconds') THEN 'offline' ELSE n.status END AS status,
       n.last_seen_at,n.created_at,
       (SELECT cpu_percent FROM infra_node_metrics m WHERE m.node_id=n.id ORDER BY observed_at DESC LIMIT 1) AS cpu_percent,
       (SELECT memory_used_bytes FROM infra_node_metrics m WHERE m.node_id=n.id ORDER BY observed_at DESC LIMIT 1) AS memory_used_bytes,
       (SELECT memory_total_bytes FROM infra_node_metrics m WHERE m.node_id=n.id ORDER BY observed_at DESC LIMIT 1) AS memory_total_bytes
       FROM infra_nodes n ORDER BY n.created_at DESC`
    ).all();
    const engines = await env.DB.prepare(
      'SELECT node_id,engine_id,implementation,version,state,capabilities_json,observed_at FROM infra_engine_inventory ORDER BY node_id,engine_id'
    ).all();
    return json({ data: { nodes: nodes.results ?? [], engines: engines.results ?? [] } });
  }

  if (path === '/api/v1/admin/nodes' && request.method === 'POST') {
    const body = await readJson<{ name?: unknown; region?: unknown }>(request);
    const name = safeText(body?.name, 80);
    if (!name) return json({ error: 'نام نود الزامی است.' }, 400);
    const id = crypto.randomUUID();
    const token = randomToken();
    await env.DB.prepare('INSERT INTO infra_nodes (id,name,region,status) VALUES (?,?,?,?)')
      .bind(id, name, safeText(body?.region, 80), 'pending').run();
    await env.DB.prepare('INSERT INTO infra_node_credentials (id,node_id,token_hash) VALUES (?,?,?)')
      .bind(crypto.randomUUID(), id, await sha256(token)).run();
    await audit(env, session.user_id, id, 'node.created', { name });
    return json({ data: { id, name, enrollmentToken: token, warning: 'این توکن فقط همین یک‌بار نمایش داده می‌شود. آن را در مخزن اسرار Agent نگهداری کنید.' } }, 201);
  }

  const rotate = path.match(/^\/api\/v1\/admin\/nodes\/([a-f0-9-]+)\/rotate-token$/i);
  if (rotate && request.method === 'POST') {
    const nodeId = rotate[1];
    const exists = await env.DB.prepare('SELECT id FROM infra_nodes WHERE id = ?').bind(nodeId).first<{id:string}>();
    if (!exists) return json({ error: 'نود پیدا نشد.' }, 404);
    const token = randomToken();
    await env.DB.prepare('UPDATE infra_node_credentials SET revoked_at=datetime(\'now\') WHERE node_id=? AND revoked_at IS NULL').bind(nodeId).run();
    await env.DB.prepare('INSERT INTO infra_node_credentials (id,node_id,token_hash) VALUES (?,?,?)').bind(crypto.randomUUID(), nodeId, await sha256(token)).run();
    await audit(env, session.user_id, nodeId, 'node.credential_rotated');
    return json({ data: { enrollmentToken: token, warning: 'توکن قبلی لغو شد؛ این مقدار فقط یک‌بار نمایش داده می‌شود.' } });
  }

  return json({ error: 'مسیر مدیریتی پیدا نشد.' }, 404);
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const cors = corsHeaders(request, env);
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    let response: Response;
    try {
      const heartbeat = url.pathname.match(/^\/api\/v1\/agent\/nodes\/([a-f0-9-]+)\/heartbeat$/i);
      if (heartbeat && request.method === 'POST') {
        response = await handleAgentHeartbeat(request, env, heartbeat[1]);
      } else if (url.pathname.startsWith('/api/v1/admin/')) {
        response = await handleAdmin(request, env, url.pathname);
      } else if (url.pathname === '/health' && request.method === 'GET') {
        response = json({ data: { service: 'ACCESS Infrastructure API', status: 'ok' } });
      } else {
        response = json({ error: 'مسیر پیدا نشد.' }, 404);
      }
    } catch {
      response = json({ error: 'خطای داخلی سرویس. شناسه پیگیری را با پشتیبانی در میان بگذارید.' }, 500);
    }
    cors.forEach((value, key) => response.headers.set(key, value));
    return response;
  },
};

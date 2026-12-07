import { useCallback, useEffect, useState } from 'react';
import { Activity, Copy, Plus, RefreshCw, Server, ShieldCheck } from 'lucide-react';
import { callWorkersApi, WORKERS_ENDPOINTS } from '../../services/apiClient';

interface InfraNode {
  id: string;
  name: string;
  region: string;
  hostname: string;
  os_name: string;
  agent_version: string;
  status: string;
  last_seen_at: string | null;
  cpu_percent: number | null;
  memory_used_bytes: number | null;
  memory_total_bytes: number | null;
  disk_used_bytes: number | null;
  disk_total_bytes: number | null;
}
interface InfraEngine {
  node_id: string;
  engine_id: string;
  implementation: string;
  version: string;
  state: string;
  capabilities_json?: string;
}
interface InventoryResponse { nodes: InfraNode[]; engines: InfraEngine[]; }

const statusText: Record<string, string> = {
  online: 'آنلاین', pending: 'در انتظار Agent', degraded: 'دارای اختلال',
  offline: 'آفلاین', disabled: 'غیرفعال',
};

function readCapabilities(raw: string | undefined): string[] {
  if (!raw) return [];
  try {
    const value: unknown = JSON.parse(raw);
    return Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : [];
  } catch {
    return [];
  }
}

function capabilityLabel(value: string) {
  if (value === 'config-validation:valid') return 'اعتبارسنجی پیکربندی: معتبر';
  if (value === 'config-validation:invalid') return 'اعتبارسنجی پیکربندی: نامعتبر';
  if (value === 'config-validation:config-not-found') return 'فایل پیکربندی پیدا نشد';
  if (value === 'config-validation:binary-unavailable') return 'باینری موتور در دسترس نیست';
  return value;
}

function formatBytes(value: number | null) {
  if (value === null || !Number.isFinite(value)) return '—';
  if (value < 1024 ** 3) return (value / 1024 ** 2).toFixed(0) + ' MB';
  return (value / 1024 ** 3).toFixed(1) + ' GB';
}

export function InfrastructureLivePanel() {
  const [inventory, setInventory] = useState<InventoryResponse>({ nodes: [], engines: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [name, setName] = useState('');
  const [region, setRegion] = useState('');
  const [creating, setCreating] = useState(false);
  const [token, setToken] = useState('');
  const [notice, setNotice] = useState('');

  const refresh = useCallback(async () => {
    setLoading(true);
    const result = await callWorkersApi<InventoryResponse>(WORKERS_ENDPOINTS.adminInfrastructure, { method: 'GET' });
    if (result.ok && result.data) {
      setInventory({ nodes: result.data.nodes ?? [], engines: result.data.engines ?? [] });
      setError('');
    } else {
      setError(result.error ?? 'دریافت اطلاعات نودها انجام نشد.');
    }
    setLoading(false);
  }, []);

  useEffect(() => { void refresh(); }, [refresh]);

  async function addNode() {
    if (name.trim().length < 2) { setNotice('نام نود باید حداقل دو نویسه باشد.'); return; }
    setCreating(true);
    setNotice('');
    setToken('');
    const result = await callWorkersApi<{ id: string; name: string; enrollmentToken: string }>(
      WORKERS_ENDPOINTS.adminNodes,
      { method: 'POST', body: { name: name.trim(), region: region.trim() } },
    );
    if (result.ok && result.data) {
      setToken(result.data.enrollmentToken);
      setName('');
      setRegion('');
      setNotice('نود ثبت شد. توکن فقط همین یک‌بار در دسترس است.');
      await refresh();
    } else {
      setNotice(result.error ?? 'ثبت نود ناموفق بود.');
    }
    setCreating(false);
  }

  async function rotateToken(nodeId: string) {
    const result = await callWorkersApi<{ enrollmentToken: string }>(
      WORKERS_ENDPOINTS.adminNodes + '/' + encodeURIComponent(nodeId) + '/rotate-token',
      { method: 'POST' },
    );
    if (result.ok && result.data) {
      setToken(result.data.enrollmentToken);
      setNotice('توکن قبلی لغو شد؛ توکن تازه فقط همین یک‌بار نمایش داده می‌شود.');
    } else {
      setNotice(result.error ?? 'چرخش توکن انجام نشد.');
    }
  }

  async function copyToken() {
    try {
      await navigator.clipboard.writeText(token);
      setNotice('توکن کپی شد؛ آن را فقط در Secretهای Agent ذخیره کن.');
    } catch {
      setNotice('کپی خودکار ممکن نیست؛ توکن را به‌صورت دستی و امن ذخیره کن.');
    }
  }

  return (
    <section className="space-y-4 rounded-2xl border border-white/[0.09] bg-[#090F18]/90 p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#C6F432]/20 bg-[#C6F432]/[0.06] text-[#C6F432]"><Server className="h-5 w-5" /></span>
          <div><h2 className="text-sm font-bold text-white">نودها و موجودی زنده</h2><p className="mt-1 text-[10px] text-[#8592A5]">داده‌های دریافتی از Agent؛ بدون وضعیت ساختگی</p></div>
        </div>
        <button type="button" onClick={() => void refresh()} disabled={loading} className="inline-flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-[10px] text-[#C6F432] disabled:opacity-50"><RefreshCw className={loading ? 'h-3.5 w-3.5 animate-spin' : 'h-3.5 w-3.5'} />به‌روزرسانی</button>
      </div>

      {error && <div className="rounded-xl border border-amber-300/20 bg-amber-300/[0.05] p-3 text-xs leading-6 text-amber-100">{error}</div>}
      {notice && <p className="text-[11px] leading-6 text-[#B8C3D2]">{notice}</p>}
      {token && <div className="space-y-2 rounded-xl border border-[#C6F432]/25 bg-[#C6F432]/[0.06] p-4">
        <p className="text-xs font-bold text-[#DDF69A]">توکن ثبت نود — فقط یک‌بار نمایش داده می‌شود</p>
        <code dir="ltr" className="block break-all rounded-lg bg-black/40 p-3 text-[11px] text-white">{token}</code>
        <button type="button" onClick={() => void copyToken()} className="inline-flex items-center gap-2 rounded-lg border border-[#C6F432]/30 px-3 py-2 text-[10px] text-[#C6F432]"><Copy className="h-3.5 w-3.5" />کپی توکن</button>
        <p className="text-[10px] leading-5 text-[#9BA6B6]">توکن را در فایل Secret سمت سرور قرار بده؛ در Git، چت یا متغیرهای VITE قرار نده.</p>
      </div>}

      <div className="grid gap-2 sm:grid-cols-[1fr_1fr_auto]">
        <input value={name} onChange={(event) => setName(event.target.value)} placeholder="نام نود، مثلاً Amsterdam-01" className="h-10 rounded-lg border border-white/10 bg-black/20 px-3 text-xs text-white outline-none focus:border-[#C6F432]/40" />
        <input value={region} onChange={(event) => setRegion(event.target.value)} placeholder="موقعیت، مثلاً Netherlands" className="h-10 rounded-lg border border-white/10 bg-black/20 px-3 text-xs text-white outline-none focus:border-[#C6F432]/40" />
        <button type="button" onClick={() => void addNode()} disabled={creating} className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#C6F432] px-4 py-2 text-xs font-bold text-[#080B10] disabled:opacity-50"><Plus className="h-4 w-4" />{creating ? 'در حال ثبت…' : 'ثبت نود'}</button>
      </div>

      {inventory.nodes.length === 0 && !loading && <div className="rounded-xl border border-dashed border-white/10 p-6 text-center text-xs text-[#8793A5]">هنوز نودی ثبت نشده یا API در دسترس نیست. پس از آماده‌سازی Worker می‌توانی اولین نود را اضافه کنی.</div>}
      <div className="space-y-2">
        {inventory.nodes.map((node) => {
          const engines = inventory.engines.filter((engine) => engine.node_id === node.id);
          const online = node.status === 'online';
          const memory = node.memory_used_bytes !== null && node.memory_total_bytes ? Math.round(node.memory_used_bytes / node.memory_total_bytes * 100) : null;
          return <article key={node.id} className="rounded-xl border border-white/[0.08] bg-black/20 p-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div><h3 className="text-xs font-bold text-white">{node.name}</h3><p className="mt-1 text-[10px] text-[#8491A4]">{[node.region,node.hostname,node.os_name].filter(Boolean).join(' · ') || 'مشخصات Agent هنوز گزارش نشده'}</p></div>
              <div className="flex items-center gap-2"><span className={online ? 'rounded-full border border-emerald-400/20 bg-emerald-400/5 px-2.5 py-1 text-[10px] text-emerald-300' : 'rounded-full border border-amber-300/20 bg-amber-300/5 px-2.5 py-1 text-[10px] text-amber-200'}>{statusText[node.status] ?? node.status}</span><button type="button" onClick={() => void rotateToken(node.id)} className="rounded-lg border border-white/10 px-2 py-1 text-[9px] text-[#C6F432]">تعویض توکن</button></div>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-5">
              <div className="rounded-lg bg-white/[0.025] p-2"><p className="text-[9px] text-[#77859A]">هسته‌های شناسایی‌شده</p><p className="mt-1 text-xs text-white">{engines.length}</p></div>
              <div className="rounded-lg bg-white/[0.025] p-2"><p className="text-[9px] text-[#77859A]">CPU</p><p className="mt-1 text-xs text-white">{node.cpu_percent === null ? '—' : node.cpu_percent.toFixed(1) + '٪'}</p></div>
              <div className="rounded-lg bg-white/[0.025] p-2"><p className="text-[9px] text-[#77859A]">RAM</p><p className="mt-1 text-xs text-white">{memory === null ? '—' : memory + '٪'} <span className="text-[9px] text-[#77859A]">{formatBytes(node.memory_used_bytes)} / {formatBytes(node.memory_total_bytes)}</span></p></div>
              <div className="rounded-lg bg-white/[0.025] p-2"><p className="text-[9px] text-[#77859A]">دیسک</p><p className="mt-1 text-xs text-white">{formatBytes(node.disk_used_bytes)} <span className="text-[9px] text-[#77859A]">/ {formatBytes(node.disk_total_bytes)}</span></p></div>
              <div className="rounded-lg bg-white/[0.025] p-2"><p className="text-[9px] text-[#77859A]">Agent</p><p className="mt-1 text-xs text-white">{node.agent_version || '—'}</p></div>
            </div>
            {engines.length > 0 && <div className="mt-3 flex flex-wrap gap-1.5">{engines.map((engine) => {
              const capabilities = readCapabilities(engine.capabilities_json);
              const validation = capabilities.find((value) => value.startsWith('config-validation:'));
              return <span key={engine.engine_id} className="rounded-md border border-white/10 px-2 py-1 text-[9px] text-[#B7C2D0]">
                {engine.engine_id} · {engine.state}
                {validation && <span className={validation.endsWith(':valid') ? 'ml-1 text-emerald-300' : 'ml-1 text-amber-200'}>· {capabilityLabel(validation)}</span>}
              </span>;
            })}</div>}
            <p className="mt-3 flex items-center gap-1.5 text-[9px] text-[#748196]"><Activity className="h-3 w-3" />{node.last_seen_at ? 'آخرین گزارش: ' + new Date(node.last_seen_at).toLocaleString('fa-IR') : 'هنوز گزارشی دریافت نشده'}</p>
          </article>;
        })}
      </div>
      <p className="flex items-start gap-2 border-t border-white/[0.07] pt-3 text-[10px] leading-5 text-[#758297]"><ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#C6F432]" />Agent فعلی فقط موجودی و شاخص‌های عمومی را می‌خواند؛ هیچ فرمان نصب، تغییر پیکربندی یا راه‌اندازی مجدد دریافت نمی‌کند.</p>
    </section>
  );
}

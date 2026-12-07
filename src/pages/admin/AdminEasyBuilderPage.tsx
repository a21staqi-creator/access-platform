import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Check, CircleHelp, Clock3, Gauge, Layers3, LockKeyhole, PackagePlus, Server, ShieldCheck, Sparkles } from 'lucide-react';
import { AdminShell } from './AdminShell';
import { callWorkersApi, WORKERS_ENDPOINTS } from '../../services/apiClient';

const engineOptions = [
  { id: 'auto', name: 'انتخاب پیشنهادی ACCESS', detail: 'فعلاً فقط ثبت انتخاب؛ تخصیص خودکار تا تکمیل آداپتورهای واقعی فعال نیست', tag: 'پیشنهادی' },
  { id: 'xray', name: 'Xray', detail: 'آداپتور بومی ACCESS؛ فعلاً فقط کشف و اعتبارسنجی پیکربندی، بدون ساخت اشتراک واقعی', tag: 'در حال توسعه' },
  { id: 'sing-box', name: 'sing-box', detail: 'فعلاً فقط کشف و اعتبارسنجی پیکربندی؛ مدیریت اشتراک هنوز پیاده‌سازی نشده', tag: 'در حال توسعه' },
  { id: 'wireguard', name: 'WireGuard', detail: 'VPN مستقل مبتنی بر Peer', tag: 'به‌زودی' },
  { id: 'openvpn', name: 'OpenVPN', detail: 'VPN مستقل با مدیریت گواهی', tag: 'به‌زودی' },
  { id: 'hysteria2', name: 'Hysteria 2', detail: 'انتقال مبتنی بر QUIC', tag: 'به‌زودی' },
  { id: 'shadowsocks', name: 'Shadowsocks', detail: 'پروتکل پراکسی مستقل', tag: 'به‌زودی' },
  { id: 'tuic', name: 'TUIC', detail: 'انتقال مبتنی بر QUIC', tag: 'به‌زودی' },
  { id: 'ipsec', name: 'strongSwan / IPsec', detail: 'VPN مبتنی بر IPsec', tag: 'به‌زودی' },
  { id: 'openconnect', name: 'OpenConnect', detail: 'VPN مستقل', tag: 'به‌زودی' },
];

const presets = [
  { id: 'starter', title: 'شروع', volume: 30, days: 30, devices: 1, description: 'برای استفاده سبک' },
  { id: 'standard', title: 'استاندارد', volume: 100, days: 30, devices: 2, description: 'برای استفاده روزمره' },
  { id: 'plus', title: 'پلاس', volume: 200, days: 60, devices: 3, description: 'برای مصرف بیشتر' },
  { id: 'custom', title: 'سفارشی', volume: 0, days: 0, devices: 1, description: 'تنظیم دستی' },
];

interface SavedDraft {
  id: string;
  name: string;
  engine_id: string;
  traffic_limit_gb: number;
  validity_days: number;
  device_limit: number;
  state: string;
  created_at: string;
}

interface EngineInventory {
  node_id: string;
  engine_id: string;
  implementation: string;
  version: string;
  state: string;
  capabilities_json?: string;
}

interface NodeInventory {
  id: string;
  name: string;
  status: string;
}

export function AdminEasyBuilderPage() {
  const [serviceName, setServiceName] = useState('اشتراک جدید');
  const [engine, setEngine] = useState('auto');
  const [preset, setPreset] = useState('standard');
  const [volume, setVolume] = useState(100);
  const [days, setDays] = useState(30);
  const [devices, setDevices] = useState(2);
  const [review, setReview] = useState(false);
  const [savingDraft, setSavingDraft] = useState(false);
  const [draftMessage, setDraftMessage] = useState('');
  const [draftId, setDraftId] = useState('');
  const [idempotencyKey, setIdempotencyKey] = useState('');
  const [savedDrafts, setSavedDrafts] = useState<SavedDraft[]>([]);
  const [draftsLoading, setDraftsLoading] = useState(true);
  const [engineInventory, setEngineInventory] = useState<EngineInventory[]>([]);
  const [nodeInventory, setNodeInventory] = useState<NodeInventory[]>([]);
  const [inventoryMessage, setInventoryMessage] = useState('در حال بررسی وضعیت نودها…');

  const refreshInventory = async () => {
    const result = await callWorkersApi<{ nodes: NodeInventory[]; engines: EngineInventory[] }>(
      WORKERS_ENDPOINTS.adminInfrastructure,
      { method: 'GET' },
    );
    if (result.ok && result.data) {
      setNodeInventory(result.data.nodes ?? []);
      setEngineInventory(result.data.engines ?? []);
      setInventoryMessage((result.data.nodes ?? []).length
        ? 'وضعیت از گزارش واقعی Agent خوانده شده است.'
        : 'هنوز نودی به ACCESS متصل نشده است.');
    } else {
      setInventoryMessage(result.error ?? 'دریافت وضعیت نودها ممکن نشد.');
    }
  };

  useEffect(() => {
    let active = true;
    Promise.all([
      callWorkersApi<{ drafts: SavedDraft[] }>(WORKERS_ENDPOINTS.adminServiceDrafts, { method: 'GET' }),
      callWorkersApi<{ nodes: NodeInventory[]; engines: EngineInventory[] }>(WORKERS_ENDPOINTS.adminInfrastructure, { method: 'GET' }),
    ]).then(([drafts, inventory]) => {
      if (!active) return;
      if (drafts.ok && drafts.data) setSavedDrafts(drafts.data.drafts ?? []);
      if (inventory.ok && inventory.data) {
        setNodeInventory(inventory.data.nodes ?? []);
        setEngineInventory(inventory.data.engines ?? []);
        setInventoryMessage((inventory.data.nodes ?? []).length
          ? 'وضعیت از گزارش واقعی Agent خوانده شده است.'
          : 'هنوز نودی به ACCESS متصل نشده است.');
      } else {
        setInventoryMessage(inventory.error ?? 'دریافت وضعیت نودها ممکن نشد.');
      }
    }).finally(() => { if (active) setDraftsLoading(false); });
    return () => { active = false; };
  }, []);

  function getEngineReadiness(engineId: string): { ready: boolean; detected: boolean; detail: string } {
    const onlineNodeIds = new Set(nodeInventory.filter((node) => node.status === 'online').map((node) => node.id));
    const matches = engineInventory.filter((item) => item.engine_id === engineId && onlineNodeIds.has(item.node_id));
    if (matches.length === 0) {
      return { ready: false, detected: false, detail: 'هنوز روی هیچ نود آنلاین متصل‌شده‌ای شناسایی نشده است.' };
    }
    const nodeName = (nodeId: string) => nodeInventory.find((node) => node.id === nodeId)?.name ?? 'نود ثبت‌شده';
    if (engineId === 'xray' || engineId === 'sing-box') {
      const valid = matches.find((item) => {
        let capabilities: string[] = [];
        try {
          const parsed: unknown = JSON.parse(item.capabilities_json ?? '[]');
          if (Array.isArray(parsed)) capabilities = parsed.filter((value): value is string => typeof value === 'string');
        } catch { /* malformed inventory is not trusted */ }
        return item.state === 'running' && capabilities.includes('config-validation:valid');
      });
      if (valid) return { ready: true, detected: true, detail: `روی ${nodeName(valid.node_id)} در حال اجرا و پیکربندی معتبر گزارش شده؛ عملیات ساخت هنوز غیرفعال است.` };
      return { ready: false, detected: true, detail: 'هسته شناسایی شده، اما اجرا یا اعتبار پیکربندی آن تأیید نشده است.' };
    }
    const running = matches.find((item) => item.state === 'running');
    return {
      ready: false,
      detected: true,
      detail: running
        ? `روی ${nodeName(running.node_id)} در حال اجرا گزارش شده؛ آداپتور مدیریتی ACCESS هنوز آماده نیست.`
        : 'نرم‌افزار شناسایی شده، اما اجرای آن تأیید نشده و آداپتور مدیریتی هم آماده نیست.',
    };
  }

  const selectedEngine = engineOptions.find((item) => item.id === engine) ?? engineOptions[0];
  const canPreview = serviceName.trim().length > 1 && volume > 0 && days > 0 && devices > 0;
  const summary = useMemo(() => [
    { label: 'نام سرویس', value: serviceName.trim() || '—' },
    { label: 'هسته انتخابی', value: selectedEngine.name },
    { label: 'وضعیت هسته', value: engine === 'auto' ? 'فقط انتخاب پیشنهادی؛ بدون تخصیص خودکار' : getEngineReadiness(engine).ready ? 'پیکربندی معتبر؛ بدون امکان Provision' : getEngineReadiness(engine).detected ? 'نرم‌افزار شناسایی شده؛ آداپتور مدیریت آماده نیست' : 'روی نود آنلاین تأیید نشده' },
    { label: 'حجم ترافیک', value: `${volume} گیگابایت` },
    { label: 'مدت اعتبار', value: `${days} روز` },
    { label: 'تعداد دستگاه', value: `${devices} دستگاه` },
  ], [serviceName, selectedEngine.name, engine, engineInventory, nodeInventory, volume, days, devices]);

  function resetDraft() {
    setIdempotencyKey('');
    setDraftId('');
    setDraftMessage('');
  }

  function choosePreset(id: string) {
    setPreset(id);
    const item = presets.find((entry) => entry.id === id);
    if (item && id !== 'custom') {
      setVolume(item.volume);
      setDays(item.days);
      setDevices(item.devices);
    }
  }

  async function saveDraft() {
    if (!review || !canPreview) return;
    setSavingDraft(true);
    setDraftMessage('');
    const key = idempotencyKey || crypto.randomUUID();
    setIdempotencyKey(key);
    const result = await callWorkersApi<{ id: string; state: string; message?: string }>(
      WORKERS_ENDPOINTS.adminServiceDrafts,
      { method: 'POST', body: { name: serviceName.trim(), engineId: engine, trafficLimitGb: volume, validityDays: days, deviceLimit: devices, idempotencyKey: key } },
    );
    if (result.ok && result.data) {
      setDraftId(result.data.id);
      setDraftMessage(result.data.message ?? 'پیش‌نویس در پایگاه داده ذخیره شد.');
      const refreshed = await callWorkersApi<{ drafts: SavedDraft[] }>(WORKERS_ENDPOINTS.adminServiceDrafts, { method: 'GET' });
      if (refreshed.ok && refreshed.data) setSavedDrafts(refreshed.data.drafts ?? []);
    } else {
      setDraftMessage(result.error ?? 'ذخیره پیش‌نویس انجام نشد.');
    }
    setSavingDraft(false);
  }

  return (
    <AdminShell breadcrumbCurrent="ساخت آسان سرویس">
      <div className="mx-auto max-w-5xl space-y-6">
        <section className="relative isolate overflow-hidden rounded-[1.7rem] border border-white/10 bg-[#080D16] p-5 sm:p-8">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 access-grid-bg opacity-25" />
          <div aria-hidden="true" className="pointer-events-none absolute -left-16 -top-20 h-64 w-64 rounded-full bg-[#C6F432]/[0.07] blur-[90px]" />
          <div className="relative flex flex-wrap items-start justify-between gap-5">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#C6F432]/20 bg-[#C6F432]/[0.06] px-3 py-1.5 font-mono text-[9px] tracking-[.18em] text-[#C6F432]"><Sparkles className="h-3.5 w-3.5" /> EASY BUILDER</span>
              <h1 className="mt-4 text-2xl font-black text-white sm:text-3xl">ساخت سرویس، بدون پیچیدگی</h1>
              <p className="mt-3 text-sm leading-8 text-[#A2ADBD]">چند انتخاب ساده انجام بده؛ ACCESS تنظیمات لازم را در قالب یک پیش‌نویس مرتب می‌کند. لازم نیست با جزئیات فنی هسته‌ها آشنا باشی.</p>
            </div>
            <div className="hidden h-24 w-24 rotate-45 items-center justify-center rounded-[1.7rem] border border-[#C6F432]/30 bg-[#C6F432]/[0.05] shadow-[0_0_60px_-28px_rgba(198,244,50,.6)] sm:flex"><PackagePlus className="-rotate-45 h-9 w-9 text-[#C6F432]" /></div>
          </div>
          <div className="relative mt-7 grid grid-cols-3 gap-2 border-t border-white/[0.08] pt-5">
            {['انتخاب هسته', 'تعریف اشتراک', 'بازبینی نهایی'].map((step, index) => (
              <div key={step} className="flex items-center gap-2 text-[10px] text-[#AAB5C4] sm:text-xs">
                <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border ${(review ? index < 3 : index < 2) ? 'border-[#C6F432]/50 bg-[#C6F432]/10 text-[#C6F432]' : 'border-white/10 text-[#748196]'}`}>{(review ? index < 3 : index < 2) ? <Check className="h-3.5 w-3.5" /> : index + 1}</span>
                <span>{step}</span>
              </div>
            ))}
          </div>
        </section>

        <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
          <div className="space-y-5">
            <section className="rounded-2xl border border-white/[0.09] bg-[#0A101A]/85 p-5 sm:p-6">
              <div className="mb-5 flex items-center gap-3"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#C6F432]/[0.08] text-[#C6F432]"><Layers3 className="h-4 w-4" /></span><div><h2 className="text-sm font-bold text-white">۱. انتخاب هسته</h2><p className="mt-1 text-[10px] text-[#8793A5]">اگر مطمئن نیستی، انتخاب هوشمند را بگذار.</p></div></div>
              <div className="grid gap-2 sm:grid-cols-2">
                {engineOptions.map((item) => {
                  const readiness = item.id === 'auto' ? null : getEngineReadiness(item.id);
                  const tag = readiness ? (readiness.ready ? 'پیکربندی معتبر؛ Provision غیرفعال' : readiness.detected ? 'شناسایی‌شده؛ آداپتور آماده نیست' : item.tag) : item.tag;
                  return <button key={item.id} type="button" onClick={() => { setEngine(item.id); setReview(false); resetDraft(); }} className={`rounded-xl border p-3 text-right transition-all ${engine === item.id ? 'border-[#C6F432]/45 bg-[#C6F432]/[0.07] shadow-[inset_0_0_25px_rgba(198,244,50,.035)]' : 'border-white/[0.08] bg-black/15 hover:border-white/20'}`}>
                    <span className="flex items-center justify-between gap-2"><span className="text-xs font-semibold text-[#F1F5F9]">{item.name}</span>{engine === item.id ? <Check className="h-4 w-4 text-[#C6F432]" /> : <span className="rounded-full bg-white/[0.05] px-2 py-1 text-[9px] text-[#9AA5B5]">{tag}</span>}</span>
                    <span className="mt-1 block text-[10px] leading-5 text-[#8491A4]">{item.detail}</span>
                    {readiness && <span className={`mt-1 block text-[9px] leading-5 ${readiness.ready ? 'text-emerald-300' : 'text-amber-200'}`}>{readiness.detail}</span>}
                  </button>;
                })}
              </div>
            </section>

            <section className="rounded-2xl border border-white/[0.09] bg-[#0A101A]/85 p-5 sm:p-6">
              <div className="mb-5 flex items-center gap-3"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#C6F432]/[0.08] text-[#C6F432]"><Gauge className="h-4 w-4" /></span><div><h2 className="text-sm font-bold text-white">۲. تعریف اشتراک</h2><p className="mt-1 text-[10px] text-[#8793A5]">از یک الگوی آماده شروع کن یا مقدارها را تغییر بده.</p></div></div>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {presets.map((item) => (
                  <button key={item.id} type="button" onClick={() => { choosePreset(item.id); setReview(false); resetDraft(); }} className={`rounded-xl border p-3 text-right transition-colors ${preset === item.id ? 'border-[#C6F432]/40 bg-[#C6F432]/[0.06]' : 'border-white/[0.08] bg-black/15 hover:border-white/20'}`}>
                    <span className="block text-xs font-bold text-[#F1F5F9]">{item.title}</span><span className="mt-1 block text-[9px] text-[#8995A7]">{item.description}</span>
                  </button>
                ))}
              </div>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <label className="space-y-2 text-xs text-[#AEB8C7] sm:col-span-2">نام سرویس
                  <input value={serviceName} onChange={(e) => { setServiceName(e.target.value); setReview(false); resetDraft(); }} maxLength={60} className="h-11 w-full rounded-xl border border-white/10 bg-[#05080E] px-3 text-sm text-white outline-none focus:border-[#C6F432]/50" placeholder="مثلاً اشتراک ویژه" />
                </label>
                <label className="space-y-2 text-xs text-[#AEB8C7]">حجم ترافیک (GB)
                  <input type="number" min={1} max={10000} value={volume} onChange={(e) => { setPreset('custom'); setVolume(Number(e.target.value)); setReview(false); resetDraft(); }} className="h-11 w-full rounded-xl border border-white/10 bg-[#05080E] px-3 text-sm text-white outline-none focus:border-[#C6F432]/50" />
                </label>
                <label className="space-y-2 text-xs text-[#AEB8C7]">اعتبار (روز)
                  <input type="number" min={1} max={3650} value={days} onChange={(e) => { setPreset('custom'); setDays(Number(e.target.value)); setReview(false); resetDraft(); }} className="h-11 w-full rounded-xl border border-white/10 bg-[#05080E] px-3 text-sm text-white outline-none focus:border-[#C6F432]/50" />
                </label>
                <label className="space-y-2 text-xs text-[#AEB8C7] sm:col-span-2">تعداد دستگاه مجاز
                  <input type="number" min={1} max={20} value={devices} onChange={(e) => { setPreset('custom'); setDevices(Number(e.target.value)); setReview(false); resetDraft(); }} className="h-11 w-full rounded-xl border border-white/10 bg-[#05080E] px-3 text-sm text-white outline-none focus:border-[#C6F432]/50" />
                </label>
              </div>
            </section>

            <section className="rounded-2xl border border-amber-300/15 bg-amber-300/[0.035] p-4 sm:p-5">
              <div className="flex items-start gap-3"><Server className="mt-0.5 h-4 w-4 shrink-0 text-amber-200" /><div><h2 className="text-xs font-bold text-amber-100">پیش‌نویس قابل ذخیره است؛ ساخت واقعی هنوز فعال نیست</h2><p className="mt-1 text-[11px] leading-6 text-[#A8B1BF]">تنظیمات را می‌توانی به‌صورت پیش‌نویس امن در D1 ذخیره کنی. صدور کانفیگ و ساخت اشتراک واقعی تا اتصال نود، تأیید سلامت هسته و تکمیل آداپتور غیرفعال می‌ماند.</p><p className="mt-2 border-t border-amber-200/10 pt-2 text-[10px] leading-5 text-[#D5C59C]">{inventoryMessage} · {nodeInventory.filter((node) => node.status === 'online').length} نود آنلاین · {engineInventory.length} موتور گزارش‌شده</p><button type="button" onClick={() => void refreshInventory()} className="mt-2 rounded-lg border border-amber-200/20 px-3 py-1.5 text-[10px] text-amber-100">بررسی دوبارهٔ نودها</button></div></div>
            </section>
          </div>

          <aside className="h-fit space-y-4 lg:sticky lg:top-24">
            <section className="rounded-2xl border border-[#C6F432]/20 bg-gradient-to-b from-[#101A22] to-[#080D14] p-5">
              <div className="flex items-center justify-between"><h2 className="text-sm font-bold text-white">خلاصه تنظیمات</h2><CircleHelp className="h-4 w-4 text-[#8793A5]" /></div>
              <div className="mt-4 space-y-3">
                {summary.map((item) => <div key={item.label} className="flex items-start justify-between gap-3 border-b border-white/[0.06] pb-2.5 text-[11px]"><span className="text-[#8290A3]">{item.label}</span><span className="max-w-[58%] text-left font-medium text-[#E4EAF2]">{item.value}</span></div>)}
              </div>
              <button type="button" disabled={!canPreview} onClick={() => setReview(true)} className="mt-5 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#C6F432] px-4 text-xs font-bold text-[#070A0D] transition hover:bg-[#D5FA5B] disabled:cursor-not-allowed disabled:opacity-40">بازبینی تنظیمات <ArrowLeft className="h-4 w-4" /></button>
              {review && <div className="mt-4 space-y-3 rounded-xl border border-[#C6F432]/20 bg-[#C6F432]/[0.055] p-3">
                <p className="flex items-center gap-2 text-xs font-semibold text-[#DDF69A]"><Check className="h-4 w-4" /> تنظیمات آماده ذخیره پیش‌نویس است</p>
                <p className="text-[10px] leading-5 text-[#A7B2C0]">این عملیات فقط یک پیش‌نویس در D1 ذخیره می‌کند؛ اشتراک یا کانفیگ VPN ایجاد نمی‌شود تا نود و آداپتور واقعی تأیید شوند.</p>
                <button type="button" onClick={() => void saveDraft()} disabled={savingDraft} className="inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-xl border border-[#C6F432]/30 bg-[#C6F432]/10 px-3 text-xs font-bold text-[#DDF69A] disabled:opacity-50">{savingDraft ? 'در حال ذخیره…' : 'ذخیره پیش‌نویس در ACCESS'}</button>
                {draftMessage && <p className="break-all text-[10px] leading-5 text-[#C6D3E1]">{draftMessage}{draftId ? ' · شناسه: '+draftId : ''}</p>}
              </div>}
            </section>
            <section className="rounded-xl border border-white/[0.08] bg-[#0A101A]/85 p-4">
              <div className="flex items-center justify-between gap-2"><h3 className="text-xs font-bold text-white">پیش‌نویس‌های اخیر</h3><span className="text-[9px] text-[#7F8CA0]">{savedDrafts.length} مورد</span></div>
              {draftsLoading ? <p className="mt-3 text-[10px] text-[#7F8CA0]">در حال دریافت…</p> : savedDrafts.length === 0 ? <p className="mt-3 text-[10px] leading-5 text-[#7F8CA0]">پیش‌نویس ذخیره‌شده‌ای وجود ندارد.</p> : <div className="mt-3 space-y-2">{savedDrafts.slice(0, 6).map((draft) => <div key={draft.id} className="rounded-lg border border-white/[0.06] bg-black/20 p-2.5"><div className="flex items-center justify-between gap-2"><span className="truncate text-[10px] font-semibold text-[#DCE5EF]">{draft.name}</span><span className="text-[9px] text-[#C6F432]">پیش‌نویس</span></div><p className="mt-1 text-[9px] text-[#8290A3]">{draft.traffic_limit_gb} GB · {draft.validity_days} روز · {draft.device_limit} دستگاه</p><p className="mt-1 text-[9px] text-[#66758A]">{new Date(draft.created_at.replace(' ', 'T') + 'Z').toLocaleString('fa-IR')}</p></div>)}</div>}
            </section>
            <div className="rounded-xl border border-white/[0.08] bg-white/[0.02] p-4 text-[10px] leading-6 text-[#8491A4]"><Clock3 className="mb-2 h-4 w-4 text-[#C6F432]" />زمان ساخت واقعی به وضعیت نود، هسته و تأیید سلامت وابسته است.</div>
            <div className="flex items-center gap-2 px-1 text-[10px] text-[#718096]"><LockKeyhole className="h-3.5 w-3.5" />کلیدها و اطلاعات حساس در رابط کاربری نمایش داده نمی‌شوند.</div>
          </aside>
        </div>
      </div>
    </AdminShell>
  );
}

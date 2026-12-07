import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { ArrowUpLeft, CheckCircle2, Clock3, Copy, ExternalLink, LoaderCircle, ShieldCheck, Upload, Wifi, PackageCheck, ClipboardCheck } from 'lucide-react';
import { callWorkersApi, WORKERS_ENDPOINTS } from '../services/apiClient';

type Plan = { id: string; gb: number; price: number };
type CreatedOrder = { orderId: string; customerToken: string; amount: number; planGb: number; cardNumber: string; cardHolder: string };
type OrderStatus = {
  orderId: string;
  planGb: number;
  amount: number;
  status: string;
  remainingSeconds: number | null;
  configLink?: string | null;
  rejectReason?: string | null;
};

const PLANS: Plan[] = [
  { id: 'vpn10', gb: 10, price: 40000 },
  { id: 'vpn20', gb: 20, price: 75000 },
  { id: 'vpn30', gb: 30, price: 110000 },
  { id: 'vpn50', gb: 50, price: 180000 },
  { id: 'vpn100', gb: 100, price: 350000 },
  { id: 'vpn200', gb: 200, price: 680000 },
  { id: 'vpn300', gb: 300, price: 990000 },
  { id: 'vpn400', gb: 400, price: 1280000 },
];
const API = 'https://access-platform-api.a21s-taqi.workers.dev';
const ORDER_STORAGE_KEY = 'access_limoovpn_active_order_v1';
function saveActiveOrder(order: CreatedOrder) { try { localStorage.setItem(ORDER_STORAGE_KEY, JSON.stringify(order)); window.dispatchEvent(new Event('limoovpn-order-updated')); } catch { /* storage may be unavailable */ } }
const money = (n: number) => new Intl.NumberFormat('fa-IR').format(n);
const statusText: Record<string, string> = {
  awaiting_receipt: 'در انتظار بارگذاری رسید',
  awaiting_review: 'رسید دریافت شد؛ در صف بررسی مدیر',
  rejected: 'رسید نیاز به اصلاح دارد',
  approved: 'پرداخت تأیید شد؛ در حال آماده‌سازی تحویل',
  completed: 'کانفیگ آماده و تحویل داده شد',
};

export function LimoovpnPage() {
  const [selected, setSelected] = useState('vpn50');
  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [phone, setPhone] = useState('');
  const [note, setNote] = useState('');
  const [created, setCreated] = useState<CreatedOrder | null>(null);
  const [receipt, setReceipt] = useState<File | null>(null);
  const [status, setStatus] = useState<OrderStatus | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [copied, setCopied] = useState('');
  const chosen = useMemo(() => PLANS.find((plan) => plan.id === selected), [selected]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(ORDER_STORAGE_KEY);
      if (raw) {
        const saved = JSON.parse(raw) as CreatedOrder;
        if (saved?.orderId && saved?.customerToken) setCreated(saved);
      }
    } catch { /* ignore invalid local order cache */ }
    const syncOrder = () => {
      try {
        const raw = localStorage.getItem(ORDER_STORAGE_KEY);
        if (!raw) return;
        const saved = JSON.parse(raw) as CreatedOrder;
        if (saved?.orderId && saved?.customerToken) setCreated(saved);
      } catch { /* ignore invalid local order cache */ }
    };
    window.addEventListener('storage', syncOrder);
    window.addEventListener('limoovpn-order-updated', syncOrder);
    return () => {
      window.removeEventListener('storage', syncOrder);
      window.removeEventListener('limoovpn-order-updated', syncOrder);
    };
  }, []);

  useEffect(() => {
    if (!created) return;
    let alive = true;
    const refresh = async () => {
      try {
        const response = await fetch(
          API + '/api/v1/vpn/orders/' + created.orderId + '?token=' + encodeURIComponent(created.customerToken),
          { cache: 'no-store' },
        );
        const payload = await response.json();
        if (alive && response.ok && payload.data) setStatus(payload.data as OrderStatus);
      } catch {
        // The next polling cycle retries automatically.
      }
    };
    void refresh();
    const timer = window.setInterval(() => void refresh(), 4000);
    return () => {
      alive = false;
      window.clearInterval(timer);
    };
  }, [created]);

  async function createOrder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!chosen || submitting) return;
    setSubmitting(true);
    setError('');
    setMessage('');
    const response = await callWorkersApi<CreatedOrder>(WORKERS_ENDPOINTS.vpnOrders, {
      method: 'POST',
      body: { planId: chosen.id, fullName, telegramUsername: username, phone, note },
    });
    if (response.ok && response.data) {
      saveActiveOrder(response.data);
      setCreated(response.data);
      setStatus({
        orderId: response.data.orderId,
        planGb: response.data.planGb,
        amount: response.data.amount,
        status: 'awaiting_receipt',
        remainingSeconds: null,
        configLink: null,
        rejectReason: null,
      });
    } else {
      setError(response.error || 'ایجاد سفارش انجام نشد.');
    }
    setSubmitting(false);
  }

  async function sendReceipt(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!created || !receipt || uploading) return;
    setUploading(true);
    setError('');
    setMessage('');
    const data = new FormData();
    data.set('token', created.customerToken);
    data.set('receipt', receipt);
    try {
      const response = await fetch(API + '/api/v1/vpn/orders/' + created.orderId + '/receipt', {
        method: 'POST',
        body: data,
        credentials: 'omit',
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || 'ارسال رسید ناموفق بود.');
      setMessage(payload.data?.message || 'رسید با موفقیت ارسال شد.');
      setStatus((current) => current ? { ...current, status: 'awaiting_review', rejectReason: null } : current);
      setReceipt(null);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'ارسال رسید انجام نشد.');
    } finally {
      setUploading(false);
    }
  }

  async function copyText(value: string, label: string) {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(label);
      window.setTimeout(() => setCopied(''), 2200);
    } catch {
      setError('کپی خودکار در این مرورگر در دسترس نیست؛ لینک را انتخاب و کپی کن.');
    }
  }

  const remaining = status?.remainingSeconds ?? null;
  const isDelivered = status?.status === 'completed' && Boolean(status.configLink);
  const canUploadReceipt = status?.status === 'awaiting_receipt' || status?.status === 'rejected';

  return (
    <div dir="rtl" className="relative min-h-[80vh] overflow-hidden bg-[#05070B] text-[#E6EBF2]">
      <div className="pointer-events-none absolute inset-0 access-grid-bg opacity-30" />
      <div className="pointer-events-none absolute -top-32 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-[#C6F432]/[0.09] blur-[120px]" />
      <section className="relative mx-auto max-w-6xl px-4 pb-20 pt-14 sm:px-6 lg:px-8 lg:pt-20">
        <header className="mx-auto max-w-3xl text-center">
          <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl border border-[#C6F432]/30 bg-[#C6F432]/[0.08] text-[#C6F432]">
            <Wifi className="h-7 w-7" />
          </div>
          <p className="font-mono text-[10px] tracking-[0.3em] text-[#C6F432]">LIMOO VPN / ACCESS NETWORK</p>
          <h1 className="mt-4 text-3xl font-black tracking-tight text-white sm:text-5xl">اتصال شیرین‌تر، سریع‌تر</h1>
          <p className="mx-auto mt-5 max-w-xl text-sm leading-8 text-[#9CA6B8]">
            بسته‌ات را انتخاب کن، پرداخت را انجام بده و رسید را همین‌جا بفرست؛ لینک کانفیگ پس از تأیید مدیر در همین صفحه تحویل داده می‌شود.
          </p>
        </header>

        {!created ? (
          <div className="mt-12 grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
            <div className="rounded-[2rem] border border-white/10 bg-[#0A0F19]/85 p-5 shadow-2xl sm:p-8">
              <div className="mb-6 flex items-center justify-between">
                <div><p className="text-xs text-[#8D98AA]">مرحله ۰۱</p><h2 className="mt-1 text-lg font-bold text-white">انتخاب بسته</h2></div>
                <span className="rounded-full border border-[#C6F432]/20 px-3 py-1 text-[10px] text-[#C6F432]">قیمت قطعی</span>
              </div>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {PLANS.map((plan) => (
                  <button key={plan.id} type="button" onClick={() => setSelected(plan.id)}
                    className={'rounded-2xl border p-4 text-right transition-all ' + (selected === plan.id ? 'border-[#C6F432]/70 bg-[#C6F432]/[0.09] shadow-[0_0_24px_#c6f43212]' : 'border-white/10 bg-white/[0.025] hover:border-white/25')}>
                    <span className="block text-2xl font-black tabular-nums text-white">{money(plan.gb)}<small className="mr-1 text-xs text-[#9CA6B8]">GB</small></span>
                    <span className="mt-3 block text-xs font-semibold text-[#C6F432]">{money(plan.price)} تومان</span>
                  </button>
                ))}
              </div>
              <div className="mt-7 grid gap-3 border-t border-white/10 pt-6 sm:grid-cols-3">
                {[
                  { icon: ShieldCheck, title: 'پرداخت کنترل‌شده', desc: 'بررسی رسید توسط مدیر' },
                  { icon: Clock3, title: 'تحویل شفاف', desc: 'نمایش وضعیت سفارش لحظه‌ای' },
                  { icon: PackageCheck, title: 'تحویل کانفیگ', desc: 'لینک اختصاصی در همین صفحه' },
                ].map((item) => (
                  <div key={item.title} className="flex gap-3">
                    <item.icon className="mt-0.5 h-4 w-4 shrink-0 text-[#C6F432]" />
                    <div><p className="text-xs font-semibold text-white">{item.title}</p><p className="mt-1 text-[10px] leading-5 text-[#8490A3]">{item.desc}</p></div>
                  </div>
                ))}
              </div>
            </div>

            <form onSubmit={createOrder} className="rounded-[2rem] border border-white/10 bg-[#0A0F19]/90 p-5 sm:p-8">
              <p className="text-xs text-[#8D98AA]">مرحله ۰۲</p><h2 className="mt-1 text-lg font-bold text-white">اطلاعات سفارش</h2>
              <div className="mt-6 space-y-4">
                <label className="block text-xs text-[#AEB8C8]">نام و نام خانوادگی
                  <input required minLength={2} maxLength={80} value={fullName} onChange={(event) => setFullName(event.target.value)} className="mt-2 min-h-12 w-full rounded-xl border border-white/10 bg-[#05070B] px-4 text-sm text-white outline-none focus:border-[#C6F432]/60" placeholder="نام شما" />
                </label>
                <label className="block text-xs text-[#AEB8C8]">آیدی تلگرام
                  <input required pattern="[A-Za-z0-9_]{5,32}" maxLength={40} value={username} onChange={(event) => setUsername(event.target.value.replace(/^@/, ''))} className="mt-2 min-h-12 w-full rounded-xl border border-white/10 bg-[#05070B] px-4 text-sm text-white outline-none focus:border-[#C6F432]/60" placeholder="username" dir="ltr" />
                </label>
                <label className="block text-xs text-[#AEB8C8]">شماره تماس <span className="text-[#687386]">(اختیاری)</span>
                  <input maxLength={32} value={phone} onChange={(event) => setPhone(event.target.value)} className="mt-2 min-h-12 w-full rounded-xl border border-white/10 bg-[#05070B] px-4 text-sm text-white outline-none" placeholder="09…" dir="ltr" />
                </label>
                <label className="block text-xs text-[#AEB8C8]">توضیحات <span className="text-[#687386]">(اختیاری)</span>
                  <textarea rows={2} maxLength={240} value={note} onChange={(event) => setNote(event.target.value)} className="mt-2 w-full rounded-xl border border-white/10 bg-[#05070B] px-4 py-3 text-sm text-white outline-none" />
                </label>
              </div>
              {chosen && <div className="mt-6 rounded-2xl border border-[#C6F432]/20 bg-[#C6F432]/[0.06] p-4">
                <div className="flex justify-between text-xs text-[#AEB8C8]"><span>بسته انتخابی</span><span>{money(chosen.gb)} گیگابایت</span></div>
                <div className="mt-3 flex items-end justify-between"><span className="text-xs text-[#AEB8C8]">مبلغ قابل پرداخت</span><strong className="text-xl text-[#C6F432]">{money(chosen.price)} <small className="text-xs">تومان</small></strong></div>
              </div>}
              {error && <p role="alert" className="mt-4 rounded-xl border border-red-400/20 bg-red-400/5 p-3 text-xs text-red-300">{error}</p>}
              <button disabled={!chosen || submitting} className="mt-5 flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#C6F432] px-5 text-sm font-bold text-[#05070B] disabled:opacity-50">
                {submitting ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <>ادامه و دریافت اطلاعات پرداخت <ArrowUpLeft className="h-4 w-4" /></>}
              </button>
              <p className="mt-4 text-center text-[10px] leading-6 text-[#758195]">پس از ساخت سفارش، شماره کارت و مبلغ دقیق نمایش داده می‌شود.</p>
            </form>
          </div>
        ) : (
          <div className="mx-auto mt-12 max-w-2xl space-y-5">
            <div className="overflow-hidden rounded-[2rem] border border-[#C6F432]/25 bg-[#0A0F19]/90 shadow-2xl">
              <div className="flex items-center justify-between border-b border-white/10 px-6 py-5 sm:px-8">
                <div><p className="text-xs text-[#8D98AA]">کد پیگیری سفارش</p><p className="mt-2 font-mono text-2xl font-black text-[#C6F432]">#{created.orderId}</p></div>
                <span className="rounded-full border border-[#C6F432]/20 bg-[#C6F432]/[0.07] px-3 py-2 text-[10px] text-[#C6F432]">LIMOO ORDER</span>
              </div>
              <div className="p-6 sm:p-8">
                <div className="rounded-2xl border border-white/10 bg-[#05070B] p-5">
                  <p className="text-xs text-[#9CA6B8]">مبلغ دقیق قابل پرداخت</p>
                  <p className="mt-2 text-3xl font-black text-white">{money(created.amount)} <small className="text-sm text-[#C6F432]">تومان</small></p>
                  <div className="mt-5 border-t border-white/10 pt-4">
                    <p className="text-xs text-[#9CA6B8]">شماره کارت</p>
                    <div className="mt-2 flex items-center justify-between gap-3">
                      <b dir="ltr" className="text-lg tracking-wider text-white">{created.cardNumber.replace(/(\d{4})(?=\d)/g, '$1 ')}</b>
                      <button type="button" onClick={() => void copyText(created.cardNumber.replace(/\s/g, ''), 'card')} className="rounded-lg bg-white/10 p-2 text-[#C6F432]" aria-label="کپی شماره کارت"><Copy className="h-4 w-4" /></button>
                    </div>
                    <p className="mt-2 text-xs text-[#AEB8C8]">به نام: {created.cardHolder}</p>
                    {copied === 'card' && <p className="mt-2 text-[10px] text-[#C6F432]">شماره کارت کپی شد.</p>}
                  </div>
                </div>
                <p className="mt-4 text-xs leading-6 text-[#AEB8C8]">پس از انتقال دقیق مبلغ بالا، تصویر رسید را در بخش زیر بارگذاری کن. سفارش پس از بررسی مدیر، لینک کانفیگ اختصاصی را دریافت می‌کند.</p>
              </div>
            </div>

            <div className="rounded-[2rem] border border-white/10 bg-[#0A0F19]/90 p-6 sm:p-8">
              <div className="flex items-center justify-between gap-3">
                <div><p className="text-xs text-[#8D98AA]">پیگیری زنده</p><h2 className="mt-1 text-lg font-bold text-white">وضعیت سفارش</h2></div>
                <span className="flex items-center gap-2 rounded-full border border-white/10 px-3 py-2 text-[10px] text-[#AEB8C8]"><span className="h-2 w-2 animate-pulse rounded-full bg-[#C6F432]" /> به‌روزرسانی خودکار</span>
              </div>
              <div className="mt-6 grid grid-cols-3 gap-2">
                {[
                  { label: 'ثبت سفارش', active: true },
                  { label: 'بررسی پرداخت', active: ['awaiting_review', 'approved', 'completed'].includes(status?.status || '') },
                  { label: 'تحویل کانفیگ', active: isDelivered },
                ].map((step) => <div key={step.label} className={'rounded-xl border p-3 text-center ' + (step.active ? 'border-[#C6F432]/30 bg-[#C6F432]/[0.07]' : 'border-white/10 bg-white/[0.02]')}>
                  <div className={'mx-auto mb-2 flex h-6 w-6 items-center justify-center rounded-full ' + (step.active ? 'bg-[#C6F432] text-[#101407]' : 'bg-white/10 text-[#778397]')}><CheckCircle2 className="h-3.5 w-3.5" /></div>
                  <span className={'text-[10px] ' + (step.active ? 'text-[#C6F432]' : 'text-[#778397]')}>{step.label}</span>
                </div>)}
              </div>
              <div className="mt-5 rounded-2xl border border-white/10 bg-[#05070B] p-5">
                <p className="text-xs text-[#8D98AA]">وضعیت فعلی</p>
                <p className="mt-2 text-sm font-bold text-[#C6F432]">{statusText[status?.status || ''] || 'در حال دریافت وضعیت…'}</p>
                {status?.status === 'awaiting_review' && <p className="mt-2 text-xs leading-6 text-[#9CA6B8]">رسید به دست مدیر رسیده است. پس از بررسی، نتیجه همین‌جا نمایش داده می‌شود.</p>}
                {status?.status === 'rejected' && <div className="mt-3 rounded-xl border border-red-400/20 bg-red-400/[0.06] p-3"><p className="text-xs font-bold text-red-300">توضیح مدیر</p><p className="mt-2 text-xs leading-6 text-[#D4A6A6]">{status.rejectReason || 'رسید تأیید نشد؛ لطفاً تصویر واضح و صحیح را دوباره ارسال کن.'}</p></div>}
                {status?.status === 'approved' && <div className="mt-4 rounded-xl bg-[#C6F432]/10 p-4"><p className="text-xs text-[#AEB8C8]">زمان باقی‌مانده تا نمایش کانفیگ</p><p className="mt-2 text-3xl font-black tabular-nums text-[#C6F432]">{remaining === null ? '۱۰:۰۰' : String(Math.floor(remaining / 60)).padStart(2, '0') + ':' + String(remaining % 60).padStart(2, '0')}</p><p className="mt-2 text-[10px] leading-5 text-[#9CA6B8]">این زمان از لحظه تأیید رسید محاسبه می‌شود؛ اگر کانفیگ زودتر آماده شود، مدیر آن را فوری ارسال می‌کند و منتظر پایان تایمر نمی‌ماند.</p></div>}
                {isDelivered && status?.configLink && <div className="mt-5 rounded-2xl border border-[#C6F432]/30 bg-[#C6F432]/[0.06] p-4">
                  <div className="flex items-center gap-2 text-[#C6F432]"><PackageCheck className="h-5 w-5" /><strong className="text-sm">کانفیگ شما آماده است</strong></div>
                  <p className="mt-2 text-xs leading-6 text-[#AEB8C8]">لینک اختصاصی سفارش در ادامه قرار دارد. آن را کپی کن و داخل برنامه اتصال خود وارد کن.</p>
                  <textarea readOnly value={status.configLink} dir="ltr" rows={3} className="mt-4 w-full resize-y rounded-xl border border-white/10 bg-[#05070B] p-3 text-left text-xs leading-6 text-white outline-none" />
                  <div className="mt-3 grid grid-cols-2 gap-2">
                    <button type="button" onClick={() => void copyText(status.configLink || '', 'config')} className="flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#C6F432] px-3 text-xs font-bold text-[#101407]"><ClipboardCheck className="h-4 w-4" />{copied === 'config' ? 'کپی شد' : 'کپی لینک کانفیگ'}</button>
                    <a href={status.configLink} target="_blank" rel="noreferrer" className="flex min-h-11 items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-3 text-xs font-semibold text-white"><ExternalLink className="h-4 w-4" />باز کردن لینک</a>
                  </div>
                </div>}
              </div>
            </div>

            {canUploadReceipt && <form onSubmit={sendReceipt} className="rounded-[2rem] border border-white/10 bg-[#0A0F19]/90 p-6 sm:p-8">
              <h2 className="font-bold text-white">{status?.status === 'rejected' ? 'ارسال مجدد رسید' : 'ارسال رسید پرداخت'}</h2>
              <label className="mt-4 flex cursor-pointer flex-col items-center gap-3 rounded-2xl border border-dashed border-[#C6F432]/40 bg-[#C6F432]/[0.04] p-7 text-center">
                <Upload className="h-7 w-7 text-[#C6F432]" /><span className="text-sm text-white">انتخاب تصویر رسید</span><span className="text-[10px] text-[#8D98AA]">JPG، PNG یا WEBP ـ حداکثر ۵ مگابایت</span>
                <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={(event) => setReceipt(event.target.files?.[0] || null)} />
                {receipt && <b className="text-xs text-[#C6F432]">{receipt.name}</b>}
              </label>
              <button disabled={!receipt || uploading} className="mt-4 flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#C6F432] font-bold text-[#05070B] disabled:opacity-50">
                {uploading ? <LoaderCircle className="h-4 w-4 animate-spin" /> : 'ارسال رسید برای بررسی'}
              </button>
            </form>}

            {message && <p className="rounded-xl border border-[#C6F432]/20 bg-[#C6F432]/[0.06] p-4 text-sm text-[#C6F432]">{message}</p>}
            {error && <p role="alert" className="rounded-xl border border-red-400/20 bg-red-400/5 p-4 text-sm text-red-300">{error}</p>}
            <p className="text-center text-[10px] text-[#687386]">لازم نیست این صفحه را باز نگه داری؛ سفارش در مرورگر ذخیره می‌شود و با برگشتن به سایت دوباره قابل پیگیری است.</p>
          </div>
        )}
      </section>
    </div>
  );
}

import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { ArrowUpLeft, CheckCircle2, Clock3, LoaderCircle, ShieldCheck, Wifi } from 'lucide-react';
import { callWorkersApi, WORKERS_ENDPOINTS } from '../services/apiClient';

type Plan = { id: string; gb: number; price: number };
type PlansResponse = { plans: Plan[] };
type OrderResponse = { orderId: string; message: string };

const money = (value: number) => new Intl.NumberFormat('fa-IR').format(value);

export function LimoovpnPage() {
  const [plans, setPlans] = useState<Plan[]>([]);
  const [selected, setSelected] = useState('vpn50');
  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [phone, setPhone] = useState('');
  const [note, setNote] = useState('');
  const [loadingPlans, setLoadingPlans] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState<OrderResponse | null>(null);

  useEffect(() => {
    let active = true;
    callWorkersApi<PlansResponse>(WORKERS_ENDPOINTS.vpnPlans, { method: 'GET' })
      .then((result) => {
        if (!active) return;
        if (result.ok && result.data?.plans?.length) setPlans(result.data.plans);
        else setError(result.error || 'دریافت بسته‌ها ناموفق بود.');
      })
      .finally(() => { if (active) setLoadingPlans(false); });
    return () => { active = false; };
  }, []);

  const chosen = useMemo(() => plans.find((plan) => plan.id === selected), [plans, selected]);

  async function submitOrder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!chosen || submitting) return;
    setSubmitting(true);
    setError('');
    const result = await callWorkersApi<OrderResponse>(WORKERS_ENDPOINTS.vpnOrders, {
      method: 'POST',
      body: { planId: chosen.id, fullName, telegramUsername: username, phone, note },
    });
    if (result.ok && result.data) setSuccess(result.data);
    else setError(result.error || 'ثبت سفارش انجام نشد.');
    setSubmitting(false);
  }

  return (
    <div dir="rtl" className="relative min-h-[80vh] overflow-hidden bg-[#05070B] text-[#E6EBF2]">
      <div className="pointer-events-none absolute inset-0 access-grid-bg opacity-30" />
      <div className="pointer-events-none absolute -top-32 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-[#C6F432]/[0.09] blur-[120px]" />
      <section className="relative mx-auto max-w-6xl px-4 pb-20 pt-14 sm:px-6 lg:px-8 lg:pt-20">
        <div className="mx-auto max-w-3xl text-center">
          <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl border border-[#C6F432]/30 bg-[#C6F432]/[0.08] text-[#C6F432]"><Wifi className="h-7 w-7" /></div>
          <p className="font-mono text-[10px] tracking-[0.3em] text-[#C6F432]">LIMOO VPN / ACCESS NETWORK</p>
          <h1 className="mt-4 text-3xl font-black tracking-tight text-white sm:text-5xl">اتصال شیرین‌تر، سریع‌تر</h1>
          <p className="mx-auto mt-5 max-w-xl text-sm leading-8 text-[#9CA6B8]">بسته موردنظرت را انتخاب کن؛ سفارش مستقیماً به ربات مدیریت LIMOOVPN ارسال می‌شود و ادامه هماهنگی پرداخت در تلگرام انجام خواهد شد.</p>
        </div>

        <div className="mt-12 grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
          <div className="rounded-[2rem] border border-white/10 bg-[#0A0F19]/85 p-5 shadow-2xl sm:p-8">
            <div className="mb-6 flex items-center justify-between gap-3">
              <div><p className="text-xs text-[#8D98AA]">مرحله ۰۱</p><h2 className="mt-1 text-lg font-bold text-white">انتخاب بسته</h2></div>
              <span className="rounded-full border border-[#C6F432]/20 px-3 py-1 text-[10px] text-[#C6F432]">قیمت‌های ربات</span>
            </div>
            {loadingPlans ? <div className="flex items-center justify-center gap-2 py-16 text-sm text-[#9CA6B8]"><LoaderCircle className="h-4 w-4 animate-spin" />در حال دریافت قیمت‌ها…</div> : (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {plans.map((plan) => (
                  <button key={plan.id} type="button" onClick={() => setSelected(plan.id)} className={`relative rounded-2xl border p-4 text-right transition-all ${selected === plan.id ? 'border-[#C6F432]/70 bg-[#C6F432]/[0.09] shadow-[0_0_30px_rgba(198,244,50,0.08)]' : 'border-white/10 bg-white/[0.025] hover:border-white/25'}`}>
                    {plan.gb === 50 && <span className="absolute -top-2 left-3 rounded-full bg-[#C6F432] px-2 py-0.5 text-[9px] font-bold text-[#05070B]">محبوب</span>}
                    <span className="block text-2xl font-black tabular-nums text-white">{money(plan.gb)}<small className="mr-1 text-xs font-medium text-[#9CA6B8]">GB</small></span>
                    <span className="mt-3 block text-xs font-semibold text-[#C6F432]">{money(plan.price)} تومان</span>
                  </button>
                ))}
              </div>
            )}
            <div className="mt-7 grid gap-3 border-t border-white/10 pt-6 sm:grid-cols-3">
              {[{ icon: ShieldCheck, title: 'ثبت مستقیم سفارش', desc: 'ارسال امن از سرور به ربات' }, { icon: Clock3, title: 'بررسی توسط پشتیبانی', desc: 'تأیید پرداخت پیش از تحویل' }, { icon: CheckCircle2, title: 'کد پیگیری', desc: 'شناسه برای دنبال‌کردن سفارش' }].map((item) => <div key={item.title} className="flex gap-3"><item.icon className="mt-0.5 h-4 w-4 shrink-0 text-[#C6F432]" /><div><p className="text-xs font-semibold text-white">{item.title}</p><p className="mt-1 text-[10px] leading-5 text-[#8490A3]">{item.desc}</p></div></div>)}
            </div>
          </div>

          <form onSubmit={submitOrder} className="rounded-[2rem] border border-white/10 bg-[#0A0F19]/90 p-5 sm:p-8">
            <p className="text-xs text-[#8D98AA]">مرحله ۰۲</p><h2 className="mt-1 text-lg font-bold text-white">اطلاعات سفارش</h2>
            <div className="mt-6 space-y-4">
              <label className="block text-xs text-[#AEB8C8]">نام و نام خانوادگی<input required minLength={2} maxLength={80} value={fullName} onChange={(e) => setFullName(e.target.value)} className="mt-2 min-h-12 w-full rounded-xl border border-white/10 bg-[#05070B] px-4 text-sm text-white outline-none focus:border-[#C6F432]/60" placeholder="نام شما" /></label>
              <label className="block text-xs text-[#AEB8C8]">آیدی تلگرام<input required pattern="[A-Za-z0-9_]{5,32}" maxLength={40} value={username} onChange={(e) => setUsername(e.target.value.replace(/^@/, ''))} className="mt-2 min-h-12 w-full rounded-xl border border-white/10 bg-[#05070B] px-4 text-sm text-white outline-none focus:border-[#C6F432]/60" placeholder="username" dir="ltr" /></label>
              <label className="block text-xs text-[#AEB8C8]">شماره تماس <span className="text-[#687386]">(اختیاری)</span><input maxLength={32} value={phone} onChange={(e) => setPhone(e.target.value)} className="mt-2 min-h-12 w-full rounded-xl border border-white/10 bg-[#05070B] px-4 text-sm text-white outline-none focus:border-[#C6F432]/60" placeholder="09…" dir="ltr" /></label>
              <label className="block text-xs text-[#AEB8C8]">توضیحات <span className="text-[#687386]">(اختیاری)</span><textarea rows={2} maxLength={240} value={note} onChange={(e) => setNote(e.target.value)} className="mt-2 w-full rounded-xl border border-white/10 bg-[#05070B] px-4 py-3 text-sm text-white outline-none focus:border-[#C6F432]/60" placeholder="در صورت نیاز…" /></label>
            </div>
            {chosen && <div className="mt-6 rounded-2xl border border-[#C6F432]/20 bg-[#C6F432]/[0.06] p-4"><div className="flex items-center justify-between text-xs text-[#AEB8C8]"><span>بسته انتخابی</span><span>{money(chosen.gb)} گیگابایت</span></div><div className="mt-3 flex items-end justify-between"><span className="text-xs text-[#AEB8C8]">مبلغ قابل پرداخت</span><strong className="text-xl tabular-nums text-[#C6F432]">{money(chosen.price)} <small className="text-xs">تومان</small></strong></div></div>}
            {error && <p role="alert" className="mt-4 rounded-xl border border-red-400/20 bg-red-400/5 p-3 text-xs leading-6 text-red-300">{error}</p>}
            {success ? <div className="mt-5 rounded-2xl border border-[#C6F432]/30 bg-[#C6F432]/[0.07] p-4"><CheckCircle2 className="h-6 w-6 text-[#C6F432]" /><p className="mt-2 font-bold text-white">سفارش ارسال شد</p><p className="mt-2 text-xs leading-6 text-[#B8C2D1]">{success.message}</p><p className="mt-2 font-mono text-sm text-[#C6F432]">#{success.orderId}</p></div> : <button disabled={!chosen || loadingPlans || submitting} className="mt-5 flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#C6F432] px-5 text-sm font-bold text-[#05070B] transition hover:bg-[#d5ff4a] disabled:cursor-not-allowed disabled:opacity-50">{submitting ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <>ارسال سفارش به ربات <ArrowUpLeft className="h-4 w-4" /></>}</button>}
            <p className="mt-4 text-center text-[10px] leading-6 text-[#758195]">ثبت سفارش به‌معنای پرداخت یا تحویل خودکار نیست؛ جزئیات پرداخت در تلگرام اعلام می‌شود.</p>
          </form>
        </div>
      </section>
    </div>
  );
}

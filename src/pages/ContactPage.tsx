import { ArrowUpLeft, Bot, MessageCircle, Send, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ActionLink } from '../components/ui/Button';

const CONTACT_TELEGRAM = 'https://t.me/AccessContact';
const ACCESS_BOT = 'https://t.me/ACCESS_shopbot?start=ref_8648990980';

export function ContactPage() {
  return (
    <div className="relative overflow-hidden">
      <section className="relative isolate overflow-hidden border-b silver-hairline bg-[#06090F] py-16 sm:py-20 lg:py-24">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 access-grid-bg opacity-25" />
        <div aria-hidden="true" className="pointer-events-none absolute -left-40 -top-40 h-[32rem] w-[32rem] rounded-full bg-[#C6F432]/[0.07] blur-[120px]" />
        <div className="relative mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <div className="grid gap-12 lg:grid-cols-[1fr_.8fr] lg:items-end">
            <div>
              <p className="inline-flex items-center gap-2 rounded-full border border-[#C6F432]/20 bg-[#C6F432]/[0.06] px-4 py-2 font-mono text-[10px] tracking-[.18em] text-[#C6F432]"><span className="h-1.5 w-1.5 rounded-full bg-[#C6F432]" /> ACCESS / LET'S CONNECT</p>
              <h1 className="mt-7 max-w-3xl text-4xl font-black leading-[1.4] text-white sm:text-5xl lg:text-6xl">هر پروژه بزرگ،<span className="block lime-metallic-text">با یک گفتگو شروع می‌شود.</span></h1>
              <p className="mt-6 max-w-2xl text-sm leading-8 text-[#A7B1C2] sm:text-base">درباره ایده، نیاز فنی یا مسیر مناسب برای ساخت محصولت صحبت کنیم. جزئیات اولیه را بفرست تا گفتگو را از جای درست شروع کنیم.</p>
              <div className="mt-8 flex flex-wrap gap-3"><ActionLink to="/request" variant="primary" size="lg"><span>ثبت درخواست پروژه</span><ArrowUpLeft className="h-4 w-4" /></ActionLink><a href={CONTACT_TELEGRAM} target="_blank" rel="noreferrer" className="inline-flex min-h-12 items-center gap-2 rounded-xl border silver-hairline bg-white/[0.03] px-5 text-sm font-semibold text-[#E6EBF2] transition-colors hover:border-[#C6F432]/40"><MessageCircle className="h-4 w-4 text-[#C6F432]" /> گفتگوی مستقیم</a></div>
            </div>
            <div className="relative rounded-[2rem] border border-white/10 bg-[#0A101A]/85 p-6 shadow-[0_35px_100px_rgba(0,0,0,.45)] backdrop-blur-xl sm:p-8">
              <div className="flex items-center justify-between border-b border-white/10 pb-5"><span className="font-mono text-[10px] tracking-[.2em] text-[#C6F432]">CONTACT CHANNELS</span><Sparkles className="h-4 w-4 text-[#C6F432]" /></div>
              <a href={CONTACT_TELEGRAM} target="_blank" rel="noreferrer" className="group mt-5 flex items-center justify-between gap-4 rounded-2xl border border-white/[0.08] bg-white/[0.025] p-5 transition-all hover:border-[#C6F432]/35 hover:bg-[#C6F432]/[0.035]">
                <div className="flex items-center gap-4"><span className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#C6F432]/20 bg-[#C6F432]/[0.07] text-[#C6F432]"><Send className="h-5 w-5" /></span><span><span className="block text-sm font-bold text-white">پشتیبانی و ارتباط مستقیم</span><span className="mt-1 block font-mono text-xs text-[#C6F432]" dir="ltr">@AccessContact</span></span></div><ArrowUpLeft className="h-5 w-5 text-[#778397] transition-transform group-hover:-translate-x-1 group-hover:-translate-y-1" />
              </a>
              <a href={ACCESS_BOT} target="_blank" rel="noreferrer" className="group mt-3 flex items-center justify-between gap-4 rounded-2xl border border-white/[0.08] bg-white/[0.025] p-5 transition-all hover:border-[#C6F432]/35 hover:bg-[#C6F432]/[0.035]">
                <div className="flex items-center gap-4"><span className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#C6F432]/20 bg-[#C6F432]/[0.07] text-[#C6F432]"><Bot className="h-5 w-5" /></span><span><span className="block text-sm font-bold text-white">ربات خدمات ACCESS</span><span className="mt-1 block font-mono text-xs text-[#C6F432]" dir="ltr">@ACCESS_shopbot</span></span></div><ArrowUpLeft className="h-5 w-5 text-[#778397] transition-transform group-hover:-translate-x-1 group-hover:-translate-y-1" />
              </a>
              <div className="mt-6 border-t border-white/[0.08] pt-5"><p className="text-xs leading-7 text-[#8F9BAD]">برای شرح نیازهای پروژه، زمان‌بندی و جزئیات اجرایی از فرم درخواست استفاده کن.</p><Link to="/request" className="mt-3 inline-flex items-center gap-2 text-xs font-semibold text-[#C6F432]">رفتن به فرم پروژه <ArrowUpLeft className="h-3.5 w-3.5" /></Link></div>
            </div>
          </div>
        </div>
      </section>
      <section className="bg-[#080C13] py-12 sm:py-16"><div className="mx-auto grid max-w-7xl gap-4 px-5 sm:px-8 md:grid-cols-3 lg:px-10">{[{n:'01',t:'شرح مسئله',d:'نیاز و هدف اصلی پروژه را مشخص کن.'},{n:'02',t:'بررسی مسیر',d:'راهکار و محدوده مناسب بررسی می‌شود.'},{n:'03',t:'شروع همکاری',d:'پس از توافق درباره جزئیات، مسیر اجرا مشخص می‌شود.'}].map(x=><div key={x.n} className="rounded-2xl border border-white/[0.08] bg-white/[0.025] p-5"><span className="font-mono text-xs text-[#C6F432]">{x.n} / NEXT STEP</span><h2 className="mt-5 text-base font-bold text-white">{x.t}</h2><p className="mt-2 text-xs leading-7 text-[#929EAF]">{x.d}</p></div>)}</div></section>
    </div>
  );
}

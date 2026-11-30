import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowUpLeft, Bot, Braces, Code2, Layers3, Orbit, Sparkles, Workflow, Zap } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { ProjectShowcaseSection } from '../components/home/ProjectShowcaseSection';
import { FinalExperienceSection } from '../components/home/FinalExperienceSection';

const capabilities = [
  { icon: Code2, title: 'وب‌سایت و پلتفرم', text: 'تجربه‌های دیجیتال سریع، دقیق و قابل توسعه.' },
  { icon: Bot, title: 'ربات و ابزار هوشمند', text: 'ابزارهایی که کارهای تکراری را ساده می‌کنند.' },
  { icon: Workflow, title: 'اتوماسیون کسب‌وکار', text: 'اتصال سرویس‌ها و ساخت جریان‌های یکپارچه.' },
];

export function HomePage() {
  const reduced = useReducedMotion();

  return (
    <div className="relative overflow-hidden">
      <section className="relative isolate min-h-[720px] overflow-hidden border-b border-white/[0.07] bg-[#05070B] sm:min-h-[760px] lg:min-h-[790px]">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 access-grid-bg opacity-[0.22]" />
        <div aria-hidden="true" className="pointer-events-none absolute -right-36 top-[-8rem] h-[34rem] w-[34rem] rounded-full bg-[#C6F432]/[0.075] blur-[120px]" />
        <div aria-hidden="true" className="pointer-events-none absolute -left-40 bottom-[-15rem] h-[38rem] w-[38rem] rounded-full bg-[#7A8FA8]/[0.09] blur-[140px]" />
        <div className="relative mx-auto grid min-h-[720px] max-w-7xl items-center gap-12 px-5 pb-24 pt-16 sm:px-8 lg:min-h-[790px] lg:grid-cols-[1.04fr_.96fr] lg:gap-8 lg:px-10 lg:pb-28 lg:pt-12">
          <motion.div
            initial={reduced ? false : { opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 text-right"
          >
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-[#C6F432]/20 bg-[#C6F432]/[0.06] px-4 py-2 text-[10px] font-medium tracking-[0.14em] text-[#D8F68A]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#C6F432] shadow-[0_0_14px_#C6F432]" />
              ACCESS DIGITAL SYSTEMS
              <span className="text-white/25">/</span>
              CONNECT • BUILD • BEYOND
            </div>
            <h1 className="max-w-3xl text-[2.55rem] font-black leading-[1.42] tracking-tight text-white sm:text-5xl sm:leading-[1.35] lg:text-[4.15rem]">
              ایده‌ات را به یک
              <span className="block lime-metallic-text">تجربه دیجیتال</span>
              <span className="block">واقعی تبدیل کن.</span>
            </h1>
            <p className="mt-7 max-w-xl text-sm leading-8 text-[#A7B1C2] sm:text-base sm:leading-9">
              از طراحی وب‌سایت و ساخت پلتفرم اختصاصی تا ربات‌های هوشمند و اتوماسیون؛
              ACCESS برای ایده‌ها، ابزار می‌سازد و برای کسب‌وکارها، سیستم.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-3">
              <Link to="/request" className="group inline-flex min-h-12 items-center gap-3 rounded-xl bg-[#C6F432] px-6 text-sm font-bold text-[#080B10] shadow-[0_12px_40px_-16px_rgba(198,244,50,.6)] transition-all hover:-translate-y-0.5 hover:bg-[#D5FA5B]">
                شروع یک پروژه
                <ArrowUpLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1 group-hover:-translate-y-1" />
              </Link>
              <Link to="/services" className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-white/15 bg-white/[0.035] px-5 text-sm font-semibold text-[#E4EAF2] transition-colors hover:border-[#C6F432]/35 hover:text-[#C6F432]">
                کشف خدمات
                <ArrowLeft className="h-4 w-4" />
              </Link>
            </div>
            <div className="mt-12 flex flex-wrap items-center gap-x-7 gap-y-3 border-t border-white/[0.09] pt-6 text-[10px] tracking-[0.12em] text-[#778397]">
              <span className="inline-flex items-center gap-2"><Zap className="h-3.5 w-3.5 text-[#C6F432]" /> طراحی هدفمند</span>
              <span className="inline-flex items-center gap-2"><Layers3 className="h-3.5 w-3.5 text-[#C6F432]" /> معماری مقیاس‌پذیر</span>
              <span className="inline-flex items-center gap-2"><Braces className="h-3.5 w-3.5 text-[#C6F432]" /> توسعه اختصاصی</span>
            </div>
          </motion.div>

          <motion.div
            initial={reduced ? false : { opacity: 0, scale: .94, x: -18 }}
            animate={{ opacity: 1, scale: 1, x: 0 }}
            transition={{ duration: .85, delay: .12, ease: [0.16, 1, 0.3, 1] }}
            className="relative mx-auto w-full max-w-[590px] lg:mr-auto"
          >
            <div className="absolute inset-8 rounded-full border border-[#C6F432]/10 [animation:spin_36s_linear_infinite]" />
            <div className="absolute inset-14 rounded-full border border-dashed border-white/[0.11] [animation:spin_52s_linear_infinite_reverse]" />
            <div className="absolute left-1/2 top-1/2 h-[22rem] w-[22rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#C6F432]/[0.08] blur-[90px]" />
            <div className="relative rounded-[2rem] border border-white/[0.13] bg-[#0A101A]/85 p-3 shadow-[0_40px_120px_rgba(0,0,0,.65)] backdrop-blur-xl sm:p-4">
              <div className="flex items-center justify-between border-b border-white/[0.08] px-3 pb-4 pt-2">
                <div className="flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-[#C6F432]" /><span className="font-mono text-[9px] tracking-[0.22em] text-[#C6F432]">ACCESS / CONTROL DECK</span></div>
                <span className="font-mono text-[9px] text-[#657184]">SYSTEM 01</span>
              </div>
              <div className="relative flex min-h-[310px] items-center justify-center overflow-hidden rounded-[1.4rem] bg-[radial-gradient(circle_at_50%_46%,rgba(198,244,50,.12),transparent_35%),linear-gradient(145deg,#111B29,#080D15_65%)] sm:min-h-[370px]">
                <div className="absolute inset-0 access-grid-bg opacity-40" />
                <div className="absolute left-1/2 top-1/2 h-56 w-56 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#C6F432]/20 shadow-[0_0_65px_-25px_rgba(198,244,50,.5)]" />
                <div className="absolute left-1/2 top-1/2 h-40 w-40 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/15" />
                <div className="absolute left-1/2 top-1/2 h-28 w-28 -translate-x-1/2 -translate-y-1/2 rounded-[2rem] border border-[#C6F432]/45 bg-[#C6F432]/[0.08] shadow-[inset_0_0_35px_rgba(198,244,50,.08),0_0_55px_-20px_rgba(198,244,50,.65)] [transform:translate(-50%,-50%)_rotate(45deg)]">
                  <div className="flex h-full w-full items-center justify-center [transform:rotate(-45deg)]"><span className="font-display-latin text-5xl font-black tracking-[-.12em] text-white">A<span className="text-[#C6F432]">.</span></span></div>
                </div>
                <div className="absolute left-[13%] top-[22%] rounded-xl border border-white/10 bg-[#0A111C]/90 px-3 py-2 shadow-xl">
                  <span className="flex items-center gap-2 text-[10px] text-[#D9E1EC]"><Code2 className="h-3.5 w-3.5 text-[#C6F432]" /> WEB PLATFORM</span>
                </div>
                <div className="absolute bottom-[20%] left-[12%] rounded-xl border border-white/10 bg-[#0A111C]/90 px-3 py-2 shadow-xl">
                  <span className="flex items-center gap-2 text-[10px] text-[#D9E1EC]"><Bot className="h-3.5 w-3.5 text-[#C6F432]" /> SMART TOOLS</span>
                </div>
                <div className="absolute right-[9%] top-[28%] rounded-xl border border-white/10 bg-[#0A111C]/90 px-3 py-2 shadow-xl">
                  <span className="flex items-center gap-2 text-[10px] text-[#D9E1EC]"><Workflow className="h-3.5 w-3.5 text-[#C6F432]" /> AUTOMATION</span>
                </div>
                <div className="absolute bottom-4 right-4 font-mono text-[8px] tracking-[.2em] text-[#607087]">CORE / ONLINE</div>
                <Orbit className="absolute right-[18%] bottom-[15%] h-6 w-6 text-[#C6F432]/75" />
              </div>
              <div className="grid grid-cols-3 gap-2 pt-3">
                {['DESIGN', 'ENGINEER', 'DEPLOY'].map((label, index) => <div key={label} className="rounded-xl border border-white/[0.08] bg-white/[0.025] px-2 py-3 text-center"><span className="font-mono text-[9px] tracking-[0.16em] text-[#A6B2C2]">{'0' + (index + 1)} / {label}</span></div>)}
              </div>
            </div>
            <div className="absolute -bottom-5 -left-2 rounded-2xl border border-[#C6F432]/20 bg-[#0A111B]/95 px-4 py-3 shadow-2xl backdrop-blur-xl sm:-left-7">
              <div className="flex items-center gap-2 text-[10px] text-[#D9E1EC]"><Sparkles className="h-3.5 w-3.5 text-[#C6F432]" /> BUILT AROUND YOUR IDEA</div>
              <p className="mt-1 font-mono text-[9px] text-[#718096]">ONE SYSTEM. MANY POSSIBILITIES.</p>
            </div>
          </motion.div>
        </div>
        <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[#C6F432]/35 to-transparent" />
      </section>

      <section className="border-b border-white/[0.07] bg-[#080C13] py-14 sm:py-16">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div><p className="font-mono text-[10px] tracking-[.25em] text-[#C6F432]">WHAT WE DO</p><h2 className="mt-3 text-2xl font-black text-white sm:text-3xl">فناوری، وقتی درست ساخته شود.</h2></div>
            <Link to="/services" className="inline-flex items-center gap-2 text-xs font-semibold text-[#AAB5C4] hover:text-[#C6F432]">بررسی همه خدمات <ArrowUpLeft className="h-4 w-4" /></Link>
          </div>
          <div className="grid gap-3 md:grid-cols-3">
            {capabilities.map((item, index) => { const Icon = item.icon; return <Link key={item.title} to="/services" className="group rounded-2xl border border-white/[0.09] bg-white/[0.025] p-5 transition-all hover:-translate-y-1 hover:border-[#C6F432]/35 hover:bg-[#C6F432]/[0.035] sm:p-6"><div className="mb-7 flex items-center justify-between"><span className="font-mono text-xs text-[#647187]">0{index + 1}</span><span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#C6F432]/20 bg-[#C6F432]/[0.06] text-[#C6F432]"><Icon className="h-5 w-5" /></span></div><h3 className="text-base font-bold text-white">{item.title}</h3><p className="mt-2 text-xs leading-7 text-[#929EAF]">{item.text}</p></Link>; })}
          </div>
        </div>
      </section>

      <section className="border-b border-white/[0.07] bg-[#080C13] py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <div className="mb-9 max-w-2xl"><p className="font-mono text-[10px] tracking-[.25em] text-[#C6F432]">HOW WE BUILD</p><h2 className="mt-3 text-2xl font-black text-white sm:text-3xl">از ایده تا اجرای واقعی، مرحله‌به‌مرحله.</h2><p className="mt-3 text-sm leading-7 text-[#929EAF]">هر پروژه با شناخت مسئله شروع می‌شود و با تحویل روشن و قابل پیگیری ادامه پیدا می‌کند.</p></div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { n: '01', title: 'شناخت نیاز', text: 'هدف، مخاطب و مسئله اصلی پروژه را دقیق می‌کنیم.' },
              { n: '02', title: 'طراحی معماری', text: 'ساختار فنی و مسیر تجربه کاربر را مشخص می‌کنیم.' },
              { n: '03', title: 'توسعه و آزمون', text: 'راهکار را می‌سازیم و رفتار آن را بررسی می‌کنیم.' },
              { n: '04', title: 'استقرار و پشتیبانی', text: 'نسخه نهایی را منتشر می‌کنیم و مسیر بهبود را ادامه می‌دهیم.' },
            ].map((step) => <div key={step.n} className="relative rounded-2xl border border-white/[0.09] bg-[#0B111B] p-5 sm:p-6"><span className="font-mono text-xs tracking-[.18em] text-[#C6F432]">{step.n} / PROCESS</span><h3 className="mt-7 text-base font-bold text-white">{step.title}</h3><p className="mt-2 text-xs leading-7 text-[#929EAF]">{step.text}</p></div>)}
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden border-b border-white/[0.07] bg-[#05070B] py-20 sm:py-24">
        <div aria-hidden="true" className="pointer-events-none absolute -left-24 top-0 h-96 w-96 rounded-full bg-[#C6F432]/[0.07] blur-[120px]" />
        <div className="relative mx-auto grid max-w-7xl gap-10 px-5 sm:px-8 lg:grid-cols-[.9fr_1.1fr] lg:items-center lg:px-10">
          <div><p className="font-mono text-[10px] tracking-[.25em] text-[#C6F432]">THE ACCESS UNIVERSE</p><h2 className="mt-4 text-3xl font-black leading-[1.45] text-white sm:text-4xl">یک تجربه متفاوت؛<span className="block lime-metallic-text">فراتر از یک وب‌سایت.</span></h2><p className="mt-5 max-w-lg text-sm leading-8 text-[#9BA7B8]">دنیای تعاملی ACCESS را جداگانه کشف کن؛ یک فضای سه‌بعدی برای لمس‌کردن مسیرهایی که می‌سازیم.</p><Link to="/universe" className="mt-7 inline-flex min-h-12 items-center gap-3 rounded-xl border border-[#C6F432]/35 bg-[#C6F432]/[0.07] px-5 text-sm font-bold text-[#D8F68A] transition-colors hover:bg-[#C6F432] hover:text-[#080B10]">ورود به دنیای ACCESS <ArrowUpLeft className="h-4 w-4" /></Link></div>
          <Link to="/universe" className="group relative block min-h-[270px] overflow-hidden rounded-[1.8rem] border border-white/10 bg-[radial-gradient(ellipse_at_50%_70%,rgba(198,244,50,.16),transparent_38%),linear-gradient(135deg,#111A27,#05070B)] p-6 sm:min-h-[340px] sm:p-9">
            <div className="absolute inset-0 access-grid-bg opacity-35" /><div className="absolute left-1/2 top-1/2 h-52 w-52 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#C6F432]/25 transition-transform duration-700 group-hover:scale-110" /><div className="absolute left-1/2 top-1/2 h-36 w-36 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/20" /><div className="absolute left-1/2 top-1/2 flex h-24 w-24 -translate-x-1/2 -translate-y-1/2 rotate-45 items-center justify-center rounded-[1.6rem] border border-[#C6F432]/50 bg-[#C6F432]/[0.08] shadow-[0_0_70px_-20px_rgba(198,244,50,.65)]"><span className="-rotate-45 font-display-latin text-4xl font-black text-white">A<span className="text-[#C6F432]">.</span></span></div>
            <span className="absolute right-6 top-6 font-mono text-[9px] tracking-[.2em] text-[#C6F432]">INTERACTIVE / 3D WORLD</span><span className="absolute bottom-6 left-6 font-mono text-[9px] tracking-[.18em] text-[#A4B0C0]">MOVE • EXPLORE • DISCOVER</span>
          </Link>
        </div>
      </section>

      <ProjectShowcaseSection />
      <FinalExperienceSection />
    </div>
  );
}

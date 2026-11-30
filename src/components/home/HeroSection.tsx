import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'motion/react';
import { ArrowDownLeft, ArrowUpLeft, Bot, Globe2, Workflow } from 'lucide-react';
import { ActionLink } from '../ui/Button';

const PORTALS = [
  { id: 'web', label: 'وب‌سایت و پلتفرم', short: 'WEB', icon: Globe2, text: 'تجربه‌های دیجیتال سریع، زیبا و کاربردی.', route: '/services/enterprise-web-platforms' },
  { id: 'bots', label: 'ربات و ابزار هوشمند', short: 'BOTS', icon: Bot, text: 'ربات‌هایی که کارهای تکراری را ساده می‌کنند.', route: '/services/ai-data-automation' },
  { id: 'auto', label: 'اتوماسیون کسب‌وکار', short: 'FLOW', icon: Workflow, text: 'اتصال ابزارها و ساخت جریان‌های هوشمند.', route: '/services/ai-data-automation' },
];

export function HeroSection() {
  const reduced = useReducedMotion();
  const [activeId, setActiveId] = useState('web');
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const smoothX = useSpring(pointerX, { stiffness: 85, damping: 20 });
  const smoothY = useSpring(pointerY, { stiffness: 85, damping: 20 });
  const rotateY = useTransform(smoothX, [-0.5, 0.5], [-12, 12]);
  const rotateX = useTransform(smoothY, [-0.5, 0.5], [9, -9]);
  const active = PORTALS.find((item) => item.id === activeId) ?? PORTALS[0];

  function handlePointer(event: React.PointerEvent<HTMLDivElement>) {
    if (reduced || event.pointerType !== 'mouse') return;
    const rect = event.currentTarget.getBoundingClientRect();
    pointerX.set((event.clientX - rect.left) / rect.width - 0.5);
    pointerY.set((event.clientY - rect.top) / rect.height - 0.5);
  }

  function resetPointer() {
    pointerX.set(0);
    pointerY.set(0);
  }

  return (
    <section id="hero" className="relative isolate min-h-[calc(100svh-64px)] overflow-hidden bg-[#05070B]">
      <div aria-hidden="true" className="absolute inset-0 access-grid-bg opacity-25 [mask-image:radial-gradient(ellipse_at_center,black,transparent_78%)]" />
      <div aria-hidden="true" className="absolute left-1/2 top-[18%] h-[520px] w-[520px] -translate-x-1/2 rounded-full bg-[#C6F432]/[0.07] blur-[140px]" />
      <div className="relative mx-auto grid min-h-[calc(100svh-64px)] max-w-7xl items-center gap-8 px-5 py-10 sm:px-8 lg:grid-cols-[0.92fr_1.08fr] lg:gap-4 lg:px-10">
        <div className="relative z-10 order-2 space-y-7 text-center lg:order-1 lg:text-right">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.035] px-3.5 py-2 text-[11px] text-[#AAB3C1]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#C6F432] shadow-[0_0_12px_#C6F432]" />
            یک دنیای تازه برای ایده‌های دیجیتال
          </div>
          <motion.h1
            initial={reduced ? false : { opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="mx-auto max-w-2xl text-[clamp(2.5rem,5.5vw,5.2rem)] font-black leading-[1.3] tracking-tight text-[#F5F7FA] lg:mx-0"
          >
            ایده‌ات را وارد کن.
            <span className="block text-[#C6F432]">بذار واقعی بشه.</span>
          </motion.h1>
          <p className="mx-auto max-w-lg text-sm leading-8 text-[#A0AABA] sm:text-base lg:mx-0">
            از وب‌سایت و ربات تا ابزارهای هوشمند؛ ACCESS ایده‌ها را به محصولاتی ساده، کاربردی و خوش‌ساخت تبدیل می‌کند.
          </p>
          <div className="mx-auto flex max-w-lg items-center justify-center gap-3 rounded-2xl border border-white/[0.08] bg-white/[0.025] px-4 py-3 text-center lg:mx-0 lg:justify-start lg:text-right">
            <span className="h-8 w-1 shrink-0 rounded-full bg-[#C6F432]" />
            <div className="min-w-0">
              <p className="text-xs font-bold text-white">{active.label}</p>
              <p className="mt-1 text-[11px] leading-5 text-[#8F9BAC]">{active.text}</p>
            </div>
            <Link to={active.route} className="mr-auto inline-flex shrink-0 items-center gap-1 text-[10px] font-semibold text-[#C6F432]">
              جزئیات <ArrowUpLeft className="h-3 w-3" />
            </Link>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 lg:justify-start">
            <ActionLink to="/request" variant="primary" size="lg">
              شروع یک پروژه <ArrowUpLeft className="h-4 w-4" aria-hidden="true" />
            </ActionLink>
            <ActionLink to="/portfolio" variant="metallic" size="lg">
              دیدن نمونه‌کارها
            </ActionLink>
          </div>
          <div className="flex items-center justify-center gap-2 pt-2 text-xs text-[#707B8D] lg:justify-start">
            <span className="font-display-latin tracking-[0.2em] text-[#C6F432]">ACCESS</span>
            <span className="h-px w-8 bg-white/15" />
            <span>CONNECT · BUILD · BEYOND</span>
          </div>
        </div>

        <div
          onPointerMove={handlePointer}
          onPointerLeave={resetPointer}
          className="order-1 flex min-h-[330px] items-center justify-center sm:min-h-[440px] lg:order-2 lg:min-h-[620px]"
        >
          <motion.div
            style={reduced ? undefined : { rotateX, rotateY, transformStyle: 'preserve-3d' }}
            className="relative aspect-square w-full max-w-[620px]"
          >
            <div className="absolute inset-[8%] rounded-full border border-white/[0.08]" />
            <motion.div
              aria-hidden="true"
              animate={reduced ? undefined : { rotate: 360 }}
              transition={{ duration: 42, repeat: Infinity, ease: 'linear' }}
              className="absolute inset-[15%] rounded-full border border-dashed border-[#C6F432]/25"
            />
            <motion.div
              aria-hidden="true"
              animate={reduced ? undefined : { rotate: -360 }}
              transition={{ duration: 30, repeat: Infinity, ease: 'linear' }}
              className="absolute inset-[25%] rounded-full border border-white/10"
            />
            <div className="absolute inset-[29%] rounded-[2.8rem] border border-[#C6F432]/25 bg-[radial-gradient(circle_at_35%_25%,rgba(255,255,255,.17),transparent_35%),linear-gradient(145deg,rgba(24,32,43,.96),rgba(4,7,12,.98))] shadow-[0_0_100px_rgba(198,244,50,.12),inset_0_1px_0_rgba(255,255,255,.16)] [transform:rotateX(58deg)_rotateZ(-35deg)] sm:rounded-[3.5rem]" />
            <motion.div
              animate={reduced ? undefined : { y: [0, -12, 0] }}
              transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
              className="absolute inset-[34%] flex flex-col items-center justify-center rounded-[2rem] border border-white/15 bg-[#090E16]/90 shadow-[0_20px_80px_rgba(0,0,0,.55)] backdrop-blur-xl sm:rounded-[2.7rem]"
            >
              <span className="font-display-latin text-5xl font-black tracking-[-0.12em] text-white sm:text-7xl">A<span className="text-[#C6F432]">/</span></span>
              <span className="mt-2 font-mono text-[8px] tracking-[0.32em] text-[#8793A4] sm:text-[9px]">ACCESS CORE</span>
            </motion.div>

            {PORTALS.map((portal, index) => {
              const Icon = portal.icon;
              const positions = [
                'left-1/2 top-[5%] -translate-x-1/2',
                'bottom-[13%] left-[5%]',
                'bottom-[13%] right-[5%]',
              ];
              const selected = activeId === portal.id;
              return (
                <motion.button
                  key={portal.id}
                  type="button"
                  onClick={() => setActiveId(portal.id)}
                  whileHover={reduced ? undefined : { scale: 1.07, y: -4 }}
                  whileTap={{ scale: 0.96 }}
                  className={`absolute z-20 flex min-h-12 items-center gap-2.5 rounded-2xl border px-3 py-2.5 text-right shadow-xl backdrop-blur-xl transition-colors sm:px-4 sm:py-3 ${positions[index]} ${selected ? 'border-[#C6F432]/60 bg-[#111A20]/95 text-white shadow-[0_0_35px_rgba(198,244,50,.12)]' : 'border-white/10 bg-[#0A0F18]/90 text-[#9BA6B6] hover:border-white/25'}`}
                  aria-pressed={selected}
                >
                  <span className={`flex h-8 w-8 items-center justify-center rounded-xl ${selected ? 'bg-[#C6F432] text-[#05070B]' : 'bg-white/[0.06] text-[#C6F432]'}`}>
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span>
                    <span className="block font-mono text-[8px] tracking-[0.18em] text-[#7F8A9B]">{portal.short}</span>
                    <span className="block text-[10px] font-bold sm:text-xs">{portal.label}</span>
                  </span>
                </motion.button>
              );
            })}
          </motion.div>
        </div>

        <a href="#quick-services" className="absolute bottom-5 left-1/2 hidden -translate-x-1/2 items-center gap-2 text-[10px] text-[#778294] transition-colors hover:text-[#C6F432] sm:inline-flex">
          <ArrowDownLeft className="h-3.5 w-3.5" /> پایین‌تر برو و بیشتر کشف کن
        </a>
      </div>
    </section>
  );
}

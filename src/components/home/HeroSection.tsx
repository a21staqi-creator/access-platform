import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'motion/react';
import { ArrowDown, ArrowUpLeft, Cpu, Layers, Lock } from 'lucide-react';
import { HOME_PROOF_METRICS } from '../../data/catalog';
import { ActionLink } from '../ui/Button';

export function HeroSection() {
  const prefersReduced = useReducedMotion();
  const [desktop, setDesktop] = useState(false);
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const sx = useSpring(px, { stiffness: 90, damping: 22, mass: 0.7 });
  const sy = useSpring(py, { stiffness: 90, damping: 22, mass: 0.7 });
  const rotateY = useTransform(sx, [-0.5, 0.5], [-9, 9]);
  const rotateX = useTransform(sy, [-0.5, 0.5], [8, -8]);
  const driftX = useTransform(sx, [-0.5, 0.5], [-18, 18]);
  const driftY = useTransform(sy, [-0.5, 0.5], [-18, 18]);

  useEffect(() => {
    if (prefersReduced || typeof window === 'undefined') return;
    const media = window.matchMedia('(pointer: fine) and (min-width: 1024px)');
    const update = () => setDesktop(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, [prefersReduced]);

  function movePointer(event: React.PointerEvent<HTMLElement>) {
    if (!desktop) return;
    const rect = event.currentTarget.getBoundingClientRect();
    px.set((event.clientX - rect.left) / rect.width - 0.5);
    py.set((event.clientY - rect.top) / rect.height - 0.5);
  }

  function resetPointer() {
    px.set(0);
    py.set(0);
  }

  return (
    <section
      onPointerMove={movePointer}
      onPointerLeave={resetPointer}
      className="relative isolate min-h-[min(900px,calc(100svh-72px))] overflow-hidden border-b silver-hairline bg-[#05070B]"
    >
      <div aria-hidden="true" className="absolute inset-0 access-grid-bg opacity-40 [mask-image:radial-gradient(ellipse_at_center,black,transparent_78%)]" />
      <div aria-hidden="true" className="absolute -top-56 left-1/2 h-[680px] w-[680px] -translate-x-1/2 rounded-full bg-[#C6F432]/[0.075] blur-[150px]" />
      <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-48 bg-gradient-to-t from-[#05070B] to-transparent" />

      <div className="relative mx-auto flex min-h-[inherit] max-w-[1600px] flex-col px-4 pb-8 pt-12 sm:px-7 lg:px-12 lg:pt-14">
        <div className="flex items-center justify-between gap-4 text-[10px] tracking-[0.22em] text-[#7F899A]">
          <div className="flex items-center gap-3">
            <span className="font-display-latin font-bold text-[#C6F432]">ACCESS</span>
            <span className="h-px w-8 bg-white/20" />
            <span className="font-display-latin">DIGITAL SYSTEMS STUDIO</span>
          </div>
          <span className="hidden sm:block font-mono">EST. / INDEPENDENT DIGITAL THINKING</span>
          <span className="font-mono text-[#C6F432]">01 — 08</span>
        </div>

        <div className="grid flex-1 items-center gap-2 lg:grid-cols-[0.9fr_1.1fr]">
          <div className="relative z-10 order-2 space-y-7 pb-5 lg:order-1 lg:pb-0">
            <motion.div
              initial={prefersReduced ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
              className="inline-flex items-center gap-2 rounded-full border border-[#C6F432]/20 bg-[#C6F432]/[0.045] px-3 py-2 text-[10px] tracking-[0.16em] text-[#C6F432]"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-[#C6F432] shadow-[0_0_12px_#C6F432]" />
              BEYOND THE ORDINARY WEB
            </motion.div>

            <motion.h1
              initial={prefersReduced ? false : { opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.85, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
              className="max-w-3xl text-[clamp(2.6rem,6.1vw,6.1rem)] font-black leading-[1.22] tracking-tight text-[#F4F6F8]"
            >
              ما فقط وب‌سایت نمی‌سازیم.
              <span className="mt-2 block metallic-text">تجربه خلق می‌کنیم.</span>
            </motion.h1>

            <motion.p
              initial={prefersReduced ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.18 }}
              className="max-w-xl text-sm leading-8 text-[#9CA6B8] sm:text-base"
            >
              از اولین جرقه‌ی ایده تا محصول دیجیتال نهایی؛ طراحی، مهندسی و فناوری را به یک تجربه‌ی یکپارچه تبدیل می‌کنیم.
            </motion.p>

            <motion.div
              initial={prefersReduced ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.28 }}
              className="flex flex-wrap items-center gap-3"
            >
              <ActionLink to="/request" variant="primary" size="lg">
                <span>ایده‌ات را وارد کن</span>
                <ArrowUpLeft className="h-4 w-4" aria-hidden="true" />
              </ActionLink>
              <ActionLink to="/portfolio" variant="metallic" size="lg">
                <span>دیدن جهان ساخته‌شده</span>
              </ActionLink>
              <Link to="/dashboard" className="inline-flex min-h-11 items-center gap-1 px-3 text-sm text-[#9CA6B8] transition-colors hover:text-[#C6F432]">
                ورود به پورتال <ArrowUpLeft className="h-4 w-4" />
              </Link>
            </motion.div>

            <div className="flex flex-wrap gap-x-5 gap-y-3 border-t border-white/10 pt-5 text-[10px] tracking-wide text-[#778294]">
              <span className="inline-flex items-center gap-2"><Cpu className="h-3.5 w-3.5 text-[#C6F432]" /> EDGE ENGINEERING</span>
              <span className="inline-flex items-center gap-2"><Layers className="h-3.5 w-3.5 text-[#C6F432]" /> DIGITAL PRODUCTS</span>
              <span className="inline-flex items-center gap-2"><Lock className="h-3.5 w-3.5 text-[#C6F432]" /> BUILT WITH INTENT</span>
            </div>
          </div>

          <div className="order-1 relative flex min-h-[330px] items-center justify-center sm:min-h-[470px] lg:order-2 lg:min-h-[650px]">
            <motion.div
              style={desktop ? { rotateX, rotateY, transformStyle: 'preserve-3d' } : undefined}
              className="relative aspect-square w-full max-w-[700px]"
            >
              <motion.div
                aria-hidden="true"
                animate={prefersReduced ? undefined : { rotate: 360 }}
                transition={{ duration: 48, repeat: Infinity, ease: 'linear' }}
                className="absolute inset-[8%] rounded-full border border-dashed border-white/15"
              />
              <motion.div
                aria-hidden="true"
                animate={prefersReduced ? undefined : { rotate: -360 }}
                transition={{ duration: 68, repeat: Infinity, ease: 'linear' }}
                className="absolute inset-[17%] rounded-full border border-[#C6F432]/20"
              >
                <span className="absolute left-[13%] top-[12%] h-2.5 w-2.5 rounded-full bg-[#C6F432] shadow-[0_0_24px_8px_rgba(198,244,50,.28)]" />
                <span className="absolute bottom-[9%] right-[17%] h-1.5 w-1.5 rounded-full bg-white/70" />
              </motion.div>

              <motion.div
                style={desktop ? { x: driftX, y: driftY } : undefined}
                className="absolute inset-[23%] flex items-center justify-center"
              >
                <div className="absolute inset-0 rounded-[34%] border border-white/20 bg-[radial-gradient(circle_at_34%_24%,rgba(255,255,255,.17),transparent_34%),radial-gradient(circle_at_55%_58%,rgba(198,244,50,.16),transparent_55%),linear-gradient(145deg,rgba(30,39,51,.72),rgba(4,7,12,.94))] shadow-[inset_0_1px_0_rgba(255,255,255,.2),0_0_100px_rgba(198,244,50,.08)] [transform:rotateX(58deg)_rotateZ(-35deg)]" />
                <motion.div
                  animate={prefersReduced ? undefined : { y: [0, -13, 0], rotate: [0, 3, 0] }}
                  transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
                  className="relative z-10 flex h-32 w-32 items-center justify-center rounded-[2rem] border border-[#C6F432]/35 bg-[#080D13]/80 shadow-[0_0_70px_rgba(198,244,50,.13)] backdrop-blur-xl sm:h-44 sm:w-44 sm:rounded-[2.6rem]"
                >
                  <span className="font-display-latin text-5xl font-black tracking-[-0.1em] text-white sm:text-7xl">A<span className="text-[#C6F432]">/</span></span>
                  <span className="absolute -bottom-7 font-mono text-[9px] tracking-[0.32em] text-[#C6F432]">ACCESS CORE</span>
                </motion.div>
              </motion.div>

              <div className="absolute left-[3%] top-[27%] rounded-xl border border-white/10 bg-[#080C13]/75 px-3 py-2 backdrop-blur-xl sm:left-0">
                <span className="block font-mono text-[9px] tracking-[0.16em] text-[#788396]">INPUT</span>
                <span className="text-xs font-semibold text-[#E8EDF4]">IDEA / 001</span>
              </div>
              <div className="absolute bottom-[22%] right-[1%] rounded-xl border border-[#C6F432]/20 bg-[#080C13]/80 px-3 py-2 backdrop-blur-xl sm:right-0">
                <span className="block font-mono text-[9px] tracking-[0.16em] text-[#788396]">OUTPUT</span>
                <span className="text-xs font-semibold text-[#C6F432]">REAL PRODUCT</span>
              </div>
              <div className="absolute right-[10%] top-[13%] font-mono text-[9px] tracking-[0.2em] text-white/35">X / 35.7219</div>
              <div className="absolute bottom-[11%] left-[12%] font-mono text-[9px] tracking-[0.2em] text-white/35">Y / 51.3347</div>
              <svg aria-hidden="true" viewBox="0 0 600 600" className="pointer-events-none absolute inset-0 h-full w-full">
                <defs>
                  <linearGradient id="accessPortalLine" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0" stopColor="#C6F432" stopOpacity=".75" />
                    <stop offset="1" stopColor="#C4CCD8" stopOpacity=".04" />
                  </linearGradient>
                </defs>
                <motion.path
                  d="M75 340 C150 80 420 55 525 250 C600 390 390 520 230 470"
                  fill="none" stroke="url(#accessPortalLine)" strokeWidth="1.2"
                  initial={prefersReduced ? false : { pathLength: 0, opacity: 0 }}
                  animate={{ pathLength: 1, opacity: .8 }}
                  transition={{ duration: 2, delay: .3, ease: 'easeInOut' }}
                />
                <motion.path
                  d="M95 185 C260 20 500 145 485 345 C470 495 230 565 115 405"
                  fill="none" stroke="rgba(241,245,249,.18)" strokeWidth="1" strokeDasharray="3 8"
                  animate={prefersReduced ? undefined : { pathOffset: [0, 1] }}
                  transition={{ duration: 18, repeat: Infinity, ease: 'linear' }}
                />
              </svg>
            </motion.div>
          </div>
        </div>

        <div className="mt-2 flex flex-col gap-6 border-t border-white/10 pt-5 sm:flex-row sm:items-end sm:justify-between">
          <button
            type="button"
            onClick={() => document.getElementById('universe')?.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth', block: 'start' })}
            className="group inline-flex items-center gap-3 text-right text-xs text-[#9CA6B8] transition-colors hover:text-white"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-full border border-[#C6F432]/35 text-[#C6F432] transition-all group-hover:bg-[#C6F432] group-hover:text-[#05070B]">
              <ArrowDown className="h-4 w-4" />
            </span>
            <span><span className="block font-mono text-[9px] tracking-[0.2em] text-[#C6F432]">SCROLL TO DISCOVER</span>جهان ACCESS را کشف کن</span>
          </button>

          <div className="grid grid-cols-2 gap-x-7 gap-y-3 sm:grid-cols-4">
            {HOME_PROOF_METRICS.map((metric) => (
              <div key={metric.label} className="min-w-0">
                <p className="text-xl font-bold tabular-nums text-[#F1F5F9]">{metric.value}</p>
                <p className="mt-1 text-[10px] font-semibold text-[#C4CCD8]">{metric.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

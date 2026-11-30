import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'motion/react';
import { ArrowUpLeft, ArrowDown, Layers, Cpu, Lock } from 'lucide-react';
import { HERO_MEDIA, HOME_PROOF_METRICS } from '../../data/catalog';
import { ActionLink } from '../ui/Button';
import { MagneticWrapper } from '../motion/MotionPrimitives';

export function HeroSection() {
  const prefersReduced = useReducedMotion();
  const [isDesktopPointer, setIsDesktopPointer] = useState(false);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const smoothX = useSpring(mouseX, { stiffness: 120, damping: 24 });
  const smoothY = useSpring(mouseY, { stiffness: 120, damping: 24 });

  const rotateX = useTransform(smoothY, [-0.5, 0.5], [6, -6]);
  const rotateY = useTransform(smoothX, [-0.5, 0.5], [-6, 6]);
  const innerTranslateX = useTransform(smoothX, [-0.5, 0.5], [-14, 14]);
  const innerTranslateY = useTransform(smoothY, [-0.5, 0.5], [-14, 14]);

  useEffect(() => {
    if (prefersReduced || typeof window === 'undefined') return;
    const mq = window.matchMedia('(pointer: fine) and (min-width: 1024px)');
    const sync = () => setIsDesktopPointer(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, [prefersReduced]);

  function handleVisualPointerMove(event: React.PointerEvent<HTMLDivElement>) {
    if (!isDesktopPointer) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const nx = (event.clientX - rect.left) / rect.width - 0.5;
    const ny = (event.clientY - rect.top) / rect.height - 0.5;
    mouseX.set(nx);
    mouseY.set(ny);
  }

  function handleVisualPointerLeave() {
    mouseX.set(0);
    mouseY.set(0);
  }

  return (
    <section className="relative overflow-hidden border-b silver-hairline">
      {/* Subtle architectural grid & controlled radial accent behind hero */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 access-grid-bg opacity-55"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 left-1/4 h-[420px] w-[540px] rounded-full bg-[#C6F432]/[0.06] blur-[120px]"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-10 pb-16 lg:pt-16 lg:pb-24">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-stretch">
          {/* Editorial Typographic Column */}
          <div className="lg:col-span-6 flex flex-col justify-between gap-8 py-2">
            <div className="space-y-6">
              <motion.div
                initial={prefersReduced ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                className="flex flex-wrap items-center gap-2.5 text-xs font-medium text-[#8892A4]"
              >
                <span className="font-display-latin tracking-[0.2em] text-[#C6F432]">
                  ACCESS
                </span>
                <span aria-hidden="true">/</span>
                <span className="font-display-latin tracking-[0.16em] text-[#C4CCD8]">
                  CONNECT • BUILD • BEYOND
                </span>
              </motion.div>

              <motion.h1
                initial={prefersReduced ? false : { opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
                className="text-[clamp(2.25rem,4.4vw,3.95rem)] font-extrabold leading-[1.16] tracking-tight text-[#F1F5F9]"
              >
                از ایده‌های پیچیده تا{' '}
                <span className="metallic-text">محصولات دیجیتال</span>{' '}
                قابل اتکا و مقیاس‌پذیر
              </motion.h1>

              <motion.p
                initial={prefersReduced ? false : { opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
                className="text-base sm:text-lg leading-[1.9] text-[#9CA6B8] max-w-xl"
              >
                در ACCESS ایده را به تجربه‌ای واقعی تبدیل می‌کنیم؛ از وب‌اپلیکیشن و پنل مدیریتی تا ربات تلگرامی، اتوماسیون و زیرساخت ابری. با تمرکز بر طراحی دقیق، توسعه قابل نگهداری و تجربه روان در موبایل و دسکتاپ.
              </motion.p>
            </div>

            <motion.div
              initial={prefersReduced ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.24, ease: [0.16, 1, 0.3, 1] }}
              className="space-y-6"
            >
              <div className="flex flex-wrap items-center gap-4">
                <MagneticWrapper>
                  <ActionLink to="/request" variant="primary" size="lg">
                    <span>شروع مهندسی پروژه</span>
                    <ArrowUpLeft className="h-4 w-4" aria-hidden="true" />
                  </ActionLink>
                </MagneticWrapper>

                <ActionLink to="/services" variant="metallic" size="lg">
                  <span>کاوش در خدمات</span>
                </ActionLink>

                <Link
                  to="/dashboard"
                  className="inline-flex min-h-[44px] items-center gap-1.5 px-3 text-sm font-medium text-[#9CA6B8] hover:text-[#C6F432] transition-colors whitespace-nowrap"
                >
                  <span>ورود به پورتال</span>
                  <ArrowUpLeft className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>

              <div className="flex flex-wrap items-center gap-4 text-xs text-[#8892A4] pt-2 border-t silver-hairline">
                <span className="inline-flex items-center gap-1.5">
                  <Cpu className="h-3.5 w-3.5 text-[#C6F432]" aria-hidden="true" />
                  <span>پردازش توزیع‌شده Cloudflare Workers</span>
                </span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1.5">
                  <Layers className="h-3.5 w-3.5 text-[#C4CCD8]" aria-hidden="true" />
                  <span>پایگاه‌داده D1 و مخزن R2</span>
                </span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1.5">
                  <Lock className="h-3.5 w-3.5 text-[#C4CCD8]" aria-hidden="true" />
                  <span>معماری RTL بومی</span>
                </span>
              </div>
            </motion.div>
          </div>

          {/* Interactive 3D-Inspired Metallic & Smoked Glass Spatial Visual */}
          <div className="lg:col-span-6 perspective-stage">
            <motion.div
              onPointerMove={handleVisualPointerMove}
              onPointerLeave={handleVisualPointerLeave}
              initial={prefersReduced ? false : { opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.7, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
              style={
                isDesktopPointer
                  ? { rotateX, rotateY, transformStyle: 'preserve-3d' }
                  : undefined
              }
              className="relative h-full min-h-[380px] lg:min-h-[500px] overflow-hidden rounded-3xl glass-luminous"
            >
              {/* Underlying architectural hero visual */}
              <img
                src={HERO_MEDIA.architectureUrl}
                alt="معماری فناوری ACCESS با سازه تیره، خطوط فلزی نقره‌ای و پرتو دقیق لیمویی"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover opacity-80"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#05070B] via-[#05070B]/40 to-[#05070B]/20" />

              {/* Custom Geometric SVG Light Trails & Orbital Prism */}
              <svg
                aria-hidden="true"
                viewBox="0 0 600 500"
                className="pointer-events-none absolute inset-0 h-full w-full opacity-85"
              >
                <defs>
                  <linearGradient id="accessHeroRay" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#C6F432" stopOpacity="0.7" />
                    <stop offset="55%" stopColor="#C4CCD8" stopOpacity="0.25" />
                    <stop offset="100%" stopColor="#C6F432" stopOpacity="0" />
                  </linearGradient>
                  <linearGradient id="accessSilverRim" x1="0%" y1="100%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#C4CCD8" stopOpacity="0.08" />
                    <stop offset="50%" stopColor="#F1F5F9" stopOpacity="0.38" />
                    <stop offset="100%" stopColor="#C4CCD8" stopOpacity="0.06" />
                  </linearGradient>
                </defs>

                {/* Architectural diagonal light vector */}
                <motion.line
                  x1="60"
                  y1="420"
                  x2="540"
                  y2="70"
                  stroke="url(#accessHeroRay)"
                  strokeWidth="1.25"
                  initial={prefersReduced ? false : { pathLength: 0, opacity: 0 }}
                  animate={{ pathLength: 1, opacity: 1 }}
                  transition={{ duration: 1.4, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}
                />

                {/* Concentric metallic geometry */}
                <circle
                  cx="300"
                  cy="225"
                  r="142"
                  fill="none"
                  stroke="url(#accessSilverRim)"
                  strokeWidth="1"
                />
                <circle
                  cx="300"
                  cy="225"
                  r="98"
                  fill="none"
                  stroke="rgba(198,244,50,0.28)"
                  strokeWidth="1"
                  strokeDasharray="6 8"
                />
                <polygon
                  points="300,115 396,225 300,335 204,225"
                  fill="rgba(9,13,22,0.42)"
                  stroke="rgba(241,245,249,0.22)"
                  strokeWidth="1"
                />
              </svg>

              {/* Floating Translucent Metallic Layer (parallax depth on desktop) */}
              <motion.div
                style={
                  isDesktopPointer
                    ? { x: innerTranslateX, y: innerTranslateY }
                    : undefined
                }
                className="pointer-events-none absolute top-6 right-6 left-6 flex items-start justify-between gap-4"
              >
                <div className="rounded-2xl glass-frosted px-4 py-3 space-y-1">
                  <p className="font-display-latin text-[11px] tracking-[0.16em] text-[#C6F432]">
                    SYSTEM ARCHITECTURE
                  </p>
                  <p className="text-xs font-medium text-[#F1F5F9]">
                    زیرساخت ماژولار بدون گلوگاه
                  </p>
                </div>

                <div className="hidden sm:block rounded-2xl glass-smoked px-4 py-3 text-left">
                  <p className="font-mono text-xs text-[#C4CCD8] tabular-nums" dir="ltr">
                    RTL · TS · EDGE
                  </p>
                </div>
              </motion.div>

              {/* Bottom Layered Smoked-Glass Action Overlay */}
              <div className="absolute inset-x-4 sm:inset-x-6 bottom-4 sm:bottom-6 rounded-2xl glass-frosted p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <p className="font-display-latin text-[11px] tracking-[0.18em] text-[#C6F432]">
                    CONNECT • BUILD • BEYOND
                  </p>
                  <p className="text-sm sm:text-base font-semibold text-[#F1F5F9]">
                    از طراحی تجربه تا پیاده‌سازی محصول، همه‌چیز با یک نگاه یکپارچه
                  </p>
                </div>

                <Link
                  to="/portfolio"
                  className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl glass-metallic px-4 text-xs font-semibold text-[#F1F5F9] hover:border-[#C6F432] hover:text-[#C6F432] transition-colors whitespace-nowrap shrink-0"
                >
                  <span>مطالعات موردی</span>
                  <ArrowUpLeft className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </motion.div>
          </div>
        </div>

        <motion.button
          type="button"
          onClick={() => document.getElementById('universe')?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
          initial={prefersReduced ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.55, duration: 0.5 }}
          className="group mt-10 mx-auto flex items-center gap-4 rounded-full border border-white/10 bg-white/[0.025] px-5 py-3 text-xs text-[#9CA6B8] transition-all hover:border-[#C6F432]/35 hover:bg-[#C6F432]/[0.04] hover:text-[#F1F5F9]"
        >
          <span className="font-mono text-[10px] tracking-[0.2em] text-[#C6F432]">SCROLL TO EXPLORE</span>
          <span className="h-px w-8 bg-gradient-to-l from-[#C6F432]/70 to-transparent transition-all group-hover:w-14" />
          <span>جهان ACCESS را کشف کن</span>
          <motion.span
            aria-hidden="true"
            animate={prefersReduced ? undefined : { y: [0, 5, 0] }}
            transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
            className="flex h-7 w-7 items-center justify-center rounded-full border border-[#C6F432]/30 text-[#C6F432]"
          >
            <ArrowDown className="h-3.5 w-3.5" />
          </motion.span>
        </motion.button>

        {/* Full-Width 4-Column Proof Strip Below Split */}
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.32, ease: [0.16, 1, 0.3, 1] }}
          className="mt-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border-t silver-hairline pt-8 gap-8"
        >
          {HOME_PROOF_METRICS.map((metric) => (
            <div key={metric.label} className="space-y-1.5">
              <p className="text-2xl sm:text-3xl font-bold text-[#F1F5F9] tabular-nums">
                {metric.value}
              </p>
              <p className="text-sm font-semibold text-[#C4CCD8]">{metric.label}</p>
              <p className="text-xs text-[#8892A4] leading-6">{metric.context}</p>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

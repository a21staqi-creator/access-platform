import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { ArrowDownLeft, ArrowUpLeft, Braces, Orbit, Rocket } from 'lucide-react';
import { ActionLink } from '../ui/Button';

const phases = [
  { code: '01', title: 'کشف', subtitle: 'مسئله را دقیق می‌فهمیم', icon: Orbit },
  { code: '02', title: 'طراحی', subtitle: 'معماری را به تجربه تبدیل می‌کنیم', icon: Braces },
  { code: '03', title: 'اجرا', subtitle: 'سیستم را زنده و قابل توسعه تحویل می‌دهیم', icon: Rocket },
];

export function PortalScrollStorySection() {
  const sectionRef = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end end'],
  });

  const portalScale = useTransform(scrollYProgress, [0, 0.45, 1], [0.72, 1.08, 1.34]);
  const portalRotate = useTransform(scrollYProgress, [0, 1], [-18, 28]);
  const portalY = useTransform(scrollYProgress, [0, 1], [34, -42]);
  const phaseOne = useTransform(scrollYProgress, [0, 0.12, 0.34, 0.48], [1, 1, 0, 0]);
  const phaseTwo = useTransform(scrollYProgress, [0.28, 0.43, 0.64, 0.78], [0, 1, 1, 0]);
  const phaseThree = useTransform(scrollYProgress, [0.58, 0.73, 1], [0, 1, 1]);
  const phaseYOne = useTransform(scrollYProgress, [0, 0.18], [18, 0]);
  const phaseYTwo = useTransform(scrollYProgress, [0.28, 0.46], [18, 0]);
  const phaseYThree = useTransform(scrollYProgress, [0.58, 0.76], [18, 0]);
  const phaseY = [phaseYOne, phaseYTwo, phaseYThree];

  return (
    <section
      ref={sectionRef}
      id="portal-story"
      className="relative h-[220vh] border-y border-white/[0.07] bg-[#05070B]"
      aria-label="روایت تعاملی مسیر ساخت در ACCESS"
    >
      <div className="sticky top-0 flex h-[100svh] min-h-[620px] items-center overflow-hidden">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 access-grid-bg opacity-35" />
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_55%_48%,rgba(198,244,50,0.09),transparent_42%)]" />

        <div className="relative mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-8 px-4 py-12 sm:px-6 lg:grid-cols-2 lg:gap-16 lg:px-8">
          <div className="relative z-10 order-2 space-y-7 lg:order-1">
            <div className="flex items-center gap-3 font-mono text-[10px] tracking-[0.24em] text-[#C6F432]">
              <span className="h-px w-8 bg-[#C6F432]" />
              THE ACCESS METHOD / 03 PHASES
            </div>
            <div className="space-y-3">
              <p className="text-xs font-medium text-[#8993A5]">از ایده تا یک سیستم زنده</p>
              <h2 className="max-w-xl text-3xl font-black leading-[1.35] text-[#F1F5F9] sm:text-4xl lg:text-5xl">
                هر ایده، یک مسیر دارد.
                <span className="block lime-metallic-text">ما مسیر را مهندسی می‌کنیم.</span>
              </h2>
            </div>

            <div className="relative min-h-[190px] max-w-lg border-r border-white/10 pr-5 sm:pr-7">
              {phases.map((phase, index) => {
                const Icon = phase.icon;
                const opacity = [phaseOne, phaseTwo, phaseThree][index];
                const y = phaseY[index];
                return (
                  <motion.div
                    key={phase.code}
                    style={reduced ? undefined : { opacity, y }}
                    className="absolute inset-x-0 top-0 space-y-3"
                  >
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-xs tabular-nums text-[#C6F432]">{phase.code} / 03</span>
                      <span className="h-px flex-1 bg-white/10" />
                      <Icon className="h-4 w-4 text-[#C6F432]" aria-hidden="true" />
                    </div>
                    <h3 className="text-2xl font-bold text-white sm:text-3xl">{phase.title}</h3>
                    <p className="text-sm leading-7 text-[#A7B0BF] sm:text-base">{phase.subtitle}</p>
                    <p className="max-w-md text-xs leading-6 text-[#707B8E]">
                      {index === 0 && 'قبل از نوشتن حتی یک خط کد، مسئله، مخاطب و هدف واقعی پروژه را کشف می‌کنیم.'}
                      {index === 1 && 'ساختار فنی، تجربه کاربری و جریان داده در یک نقشه منسجم کنار هم قرار می‌گیرند.'}
                      {index === 2 && 'توسعه، آزمون و تحویل؛ با زیرساختی که برای رشد بعدی آماده است.'}
                    </p>
                  </motion.div>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-1">
              <ActionLink to="/request" variant="primary" size="md">
                شروع یک پروژه <ArrowUpLeft className="h-4 w-4" aria-hidden="true" />
              </ActionLink>
              <span className="inline-flex items-center gap-2 text-[10px] text-[#788396]">
                <ArrowDownLeft className="h-3.5 w-3.5 text-[#C6F432]" aria-hidden="true" />
                برای عبور از مراحل، اسکرول کنید
              </span>
            </div>
          </div>

          <div className="relative order-1 flex h-[38vh] min-h-[260px] items-center justify-center lg:order-2 lg:h-[68vh]">
            <motion.div
              style={reduced ? undefined : { scale: portalScale, rotate: portalRotate, y: portalY }}
              className="relative aspect-square w-[min(74vw,520px)]"
            >
              <div className="absolute inset-[8%] rounded-[36%] border border-[#C6F432]/35 shadow-[0_0_70px_-30px_rgba(198,244,50,0.5)]" />
              <div className="absolute inset-[17%] rotate-45 rounded-[28%] border border-[#C4CCD8]/35" />
              <div className="absolute inset-[25%] rounded-full border border-dashed border-[#C6F432]/35" />
              <div className="absolute inset-[34%] rounded-[28%] border border-white/20 bg-[#0A101B]/80 shadow-[inset_0_0_50px_rgba(198,244,50,0.08)] backdrop-blur-xl" />
              <div className="absolute inset-0 animate-[spin_34s_linear_infinite] rounded-full border border-transparent border-t-[#C6F432]/70 border-l-white/10" />
              <div className="absolute inset-[12%] animate-[spin_22s_linear_infinite_reverse] rounded-full border border-transparent border-b-[#C4CCD8]/60 border-r-[#C6F432]/35" />
              <div className="absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center text-center">
                <span className="font-display-latin text-3xl font-black tracking-[0.2em] text-white sm:text-4xl">A<span className="text-[#C6F432]">/</span></span>
                <span className="mt-2 font-mono text-[8px] tracking-[0.3em] text-[#8F9AAA]">PORTAL CORE</span>
              </div>
              <span className="absolute left-[5%] top-[25%] h-2 w-2 rounded-full bg-[#C6F432] shadow-[0_0_18px_#C6F432]" />
              <span className="absolute bottom-[17%] right-[8%] h-1.5 w-1.5 rounded-full bg-white shadow-[0_0_14px_white]" />
              <span className="absolute right-[2%] top-[43%] h-1 w-1 rounded-full bg-[#C6F432]" />
            </motion.div>
            <div className="absolute bottom-1 left-1/2 flex -translate-x-1/2 items-center gap-3 whitespace-nowrap font-mono text-[9px] tracking-[0.18em] text-[#687487]">
              <span>DISCOVER</span><span className="h-px w-6 bg-white/15" /><span>DESIGN</span><span className="h-px w-6 bg-white/15" /><span>DEPLOY</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

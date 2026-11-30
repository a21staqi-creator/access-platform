import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowUpLeft, CheckCircle2, Compass, Layers, Rocket, ShieldCheck } from 'lucide-react';
import { SectionHeader } from '../ui/SectionHeader';
import { ActionLink } from '../ui/Button';
import { EditorialReveal } from '../motion/MotionPrimitives';

const WORKFLOW_PHASES = [
  {
    step: '۰۱',
    code: 'DISCOVER',
    title: 'کشف مسئله و هم‌ترازی فنی',
    duration: 'هفته اول',
    summary:
      'شناخت عمیق مدل کسب‌وکار، جریان‌های داده فعلی، نقاط گلوگاه و تعریف دقیق معیارهای پذیرش فنی.',
    outputs: [
      'نقشه جریان داده و نقش‌های کاربری (RBAC)',
      'سند محدوده فنی و برآورد شفاف مایلستون‌ها',
      'انتخاب پشته متناسب با مقیاس‌پذیری آینده',
    ],
    icon: Compass,
  },
  {
    step: '۰۲',
    code: 'ARCHITECT',
    title: 'طراحی سیستم شیشه‌ای و اسکیمای D1',
    duration: 'هفته دوم تا سوم',
    summary:
      'پیش از نوشتن کد اصلی، معماری پایگاه‌داده رابطه‌ای، قراردادهای API Workers و پروتوتایپ رابط کاربری تثبیت می‌شود.',
    outputs: [
      'اسکیمای SQL برای Cloudflare D1 و ساختار R2',
      'قراردادهای تایپ‌اسکریپت مشترک فرانت و بک‌اند',
      'طراحی سیستم کامپوننت‌ها با پشتیبانی کامل RTL',
    ],
    icon: Layers,
  },
  {
    step: '۰۳',
    code: 'BUILD',
    title: 'مهندسی مرحله‌ای و اسپرینت‌های شفاف',
    duration: 'اسپرینت‌های دوهفته‌ای',
    summary:
      'توسعه ماژولار در محیط‌های پیش‌نمایش زنده همراه با رصد لحظه‌ای مایلستون‌ها، گفتگو و تبادل فایل در پورتال کارفرما.',
    outputs: [
      'گزارش پیشرفت مایلستون‌ها در داشبورد مشتری',
      'تست‌های خودکار تایپ‌اسکریپت و بیلد پیوسته',
      'تحویل مرحله‌به‌مرحله قابلیت‌های کلیدی',
    ],
    icon: Rocket,
  },
  {
    step: '۰۴',
    code: 'BEYOND',
    title: 'ممیزی امنیتی، استقرار لبه و تکامل',
    duration: 'استقرار و پشتیبانی',
    summary:
      'کنترل نهایی امنیت نشست‌ها، استقرار روی شبکه جهانی لبه، تحویل کامل کد منبع و آموزش تیم بهره‌بردار سازمان.',
    outputs: [
      'بازبینی امنیتی مسیرها، ورودی‌ها و مجوزها',
      'تحویل مالکیت کامل مخزن GitHub و مستندات',
      'پشتیبانی SLA و توسعه فازهای آتی',
    ],
    icon: ShieldCheck,
  },
];

export function HowAccessWorksSection() {
  const [activeIndex, setActiveIndex] = useState(0);
  const prefersReduced = useReducedMotion();
  const current = WORKFLOW_PHASES[activeIndex];
  const CurrentIcon = current.icon;

  return (
    <section
      id="workflow"
      className="relative border-b silver-hairline bg-[#080C15]/85 py-20 lg:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12">
        <EditorialReveal>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <SectionHeader
              index="۰۵"
              kicker="متدولوژی اجرای ACCESS"
              title="از اولین گفتگو تا سیستم عملیاتی روی لبه در چهار فاز"
              description="هیچ مرحله‌ای در تاریکی انجام نمی‌شود؛ همه مایلستون‌ها، فایل‌ها و تأییدیه‌ها در مرکز حساب کارفرما ثبت می‌شوند."
            />
            <span className="font-mono text-xs text-[#C6F432] tabular-nums whitespace-nowrap">
              {current.duration}
            </span>
          </div>
        </EditorialReveal>

        {/* Interactive Progression Steps */}
        <div className="space-y-8">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {WORKFLOW_PHASES.map((phase, idx) => {
              const Icon = phase.icon;
              const isSelected = idx === activeIndex;
              const isPassed = idx <= activeIndex;

              return (
                <button
                  key={phase.step}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  className={`relative flex flex-col justify-between rounded-2xl p-5 text-right transition-all duration-200 cursor-pointer ${
                    isSelected
                      ? 'glass-luminous'
                      : 'glass-smoked hover:border-[#C4CCD8]/30'
                  }`}
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span
                        className={`font-mono text-xs font-semibold tabular-nums ${
                          isSelected ? 'text-[#C6F432]' : 'text-[#8892A4]'
                        }`}
                      >
                        {phase.step}. {phase.code}
                      </span>
                      <Icon
                        className={`h-4 w-4 ${
                          isSelected ? 'text-[#C6F432]' : 'text-[#9CA6B8]'
                        }`}
                        aria-hidden="true"
                      />
                    </div>
                    <h3 className="text-sm sm:text-base font-bold text-[#F1F5F9]">
                      {phase.title}
                    </h3>
                  </div>

                  <div className="mt-5 h-1 w-full rounded-full bg-[#151D2E] overflow-hidden">
                    <div
                      className={`h-full transition-all duration-300 ${
                        isPassed ? 'w-full bg-[#C6F432]' : 'w-0'
                      }`}
                    />
                  </div>
                </button>
              );
            })}
          </div>

          {/* Active Phase Detail Panel */}
          <AnimatePresence mode="wait">
            <motion.div
              key={current.step}
              initial={prefersReduced ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -8 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="rounded-3xl glass-metallic p-7 sm:p-10 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center"
            >
              <div className="lg:col-span-7 space-y-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl border silver-hairline-strong bg-[#05070B]/80 text-[#C6F432]">
                    <CurrentIcon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="font-mono text-xs text-[#C6F432] tabular-nums">
                      فاز {current.step} · {current.duration}
                    </p>
                    <h3 className="text-xl sm:text-2xl font-bold text-[#F1F5F9]">
                      {current.title}
                    </h3>
                  </div>
                </div>

                <p className="text-sm sm:text-base leading-8 text-[#9CA6B8]">
                  {current.summary}
                </p>

                <div className="pt-2">
                  <ActionLink to="/request" variant="primary" size="md">
                    <span>شروع از فاز اول</span>
                    <ArrowUpLeft className="h-4 w-4" aria-hidden="true" />
                  </ActionLink>
                </div>
              </div>

              <div className="lg:col-span-5 rounded-2xl glass-smoked p-6 space-y-4">
                <p className="text-xs font-semibold text-[#F1F5F9]">
                  خروجی‌های ملموس این مرحله
                </p>
                <ul className="space-y-3">
                  {current.outputs.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2.5 text-xs sm:text-sm text-[#C4CCD8] leading-6"
                    >
                      <CheckCircle2
                        className="h-4 w-4 shrink-0 text-[#C6F432] mt-1"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}

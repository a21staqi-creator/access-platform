import { useRef, useState } from 'react';
import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'motion/react';
import { Bot, Cpu, Database, Workflow, ArrowUpLeft } from 'lucide-react';
import { SectionHeader } from '../ui/SectionHeader';
import { ActionLink } from '../ui/Button';

interface ArchitectureChapter {
  index: string;
  code: string;
  title: string;
  subtitle: string;
  description: string;
  signals: string[];
  icon: typeof Cpu;
}

const ARCHITECTURE_CHAPTERS: ArchitectureChapter[] = [
  {
    index: '۰۱',
    code: 'INGESTION',
    title: 'اتصال وب‌سایت‌ها، ربات‌ها و رویدادهای ورودی',
    subtitle: 'دریافت یکپارچه داده از کانال‌های وب، تلگرام و وب‌هوک‌های خارجی',
    description:
      'همه ورودی‌های کسب‌وکار — از فرم‌های وب‌سایت و درخواست‌های مشتریان تا پیام‌های ربات‌های هوشمند و وب‌هوک‌های درگاه پرداخت — از یک دروازه استاندارد با اعتبارسنجی دقیق عبور می‌کنند.',
    signals: ['Telegram Bot API', 'REST / Webhooks', 'Schema Guard'],
    icon: Bot,
  },
  {
    index: '۰۲',
    code: 'EDGE LOGIC',
    title: 'پردازش بلادرنگ و منطق توزیع‌شده در لبه',
    subtitle: 'اجرای قوانین دسترسی، زمان‌بندی وظایف و ارکستراسیون سرویس‌ها',
    description:
      'هسته پردازش روی Cloudflare Workers بدون سردشدن (Cold Start) درخواست‌ها را تحلیل کرده، نقش کاربری را بررسی می‌کند و وظایف همگام‌سازی یا هوش مصنوعی را در صف‌های سبک اجرا می‌نماید.',
    signals: ['Cloudflare Workers', 'RBAC Enforcement', 'AI Pipelines'],
    icon: Cpu,
  },
  {
    index: '۰۳',
    code: 'PERSISTENCE',
    title: 'ذخیره‌سازی رابطه‌ای D1 و فایل‌های R2',
    subtitle: 'ساختار داده پایدار، تراکنش‌های ایمن و مخزن مستندات رمزنگاری‌شده',
    description:
      'اطلاعات پروژه‌ها، مایلستون‌ها، فاکتورها و لاگ‌های حسابرسی در پایگاه‌داده D1 ذخیره می‌شوند و فایل‌های فنی با لینک‌های امضاشده و اعتبارسنجی فرمت در Cloudflare R2 نگهداری می‌گردند.',
    signals: ['Cloudflare D1', 'R2 Object Vault', 'Audit Ledger'],
    icon: Database,
  },
  {
    index: '۰۴',
    code: 'AUTOMATION',
    title: 'پورتال کارفرما، اعلان‌ها و اتوماسیون خروجی',
    subtitle: 'شفافیت کامل در داشبورد مشتری و پنل مدیریت بدون کار دستی',
    description:
      'تغییر وضعیت هر پروژه بلافاصله در مرکز حساب کارفرما بازتاب می‌یابد، اعلان ایمیل یا ربات ارسال می‌شود و پیش‌فاکتور یا گزارش مایلستون در اختیار مدیران قرار می‌گیرد.',
    signals: ['Customer Portal', 'Admin Console', 'Realtime Alerts'],
    icon: Workflow,
  },
];

export function DigitalArchitectureSection() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [activeChapter, setActiveChapter] = useState(0);
  const prefersReduced = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start 25%', 'end 75%'],
  });

  useMotionValueEvent(scrollYProgress, 'change', (latest) => {
    const idx = Math.min(
      ARCHITECTURE_CHAPTERS.length - 1,
      Math.max(0, Math.floor(latest * ARCHITECTURE_CHAPTERS.length))
    );
    setActiveChapter(idx);
  });

  // Scroll-controlled 3D perspective & orbital transformations for the sticky core
  const coreRotate = useTransform(scrollYProgress, [0, 1], [0, 180]);
  const outerRingScale = useTransform(scrollYProgress, [0, 0.5, 1], [0.92, 1.06, 0.96]);
  const layerOffsetTop = useTransform(scrollYProgress, [0, 1], [16, -24]);
  const layerOffsetBottom = useTransform(scrollYProgress, [0, 1], [-12, 24]);

  const current = ARCHITECTURE_CHAPTERS[activeChapter];

  return (
    <section
      id="architecture"
      ref={containerRef}
      className="relative border-b silver-hairline bg-[#060911] py-20 lg:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <SectionHeader
            index="۰۳"
            kicker="معماری دیجیتال ACCESS"
            title="چگونه ربات‌ها، وب‌سایت‌ها، داده و اتوماسیون به هم متصل می‌شوند"
            description="با اسکرول در این بخش، تحول چهار لایه هسته ACCESS را از دریافت سیگنال تا اتوماسیون خروجی دنبال کنید."
          />

          <div className="text-xs font-mono text-[#C6F432] tabular-nums whitespace-nowrap">
            فصل {current.index} از ۰۴
          </div>
        </div>

        {/* Desktop Sticky Scroll Storytelling + Mobile Interactive Touch Stack */}
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
          {/* Scrolling Chapters Column */}
          <div className="lg:col-span-6 space-y-5 lg:space-y-8">
            {ARCHITECTURE_CHAPTERS.map((chapter, idx) => {
              const Icon = chapter.icon;
              const isActive = idx === activeChapter;
              return (
                <div
                  key={chapter.index}
                  onClick={() => setActiveChapter(idx)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setActiveChapter(idx);
                    }
                  }}
                  className={`rounded-3xl p-7 sm:p-8 transition-all duration-300 cursor-pointer ${
                    isActive
                      ? 'glass-luminous'
                      : 'glass-smoked opacity-70 hover:opacity-100'
                  }`}
                >
                  <div className="flex items-center justify-between gap-4 mb-4">
                    <div className="flex items-center gap-2.5 text-xs">
                      <span className="font-mono font-semibold tabular-nums text-[#C6F432]">
                        {chapter.index}.
                      </span>
                      <span className="font-display-latin tracking-[0.16em] text-[#8892A4]">
                        {chapter.code}
                      </span>
                    </div>
                    <Icon
                      className={`h-5 w-5 transition-colors ${
                        isActive ? 'text-[#C6F432]' : 'text-[#8892A4]'
                      }`}
                      aria-hidden="true"
                    />
                  </div>

                  <h3 className="text-xl font-bold text-[#F1F5F9] leading-snug">
                    {chapter.title}
                  </h3>
                  <p className="mt-1.5 text-sm font-medium text-[#C4CCD8]">
                    {chapter.subtitle}
                  </p>
                  <p className="mt-4 text-sm leading-8 text-[#9CA6B8]">
                    {chapter.description}
                  </p>

                  <div className="mt-5 pt-4 border-t silver-hairline flex flex-wrap items-center gap-2 font-mono text-xs text-[#C4CCD8]">
                    {chapter.signals.map((sig, sIdx) => (
                      <span key={sig}>
                        {sig}
                        {sIdx < chapter.signals.length - 1 ? ' ·' : ''}
                      </span>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Sticky Evolving Visual Core (Desktop Sticky, Static/Interactive on Mobile) */}
          <div className="lg:col-span-6 lg:sticky lg:top-24">
            <div className="rounded-3xl glass-metallic p-6 sm:p-8 space-y-6 overflow-hidden">
              <div className="flex items-center justify-between gap-4 border-b silver-hairline pb-4">
                <div>
                  <p className="font-display-latin text-[11px] tracking-[0.18em] text-[#C6F432]">
                    DYNAMIC ARCHITECTURE CORE
                  </p>
                  <p className="text-sm font-semibold text-[#F1F5F9] mt-0.5">
                    {current.title}
                  </p>
                </div>
                <span className="font-mono text-xs text-[#C4CCD8] tabular-nums">
                  {current.code}
                </span>
              </div>

              {/* Scroll-Transformed Multi-Layer Glass Visual Stage */}
              <div className="relative h-[320px] sm:h-[380px] rounded-2xl border silver-hairline bg-[#05070B]/90 overflow-hidden flex items-center justify-center">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 access-grid-bg opacity-50"
                />

                {/* Animated Outer Orbital Ring controlled by scrollYProgress */}
                <motion.div
                  aria-hidden="true"
                  style={
                    prefersReduced
                      ? undefined
                      : { rotate: coreRotate, scale: outerRingScale }
                  }
                  className="pointer-events-none absolute h-64 w-64 sm:h-72 sm:w-72 rounded-full border border-dashed border-[#C4CCD8]/25"
                />

                {/* Top Floating Layer (Bots / Ingress) */}
                <motion.div
                  style={prefersReduced ? undefined : { y: layerOffsetTop }}
                  className={`absolute top-6 inset-x-8 sm:inset-x-12 rounded-2xl px-4 py-3 flex items-center justify-between transition-all duration-300 ${
                    activeChapter === 0
                      ? 'glass-luminous'
                      : 'glass-smoked opacity-80'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Bot
                      className={`h-4 w-4 ${
                        activeChapter === 0 ? 'text-[#C6F432]' : 'text-[#C4CCD8]'
                      }`}
                      aria-hidden="true"
                    />
                    <span className="text-xs font-semibold text-[#F1F5F9]">
                      ۰۱. درگاه ربات‌ها، وب و وب‌هوک‌ها
                    </span>
                  </div>
                  <span className="font-mono text-[11px] text-[#8892A4]">INGRESS</span>
                </motion.div>

                {/* Central Evolving Prism Hub (Workers + D1/R2) */}
                <div className="relative z-10 w-[86%] sm:w-[76%] rounded-2xl glass-frosted p-5 border-[#C6F432]/30 space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="inline-flex items-center gap-2 font-semibold text-[#F1F5F9]">
                      <Cpu
                        className={`h-4 w-4 ${
                          activeChapter === 1 ? 'text-[#C6F432]' : 'text-[#C4CCD8]'
                        }`}
                        aria-hidden="true"
                      />
                      ۰۲. هسته پردازش لبه (Workers)
                    </span>
                    <span className="font-mono text-[11px] text-[#C6F432]">CORE</span>
                  </div>

                  {/* Active Conduit Progress */}
                  <div className="grid grid-cols-4 gap-1.5 pt-1">
                    {ARCHITECTURE_CHAPTERS.map((c, idx) => (
                      <div
                        key={c.code}
                        className={`h-1.5 rounded-full transition-colors duration-300 ${
                          idx <= activeChapter ? 'bg-[#C6F432]' : 'bg-[#151D2E]'
                        }`}
                      />
                    ))}
                  </div>

                  <div className="flex items-center justify-between pt-1 text-xs">
                    <span className="inline-flex items-center gap-2 font-semibold text-[#E6EBF2]">
                      <Database
                        className={`h-4 w-4 ${
                          activeChapter === 2 ? 'text-[#C6F432]' : 'text-[#C4CCD8]'
                        }`}
                        aria-hidden="true"
                      />
                      ۰۳. پایگاه‌داده D1 و مخزن R2
                    </span>
                    <span className="font-mono text-[11px] text-[#8892A4]">STORAGE</span>
                  </div>
                </div>

                {/* Bottom Floating Layer (Portal & Automation) */}
                <motion.div
                  style={prefersReduced ? undefined : { y: layerOffsetBottom }}
                  className={`absolute bottom-6 inset-x-8 sm:inset-x-12 rounded-2xl px-4 py-3 flex items-center justify-between transition-all duration-300 ${
                    activeChapter === 3
                      ? 'glass-luminous'
                      : 'glass-smoked opacity-80'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Workflow
                      className={`h-4 w-4 ${
                        activeChapter === 3 ? 'text-[#C6F432]' : 'text-[#C4CCD8]'
                      }`}
                      aria-hidden="true"
                    />
                    <span className="text-xs font-semibold text-[#F1F5F9]">
                      ۰۴. پورتال کارفرما و اتوماسیون
                    </span>
                  </div>
                  <span className="font-mono text-[11px] text-[#8892A4]">PORTAL</span>
                </motion.div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                <div className="flex items-center gap-1.5">
                  {ARCHITECTURE_CHAPTERS.map((chap, idx) => (
                    <button
                      key={chap.code}
                      type="button"
                      onClick={() => setActiveChapter(idx)}
                      className={`min-h-[36px] rounded-lg px-3 text-xs font-mono tabular-nums transition-colors cursor-pointer ${
                        idx === activeChapter
                          ? 'bg-[#C6F432] text-[#05070B] font-semibold'
                          : 'bg-[#090D16] text-[#9CA6B8] border silver-hairline hover:text-[#F1F5F9]'
                      }`}
                    >
                      {chap.index}
                    </button>
                  ))}
                </div>

                <ActionLink to="/request" variant="silver" size="sm">
                  <span>طراحی معماری اختصاصی</span>
                  <ArrowUpLeft className="h-3.5 w-3.5" aria-hidden="true" />
                </ActionLink>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

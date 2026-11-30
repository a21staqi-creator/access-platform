import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  Cpu,
  Database,
  HardDrive,
  Bot,
  LayoutDashboard,
  ShieldCheck,
  ArrowUpLeft,
} from 'lucide-react';
import { SectionHeader } from '../ui/SectionHeader';
import { ActionLink } from '../ui/Button';
import { EditorialReveal } from '../motion/MotionPrimitives';

interface UniverseNode {
  id: string;
  code: string;
  title: string;
  subtitle: string;
  description: string;
  protocols: string[];
  connectedTo: string[];
  position: { x: number; y: number };
  icon: typeof Cpu;
  route: string;
  ctaLabel: string;
}

const UNIVERSE_NODES: UniverseNode[] = [
  {
    id: 'workers',
    code: '۰۱',
    title: 'هسته پردازش لبه (Workers)',
    subtitle: 'منطق کسب‌وکار و API Gateway بدون سرور',
    description:
      'تمامی درخواست‌های کاربران، احراز هویت نشست، اعتبارسنجی ورودی‌ها و مسیریابی میکروسرویس‌ها با کمترین تأخیر در نزدیک‌ترین گره به کاربر اجرا می‌شوند.',
    protocols: ['REST / JSON', 'Signed Cookies', 'Rate Limiting'],
    connectedTo: ['d1', 'r2', 'bots', 'portal'],
    position: { x: 50, y: 50 },
    icon: Cpu,
    route: '/services/edge-cloud-architecture',
    ctaLabel: 'مشاهده سرویس معماری لبه',
  },
  {
    id: 'd1',
    code: '۰۲',
    title: 'پایگاه‌داده رابطه‌ای D1',
    subtitle: 'پایداری داده‌های پروژه، کاربران و مالی',
    description:
      'ساختار نرمال‌سازی‌شده برای پروژه‌ها، مایلستون‌ها، فاکتورها، تیکت‌های پشتیبانی و سشن‌های کاربری با کوئری‌های پارامتریک و امن.',
    protocols: ['SQLite Edge', 'Parameterized SQL', 'Audit Trail'],
    connectedTo: ['workers', 'portal', 'security'],
    position: { x: 20, y: 26 },
    icon: Database,
    route: '/services/enterprise-web-platforms',
    ctaLabel: 'جزئیات پلتفرم سازمانی',
  },
  {
    id: 'r2',
    code: '۰۳',
    title: 'مخزن امن فایل‌ها (R2)',
    subtitle: 'نگهداری مستندات فنی، قراردادها و پیوست‌ها',
    description:
      'آپلود مستقیم فایل‌های PDF و مستندات پروژه با اعتبارسنجی MIME، کنترل سقف حجم و لینک‌های موقت امضاشده.',
    protocols: ['Presigned Upload', 'MIME Allowlist', 'Zero Egress'],
    connectedTo: ['workers', 'portal'],
    position: { x: 80, y: 26 },
    icon: HardDrive,
    route: '/request',
    ctaLabel: 'ارسال مستندات پروژه',
  },
  {
    id: 'bots',
    code: '۰۴',
    title: 'ربات‌ها و اتوماسیون هوشمند',
    subtitle: 'اتصال تلگرام، وب‌هوک‌ها و پایپ‌لاین‌های AI',
    description:
      'دریافت لحظه‌ای رویدادها، دستیارهای پاسخ‌گو، گزارش‌گیری خودکار و هماهنگی بین کانال‌های پیام‌رسان و هسته مرکزی سازمان.',
    protocols: ['Webhooks', 'Async Queues', 'LLM Pipelines'],
    connectedTo: ['workers', 'portal'],
    position: { x: 18, y: 76 },
    icon: Bot,
    route: '/services/ai-data-automation',
    ctaLabel: 'سرویس هوش مصنوعی و ربات‌ها',
  },
  {
    id: 'portal',
    code: '۰۵',
    title: 'پورتال کارفرما و پنل مدیریت',
    subtitle: 'مرکز فرماندهی پروژه‌ها، پیام‌ها و پرداخت‌ها',
    description:
      'رابط کاربری اختصاصی برای کارفرمایان جهت رصد پیشرفت، پرداخت فاکتورها و گفتگو با تیم، در کنار پنل کامل مدیریت ACCESS.',
    protocols: ['35+ Routes', 'RTL Glass UI', 'Command ⌘K'],
    connectedTo: ['workers', 'd1', 'r2', 'bots'],
    position: { x: 82, y: 76 },
    icon: LayoutDashboard,
    route: '/dashboard',
    ctaLabel: 'مشاهده مرکز حساب کارفرما',
  },
  {
    id: 'security',
    code: '۰۶',
    title: 'لایه امنیت و کنترل دسترسی',
    subtitle: 'حفاظت RBAC، نشست‌های امن و جداسازی نقش‌ها',
    description:
      'کنترل دسترسی سخت‌گیرانه سمت سرور و مسیرهای محافظت‌شده در کلاینت، بدون ذخیره‌سازی توکن‌های حساس در حافظه دائمی مرورگر.',
    protocols: ['RBAC Guard', 'HttpOnly Session', 'Input Validation'],
    connectedTo: ['workers', 'd1'],
    position: { x: 50, y: 15 },
    icon: ShieldCheck,
    route: '/services/security-hardening-observability',
    ctaLabel: 'ممیزی و امنیت سیستم',
  },
];

export function AccessUniverseSection() {
  const [selectedId, setSelectedId] = useState<string>('workers');
  const prefersReduced = useReducedMotion();

  const activeNode =
    UNIVERSE_NODES.find((node) => node.id === selectedId) ?? UNIVERSE_NODES[0];
  const ActiveIcon = activeNode.icon;

  return (
    <section
      id="universe"
      className="relative border-b silver-hairline py-20 lg:py-28 bg-[#070B13]/80"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12">
        <EditorialReveal>
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <SectionHeader
              index="۰۱"
              kicker="جهان یکپارچه ACCESS"
              title="اکوسیستم متصل از هسته پردازش تا تجربه کارفرما"
              description="هر بخش از زیرساخت ACCESS به‌عنوان یک گره مستقل اما هم‌افزا طراحی شده است. روی هر گره کلیک کنید تا نقش و اتصالات آن را ببینید."
            />
            <p className="text-xs text-[#8892A4] whitespace-nowrap">
              ۶ لایه معماری هم‌پیوند
            </p>
          </div>
        </EditorialReveal>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-stretch">
          {/* Interactive Spatial Topology Stage (Desktop interactive constellation + Mobile touch grid) */}
          <div className="lg:col-span-7 rounded-3xl glass-smoked p-6 sm:p-8 flex flex-col justify-between">
            {/* Desktop Interactive Constellation */}
            <div className="hidden sm:block relative h-[410px] w-full overflow-hidden rounded-2xl border silver-hairline bg-[#05070B]/80">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 access-grid-bg opacity-45"
              />

              {/* SVG Connection Lines */}
              <svg
                aria-hidden="true"
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                className="pointer-events-none absolute inset-0 h-full w-full"
              >
                {UNIVERSE_NODES.map((node) =>
                  node.connectedTo.map((targetId) => {
                    const target = UNIVERSE_NODES.find((n) => n.id === targetId);
                    if (!target || node.id > target.id) return null;
                    const isHighlighted =
                      node.id === activeNode.id || target.id === activeNode.id;
                    return (
                      <line
                        key={`${node.id}-${target.id}`}
                        x1={node.position.x}
                        y1={node.position.y}
                        x2={target.position.x}
                        y2={target.position.y}
                        stroke={
                          isHighlighted
                            ? 'rgba(198, 244, 50, 0.72)'
                            : 'rgba(196, 204, 216, 0.14)'
                        }
                        strokeWidth={isHighlighted ? '0.55' : '0.28'}
                        strokeDasharray={isHighlighted ? 'none' : '1.5 1.5'}
                      />
                    );
                  })
                )}
              </svg>

              {/* Interactive Node Buttons */}
              {UNIVERSE_NODES.map((node) => {
                const Icon = node.icon;
                const isSelected = node.id === activeNode.id;
                const isNeighbor = activeNode.connectedTo.includes(node.id);

                return (
                  <button
                    key={node.id}
                    type="button"
                    onClick={() => setSelectedId(node.id)}
                    style={{
                      left: `${node.position.x}%`,
                      top: `${node.position.y}%`,
                    }}
                    className={`group absolute -translate-x-1/2 -translate-y-1/2 flex items-center gap-2.5 rounded-2xl px-3.5 py-2.5 text-right transition-all duration-200 cursor-pointer ${
                      isSelected
                        ? 'glass-luminous text-[#F1F5F9] scale-105 z-20'
                        : isNeighbor
                        ? 'glass-metallic text-[#E6EBF2] border-[#C6F432]/35 z-10'
                        : 'glass-smoked text-[#9CA6B8] hover:text-[#F1F5F9] hover:border-[#C4CCD8]/35'
                    }`}
                  >
                    <span
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border ${
                        isSelected
                          ? 'border-[#C6F432] bg-[#C6F432] text-[#05070B]'
                          : 'silver-hairline bg-[#090D16] text-[#C4CCD8]'
                      }`}
                    >
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-[11px] font-mono tabular-nums text-[#8892A4]">
                        {node.code}
                      </span>
                      <span className="block text-xs font-semibold whitespace-nowrap">
                        {node.title.split('(')[0].trim()}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Mobile Touch Node Selector */}
            <div className="sm:hidden grid grid-cols-2 gap-3">
              {UNIVERSE_NODES.map((node) => {
                const Icon = node.icon;
                const isSelected = node.id === activeNode.id;
                return (
                  <button
                    key={node.id}
                    type="button"
                    onClick={() => setSelectedId(node.id)}
                    className={`flex min-h-[56px] items-center gap-2.5 rounded-2xl p-3 text-right transition-colors cursor-pointer ${
                      isSelected
                        ? 'glass-luminous text-[#F1F5F9]'
                        : 'glass-frosted text-[#9CA6B8]'
                    }`}
                  >
                    <Icon
                      className={`h-4 w-4 shrink-0 ${
                        isSelected ? 'text-[#C6F432]' : 'text-[#C4CCD8]'
                      }`}
                      aria-hidden="true"
                    />
                    <span className="text-xs font-semibold leading-5">
                      {node.title.split('(')[0].trim()}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 text-xs text-[#8892A4]">
              <span>برای مشاهده جریان داده هر لایه، گره مورد نظر را انتخاب کنید.</span>
              <span className="font-mono tabular-nums text-[#C4CCD8]">
                {activeNode.connectedTo.length} اتصال مستقیم فعال
              </span>
            </div>
          </div>

          {/* Live Selected Node Inspector */}
          <div className="lg:col-span-5">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeNode.id}
                initial={prefersReduced ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -8 }}
                transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                className="h-full rounded-3xl glass-metallic p-7 sm:p-9 flex flex-col justify-between space-y-6"
              >
                <div className="space-y-5">
                  <div className="flex items-center justify-between gap-4">
                    <span className="font-mono text-xs font-semibold tabular-nums text-[#C6F432]">
                      گره {activeNode.code}
                    </span>
                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl border silver-hairline-strong bg-[#05070B]/80 text-[#C6F432]">
                      <ActiveIcon className="h-5 w-5" aria-hidden="true" />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <h3 className="text-xl sm:text-2xl font-bold text-[#F1F5F9]">
                      {activeNode.title}
                    </h3>
                    <p className="text-sm font-medium text-[#C4CCD8]">
                      {activeNode.subtitle}
                    </p>
                  </div>

                  <p className="text-sm sm:text-base leading-8 text-[#9CA6B8]">
                    {activeNode.description}
                  </p>

                  <div className="border-t silver-hairline pt-5 space-y-2.5">
                    <p className="text-xs font-medium text-[#8892A4]">
                      استانداردها و مکانیزم‌های فنی
                    </p>
                    <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-[#F1F5F9]">
                      {activeNode.protocols.map((proto, pIdx) => (
                        <span key={proto}>
                          {proto}
                          {pIdx < activeNode.protocols.length - 1 ? ' ·' : ''}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="border-t silver-hairline pt-4 space-y-2">
                    <p className="text-xs text-[#8892A4]">متصل به لایه‌های:</p>
                    <div className="flex flex-wrap gap-2">
                      {activeNode.connectedTo.map((targetId) => {
                        const neighbor = UNIVERSE_NODES.find((n) => n.id === targetId);
                        if (!neighbor) return null;
                        return (
                          <button
                            key={neighbor.id}
                            type="button"
                            onClick={() => setSelectedId(neighbor.id)}
                            className="text-xs text-[#C6F432] hover:underline cursor-pointer"
                          >
                            {neighbor.title.split('(')[0].trim()}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t silver-hairline">
                  <ActionLink to={activeNode.route} variant="primary" size="md">
                    <span>{activeNode.ctaLabel}</span>
                    <ArrowUpLeft className="h-4 w-4" aria-hidden="true" />
                  </ActionLink>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}

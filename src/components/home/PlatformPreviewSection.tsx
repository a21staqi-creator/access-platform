import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  ArrowUpLeft,
  CheckCircle2,
  FolderKanban,
  MessageSquare,
  Receipt,
  Shield,
} from 'lucide-react';
import { SectionHeader } from '../ui/SectionHeader';
import { ActionLink } from '../ui/Button';
import { EditorialReveal } from '../motion/MotionPrimitives';

type PreviewTab = 'projects' | 'messages' | 'invoices' | 'admin';

const PREVIEW_TABS: { id: PreviewTab; label: string; icon: typeof FolderKanban }[] = [
  { id: 'projects', label: 'پروژه و مایلستون‌ها', icon: FolderKanban },
  { id: 'messages', label: 'گفتگو و فایل‌ها', icon: MessageSquare },
  { id: 'invoices', label: 'فاکتور و پرداخت', icon: Receipt },
  { id: 'admin', label: 'صف مدیریت ACCESS', icon: Shield },
];

const SAMPLE_MILESTONES = [
  { id: 'm1', title: 'تثبیت اسکیمای D1 و قرارداد Workers', state: 'تکمیل‌شده', progress: 100 },
  { id: 'm2', title: 'پیاده‌سازی پورتال RTL و جریان فایل R2', state: 'در حال اجرا', progress: 72 },
  { id: 'm3', title: 'آزمون امنیتی و استقرار روی لبه', state: 'در انتظار', progress: 15 },
];

export function PlatformPreviewSection() {
  const [activeTab, setActiveTab] = useState<PreviewTab>('projects');
  const [selectedMilestoneId, setSelectedMilestoneId] = useState('m2');
  const prefersReduced = useReducedMotion();

  const selectedMilestone =
    SAMPLE_MILESTONES.find((m) => m.id === selectedMilestoneId) ?? SAMPLE_MILESTONES[0];

  return (
    <section
      id="platform-preview"
      className="relative border-b silver-hairline py-20 lg:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12">
        <EditorialReveal>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <SectionHeader
              index="۰۶"
              kicker="پیش‌نمایش پلتفرم کارفرما و مدیریت"
              title="تجربه واقعی پیگیری پروژه، ارتباط مستقیم و کنترل مالی"
              description="پیش از ورود به پرتال، ساختار بخش‌های کلیدی مرکز حساب کارفرما و پنل مدیریت را به‌صورت تعاملی بررسی کنید."
            />

            <div className="flex flex-wrap items-center gap-3">
              <ActionLink to="/dashboard" variant="primary" size="md">
                <span>باز کردن مرکز کارفرما</span>
                <ArrowUpLeft className="h-4 w-4" aria-hidden="true" />
              </ActionLink>
              <ActionLink to="/admin" variant="silver" size="md">
                <span>پنل مدیریت</span>
              </ActionLink>
            </div>
          </div>
        </EditorialReveal>

        {/* Interactive Workspace Showcase Frame */}
        <div className="rounded-3xl glass-panel-elevated overflow-hidden">
          {/* Mockup Window Chrome & Tab Switcher */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b silver-hairline bg-[#05070B]/80 px-5 sm:px-7 py-4">
            <div className="flex items-center gap-3">
              <span className="font-display-latin text-sm font-bold tracking-[0.14em] text-[#F1F5F9]">
                ACCESS PORTAL
              </span>
              <span className="text-xs text-[#8892A4]" aria-hidden="true">
                /
              </span>
              <span className="text-xs text-[#C4CCD8]">نمونه تعاملی محیط کاربری</span>
            </div>

            <div
              role="tablist"
              aria-label="تب‌های پیش‌نمایش پلتفرم"
              className="flex flex-wrap items-center gap-1.5"
            >
              {PREVIEW_TABS.map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveTab(tab.id)}
                    className={`inline-flex min-h-[38px] items-center gap-2 rounded-xl px-3.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                      active
                        ? 'bg-[#C6F432] text-[#05070B] font-semibold'
                        : 'bg-[#0F1522] text-[#9CA6B8] hover:text-[#F1F5F9]'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Interactive Viewport Body */}
          <div className="p-6 sm:p-8 lg:p-10 bg-[#070B13]/85">
            <AnimatePresence mode="wait">
              {activeTab === 'projects' && (
                <motion.div
                  key="projects"
                  initial={prefersReduced ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -8 }}
                  transition={{ duration: 0.2 }}
                  className="grid grid-cols-1 gap-6 lg:grid-cols-12"
                >
                  <div className="lg:col-span-7 space-y-3">
                    <p className="text-xs text-[#8892A4]">
                      برای بررسی جزئیات روی هر مایلستون کلیک کنید:
                    </p>
                    {SAMPLE_MILESTONES.map((ms) => {
                      const active = ms.id === selectedMilestone.id;
                      return (
                        <button
                          key={ms.id}
                          type="button"
                          onClick={() => setSelectedMilestoneId(ms.id)}
                          className={`w-full rounded-2xl p-4 sm:p-5 text-right transition-colors cursor-pointer ${
                            active
                              ? 'glass-luminous'
                              : 'glass-dashboard hover:border-[#C4CCD8]/35'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-3">
                            <span className="text-sm font-semibold text-[#F1F5F9]">
                              {ms.title}
                            </span>
                            <span className="font-mono text-xs text-[#C6F432] tabular-nums">
                              {ms.progress}%
                            </span>
                          </div>
                          <div className="mt-3 flex items-center justify-between gap-4">
                            <div className="h-1.5 flex-1 rounded-full bg-[#151D2E] overflow-hidden">
                              <div
                                style={{ width: `${ms.progress}%` }}
                                className="h-full bg-[#C6F432]"
                              />
                            </div>
                            <span className="text-[11px] text-[#9CA6B8] whitespace-nowrap">
                              {ms.state}
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  <div className="lg:col-span-5 rounded-2xl glass-metallic p-6 flex flex-col justify-between space-y-5">
                    <div className="space-y-3">
                      <p className="font-mono text-xs text-[#C6F432]">
                        PRJ-2026-014 · مایلستون انتخاب‌شده
                      </p>
                      <h3 className="text-lg font-bold text-[#F1F5F9]">
                        {selectedMilestone.title}
                      </h3>
                      <p className="text-xs sm:text-sm leading-7 text-[#9CA6B8]">
                        در پورتال مشتریان می‌توانید شرح دقیق تسک‌های این مرحله، لینک پیش‌نمایش و مستندات تأییدشده را رصد کنید.
                      </p>
                    </div>
                    <div className="border-t silver-hairline pt-4 flex items-center justify-between text-xs">
                      <span className="text-[#8892A4]">وضعیت فعلی:</span>
                      <span className="font-semibold text-[#C6F432]">
                        {selectedMilestone.state}
                      </span>
                    </div>
                  </div>
                </motion.div>
              )}

              {activeTab === 'messages' && (
                <motion.div
                  key="messages"
                  initial={prefersReduced ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -8 }}
                  transition={{ duration: 0.2 }}
                  className="grid grid-cols-1 gap-6 lg:grid-cols-12"
                >
                  <div className="lg:col-span-8 rounded-2xl glass-dashboard p-6 space-y-4">
                    <div className="flex items-center justify-between border-b silver-hairline pb-3">
                      <span className="text-sm font-semibold text-[#F1F5F9]">
                        رشته گفتگوی فنی پروژه PRJ-2026-014
                      </span>
                      <span className="font-mono text-xs text-[#8892A4]">R2 + D1 Sync</span>
                    </div>

                    <div className="space-y-3 text-sm">
                      <div className="rounded-2xl bg-[#05070B]/80 border silver-hairline p-4 space-y-1.5">
                        <p className="text-xs text-[#C6F432] font-semibold">
                          مهندس معمار ACCESS · ۱۰:۲۴
                        </p>
                        <p className="text-[#C4CCD8] leading-7">
                          سند ساختار جدول‌های D1 و مجوزهای آپلود امن فایل در R2 بارگذاری شد. لطفاً بخش دسترسی نقش‌ها را بررسی بفرمایید.
                        </p>
                      </div>
                      <div className="rounded-2xl bg-[#151D2E]/80 border silver-hairline-strong p-4 space-y-1.5">
                        <p className="text-xs text-[#F1F5F9] font-semibold">
                          نماینده کارفرما · ۱۱:۰۸
                        </p>
                        <p className="text-[#E6EBF2] leading-7">
                          بررسی شد و تأیید می‌شود؛ مرحله پیاده‌سازی پنل فاکتورها را شروع کنید.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="lg:col-span-4 rounded-2xl glass-smoked p-6 space-y-4">
                    <p className="text-xs font-semibold text-[#F1F5F9]">
                      فایل‌های پیوست امن (R2)
                    </p>
                    <ul className="space-y-2.5 text-xs text-[#C4CCD8]">
                      <li className="flex items-center justify-between border-b silver-hairline pb-2">
                        <span className="font-mono truncate" dir="ltr">
                          architecture-spec-v2.pdf
                        </span>
                        <span className="tabular-nums text-[#8892A4]">1.8 MB</span>
                      </li>
                      <li className="flex items-center justify-between border-b silver-hairline pb-2">
                        <span className="font-mono truncate" dir="ltr">
                          d1-schema-diagram.png
                        </span>
                        <span className="tabular-nums text-[#8892A4]">640 KB</span>
                      </li>
                    </ul>
                  </div>
                </motion.div>
              )}

              {activeTab === 'invoices' && (
                <motion.div
                  key="invoices"
                  initial={prefersReduced ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -8 }}
                  transition={{ duration: 0.2 }}
                  className="overflow-x-auto rounded-2xl glass-dashboard"
                >
                  <table className="w-full text-right text-sm">
                    <thead className="border-b silver-hairline text-xs text-[#8892A4]">
                      <tr>
                        <th className="py-3.5 px-5 font-medium">شماره فاکتور</th>
                        <th className="py-3.5 px-5 font-medium">شرح مرحله</th>
                        <th className="py-3.5 px-5 font-medium">مبلغ</th>
                        <th className="py-3.5 px-5 font-medium">وضعیت</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[rgba(196,204,216,0.08)]">
                      <tr>
                        <td className="py-3.5 px-5 font-mono text-xs text-[#C6F432] tabular-nums">
                          INV-1404-081
                        </td>
                        <td className="py-3.5 px-5 text-[#F1F5F9]">
                          پیش‌پرداخت فاز معماری و اسکیمای D1
                        </td>
                        <td className="py-3.5 px-5 tabular-nums text-[#E6EBF2]">
                          ۱۲۰,۰۰۰,۰۰۰ تومان
                        </td>
                        <td className="py-3.5 px-5 text-xs text-emerald-300">
                          پرداخت‌شده
                        </td>
                      </tr>
                      <tr>
                        <td className="py-3.5 px-5 font-mono text-xs text-[#C6F432] tabular-nums">
                          INV-1404-094
                        </td>
                        <td className="py-3.5 px-5 text-[#F1F5F9]">
                          تسویه تحویل پورتال کارفرما و API لبه
                        </td>
                        <td className="py-3.5 px-5 tabular-nums text-[#E6EBF2]">
                          ۱۸۰,۰۰۰,۰۰۰ تومان
                        </td>
                        <td className="py-3.5 px-5 text-xs text-amber-300">
                          در انتظار پرداخت
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </motion.div>
              )}

              {activeTab === 'admin' && (
                <motion.div
                  key="admin"
                  initial={prefersReduced ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -8 }}
                  transition={{ duration: 0.2 }}
                  className="grid grid-cols-1 gap-6 md:grid-cols-3"
                >
                  {[
                    {
                      label: 'صف بررسی پروژه‌های جدید',
                      value: '۳ درخواست در انتظار تأیید',
                      detail: 'تغییر وضعیت آنی بین ۷ مرحله استاندارد از دریافت تا تکمیل',
                    },
                    {
                      label: 'مدیریت خدمات و نمونه‌کارها',
                      value: 'به‌روزرسانی زنده کاتالوگ',
                      detail: 'تعریف سرویس‌های جدید، اقلام تحویلی و انتشار مطالعات موردی',
                    },
                    {
                      label: 'پایش فاکتورها، تیکت‌ها و تنظیمات',
                      value: 'کنترل متمرکز عملیات',
                      detail: 'صدور فاکتور، پاسخ تیکت‌های سازمانی و ارسال اعلان سراسری',
                    },
                  ].map((item) => (
                    <div key={item.label} className="rounded-2xl glass-smoked p-6 space-y-2.5">
                      <div className="flex items-center gap-2 text-[#C6F432]">
                        <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span className="text-xs font-semibold">{item.label}</span>
                      </div>
                      <p className="text-base font-bold text-[#F1F5F9]">{item.value}</p>
                      <p className="text-xs leading-6 text-[#9CA6B8]">{item.detail}</p>
                    </div>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}

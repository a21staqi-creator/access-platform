import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowUpLeft, Check } from 'lucide-react';
import { usePlatformStore } from '../context/PlatformStoreContext';
import { ServiceCategory } from '../types/domain';
import { SectionHeader } from '../components/ui/SectionHeader';
import { ActionLink } from '../components/ui/Button';
import { EditorialReveal } from '../components/motion/MotionPrimitives';

const CATEGORY_FILTERS: { id: 'all' | ServiceCategory; label: string }[] = [
  { id: 'all', label: 'همه حوزه‌ها' },
  { id: ServiceCategory.CLOUD_EDGE, label: 'معماری ابری و لبه' },
  { id: ServiceCategory.WEB_PLATFORM, label: 'پلتفرم‌های وب' },
  { id: ServiceCategory.AI_DATA, label: 'هوش مصنوعی و داده' },
  { id: ServiceCategory.SECURITY_INFRA, label: 'امنیت و زیرساخت' },
];

const ENGAGEMENT_MODELS = [
  {
    audience: 'برای تیم‌های در حال راه‌اندازی محصول',
    title: 'اسپرینت معماری و نمونه اولیه عملیاتی',
    cadence: '۴ تا ۶ هفته · قرارداد با محدوده مشخص',
    scope: 'طراحی اسکیمای داده، ساخت هسته API روی لبه، رابط کاربری اصلی و مستندات تحویل.',
  },
  {
    audience: 'برای سازمان‌های در حال مقیاس‌دهی',
    title: 'توسعه کامل پلتفرم و بازمهندسی سیستم',
    cadence: '۲ تا ۴ ماه · تحویل مرحله‌ای دوهفته‌ای',
    scope: 'مهاجرت بدون توقف، داشبوردهای کارفرما و مدیریت، آزمون بار و استقرار خودکار.',
  },
  {
    audience: 'برای زیرساخت‌های حساس و مالی',
    title: 'ممیزی امنیتی و مشاوره معماری مداوم',
    cadence: 'همکاری فصلی · SLA تعریف‌شده',
    scope: 'بازبینی کد، سخت‌سازی نشست‌های کاربری، بهینه‌سازی کوئری‌های D1 و پایش پایداری.',
  },
];

export function ServicesPage() {
  const [selectedCategory, setSelectedCategory] = useState<'all' | ServiceCategory>('all');
  const { services } = usePlatformStore();
  const prefersReduced = useReducedMotion();

  const filteredServices = useMemo(() => {
    const activeServices = services.filter((s) => s.isActive);
    if (selectedCategory === 'all') return activeServices;
    return activeServices.filter((s) => s.category === selectedCategory);
  }, [services, selectedCategory]);

  return (
    <div>
      {/* Page Header */}
      <section className="border-b silver-hairline py-16 lg:py-22">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
          <SectionHeader
            index="۰۱"
            kicker="خدمات مهندسی ACCESS"
            title="طراحی، پیاده‌سازی و پایدارسازی سیستم‌های نرم‌افزاری مدرن"
            description="هر سرویس با خروجی‌های فنی مشخص، کد مالکیت‌شده توسط کارفرما و زمان‌بندی شفاف ارائه می‌شود."
          />

          {/* Interactive Segmented Category Filter */}
          <div
            role="group"
            aria-label="فیلتر دسته‌بندی خدمات"
            className="inline-flex flex-wrap items-center gap-1.5 rounded-2xl glass-smoked p-1.5"
          >
            {CATEGORY_FILTERS.map((filter) => {
              const active = selectedCategory === filter.id;
              return (
                <button
                  key={filter.id}
                  type="button"
                  onClick={() => setSelectedCategory(filter.id)}
                  className={`relative min-h-[40px] rounded-xl px-4 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active ? 'text-[#05070B] font-semibold' : 'text-[#9CA6B8] hover:text-[#F1F5F9]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId={prefersReduced ? undefined : 'services-filter-active'}
                      transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                      className="absolute inset-0 rounded-xl bg-[#C6F432]"
                    />
                  )}
                  <span className="relative z-10">{filter.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Services Grid */}
      <section className="border-b silver-hairline bg-[#070B13]/75 py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 grid grid-cols-1 gap-6 md:grid-cols-2">
          {filteredServices.map((service, idx) => (
            <EditorialReveal key={service.id} delay={idx * 0.05}>
              <article
                className={`h-full flex flex-col justify-between rounded-3xl p-7 sm:p-9 transition-colors ${
                  service.isFeatured
                    ? 'glass-metallic hover:border-[#C6F432]/40'
                    : 'glass-smoked hover:border-[#C4CCD8]/35'
                }`}
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-4 text-xs text-[#8892A4]">
                    <span>
                      <span className="tabular-nums text-[#C6F432] font-semibold">
                        {service.indexLabel}.
                      </span>{' '}
                      {service.categoryLabel}
                    </span>
                    <span className="tabular-nums">زمان تخمینی: {service.typicalTimeline}</span>
                  </div>

                  <div>
                    <h2 className="text-xl sm:text-2xl font-bold text-[#F1F5F9]">
                      <Link
                        to={`/services/${service.slug}`}
                        className="hover:text-[#C6F432] transition-colors"
                      >
                        {service.title}
                      </Link>
                    </h2>
                    <p className="mt-1.5 text-sm text-[#C4CCD8]">{service.subtitle}</p>
                  </div>

                  <p className="text-sm leading-8 text-[#9CA6B8]">{service.description}</p>

                  <div className="pt-2">
                    <p className="text-xs font-semibold text-[#F1F5F9] mb-3">
                      اقلام تحویلی کلیدی
                    </p>
                    <ul className="space-y-2.5">
                      {service.deliverables.slice(0, 4).map((item) => (
                        <li
                          key={item}
                          className="flex items-start gap-2.5 text-xs sm:text-sm text-[#C4CCD8] leading-6"
                        >
                          <Check
                            className="mt-1 h-4 w-4 shrink-0 text-[#C6F432]"
                            aria-hidden="true"
                          />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="mt-8 pt-6 border-t silver-hairline flex flex-wrap items-center justify-between gap-4">
                  <Link
                    to={`/services/${service.slug}`}
                    className="text-xs font-semibold text-[#C4CCD8] hover:text-[#C6F432] transition-colors"
                  >
                    مشاهده جزئیات کامل سرویس
                  </Link>

                  <ActionLink
                    to={`/request?service=${service.slug}`}
                    variant="silver"
                    size="sm"
                  >
                    <span>درخواست این سرویس</span>
                    <ArrowUpLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  </ActionLink>
                </div>
              </article>
            </EditorialReveal>
          ))}
        </div>
      </section>

      {/* Engagement Models */}
      <section className="py-16 lg:py-22">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-10">
          <SectionHeader
            index="۰۲"
            kicker="مدل‌های همکاری"
            title="ساختار شفاف قرارداد و تحویل مرحله‌ای"
            description="هر مدل همکاری متناسب با بلوغ فنی پروژه و سرعت مورد نیاز تیم شما تنظیم می‌شود."
          />

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            {ENGAGEMENT_MODELS.map((model) => (
              <div
                key={model.title}
                className="flex flex-col justify-between rounded-3xl glass-frosted p-7 sm:p-8 space-y-5"
              >
                <div className="space-y-3">
                  <p className="text-xs font-semibold text-[#C6F432]">{model.audience}</p>
                  <h3 className="text-lg font-bold text-[#F1F5F9]">{model.title}</h3>
                  <p className="text-xs text-[#8892A4] tabular-nums">{model.cadence}</p>
                  <p className="text-sm leading-7 text-[#9CA6B8] pt-2">{model.scope}</p>
                </div>

                <div className="pt-4 border-t silver-hairline">
                  <ActionLink to="/request" variant="ghost" size="sm" className="px-0">
                    <span>شروع گفتگو درباره این مدل</span>
                    <ArrowUpLeft className="h-4 w-4" aria-hidden="true" />
                  </ActionLink>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

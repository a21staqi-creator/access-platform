import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'motion/react';
import { Search, ArrowUpLeft } from 'lucide-react';
import { usePlatformStore } from '../context/PlatformStoreContext';
import { ServiceCategory } from '../types/domain';
import { SectionHeader } from '../components/ui/SectionHeader';
import { MediaFrame } from '../components/ui/MediaFrame';
import { ActionLink } from '../components/ui/Button';
import { EditorialReveal } from '../components/motion/MotionPrimitives';

const FILTERS: { id: 'all' | ServiceCategory; label: string }[] = [
  { id: 'all', label: 'همه پروژه‌ها' },
  { id: ServiceCategory.CLOUD_EDGE, label: 'ابری و لبه' },
  { id: ServiceCategory.WEB_PLATFORM, label: 'پلتفرم وب' },
  { id: ServiceCategory.AI_DATA, label: 'داده و هوش مصنوعی' },
  { id: ServiceCategory.SECURITY_INFRA, label: 'امنیت' },
];

export function PortfolioPage() {
  const [activeFilter, setActiveFilter] = useState<'all' | ServiceCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const { portfolio } = usePlatformStore();
  const prefersReduced = useReducedMotion();

  const filteredProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return portfolio.filter((project) => {
      const matchesCategory =
        activeFilter === 'all' || project.category === activeFilter;
      const matchesQuery =
        !q ||
        project.title.toLowerCase().includes(q) ||
        project.clientName.toLowerCase().includes(q) ||
        project.sector.toLowerCase().includes(q) ||
        project.stack.some((item) => item.toLowerCase().includes(q));
      return matchesCategory && matchesQuery;
    });
  }, [portfolio, activeFilter, searchQuery]);

  return (
    <div>
      {/* Header & Controls */}
      <section className="border-b silver-hairline py-16 lg:py-22">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
          <SectionHeader
            index="۰۱"
            kicker="نمونه‌کارها و مطالعات موردی"
            title="نمونه‌های عملی، محصولات و تجربه‌های توسعه"
            description="در این بخش محصولات داخلی و تجربه‌های عملی معرفی می‌شوند؛ وضعیت توسعه هر مورد و فناوری‌های استفاده‌شده شفاف درج شده است."
          />

          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div
              role="group"
              aria-label="فیلتر دسته‌بندی نمونه‌کارها"
              className="inline-flex flex-wrap items-center gap-1.5 rounded-2xl glass-smoked p-1.5"
            >
              {FILTERS.map((filter) => {
                const active = activeFilter === filter.id;
                return (
                  <button
                    key={filter.id}
                    type="button"
                    onClick={() => setActiveFilter(filter.id)}
                    className={`relative min-h-[40px] rounded-xl px-4 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active ? 'text-[#05070B] font-semibold' : 'text-[#9CA6B8] hover:text-[#F1F5F9]'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId={prefersReduced ? undefined : 'portfolio-filter-active'}
                        transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                        className="absolute inset-0 rounded-xl bg-[#C6F432]"
                      />
                    )}
                    <span className="relative z-10">{filter.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="relative w-full lg:w-80">
              <Search
                className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8892A4]"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="جستجو بر اساس صنعت، عنوان یا فناوری..."
                aria-label="جستجوی نمونه‌کار"
                className="h-11 w-full rounded-xl border silver-hairline bg-[#090D16]/85 pr-10 pl-4 text-sm text-[#F1F5F9] placeholder:text-[#8892A4] focus:border-[#C6F432] focus:outline-none"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Asymmetric Bento Showcase */}
      <section className="py-16 lg:py-20 bg-[#070B13]/75 border-b silver-hairline">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {filteredProjects.length === 0 ? (
            <div className="rounded-3xl glass-smoked p-12 text-center space-y-4">
              <p className="text-base font-semibold text-[#F1F5F9]">
                پروژه‌ای با این فیلتر یا عبارت جستجو یافت نشد.
              </p>
              <button
                type="button"
                onClick={() => {
                  setActiveFilter('all');
                  setSearchQuery('');
                }}
                className="inline-flex min-h-[40px] items-center rounded-xl border silver-hairline px-4 text-xs font-medium text-[#C6F432] hover:bg-[#151D2E] cursor-pointer"
              >
                بازنشانی فیلترها
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              {filteredProjects.map((project, idx) => {
                const colSpan =
                  project.featuredSpan === 'wide' ? 'lg:col-span-7' : 'lg:col-span-5';
                return (
                  <EditorialReveal key={project.id} delay={idx * 0.05} className={colSpan}>
                    <article
                      className={`h-full group flex flex-col justify-between rounded-3xl overflow-hidden transition-colors ${
                        project.featuredSpan === 'wide'
                          ? 'glass-metallic hover:border-[#C6F432]/40'
                          : 'glass-smoked hover:border-[#C4CCD8]/35'
                      }`}
                    >
                      <div>
                        <Link to={`/portfolio/${project.slug}`} className="block">
                          <MediaFrame
                            src={project.imageUrl}
                            alt={project.imageAlt}
                            title={project.title}
                            aspectClass="aspect-[16/10]"
                            className="border-0 border-b silver-hairline"
                          />
                        </Link>
                        <div className="p-6 sm:p-7 space-y-3">
                          <div className="flex flex-wrap items-center gap-2 text-xs text-[#8892A4]">
                            <span>{project.categoryLabel}</span>
                            <span aria-hidden="true">·</span>
                            <span>{project.clientName}</span>
                            <span aria-hidden="true">·</span>
                            <span className="tabular-nums">{project.year}</span>
                          </div>
                          <h2 className="text-xl font-bold text-[#F1F5F9]">
                            <Link
                              to={`/portfolio/${project.slug}`}
                              className="hover:text-[#C6F432] transition-colors"
                            >
                              {project.title}
                            </Link>
                          </h2>
                          <p className="text-sm leading-7 text-[#9CA6B8]">
                            {project.summary}
                          </p>
                        </div>
                      </div>

                      <div className="px-6 sm:px-7 pb-6 pt-4 border-t silver-hairline flex flex-wrap items-center justify-between gap-4">
                        <div>
                          <p className="text-sm font-semibold text-[#C6F432]">
                            {project.outcomeMetric}
                          </p>
                          <p className="text-xs text-[#8892A4] mt-0.5">
                            {project.outcomeContext}
                          </p>
                        </div>

                        <ActionLink
                          to={`/portfolio/${project.slug}`}
                          variant="silver"
                          size="sm"
                        >
                          <span>مشاهده مطالعه موردی</span>
                          <ArrowUpLeft className="h-3.5 w-3.5" aria-hidden="true" />
                        </ActionLink>
                      </div>
                    </article>
                  </EditorialReveal>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl glass-frosted p-7 sm:p-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
            <div className="space-y-2">
              <h2 className="text-xl sm:text-2xl font-bold text-[#F1F5F9]">
                به دنبال راه‌حل اختصاصی برای چالش فنی سازمان خود هستید؟
              </h2>
              <p className="text-sm text-[#9CA6B8]">
                مشخصات پروژه را ارسال کنید تا جلسه بررسی معماری تنظیم شود.
              </p>
            </div>
            <ActionLink to="/request" variant="primary" size="md">
              <span>ثبت درخواست پروژه</span>
              <ArrowUpLeft className="h-4 w-4" aria-hidden="true" />
            </ActionLink>
          </div>
        </div>
      </section>
    </div>
  );
}

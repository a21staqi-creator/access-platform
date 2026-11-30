import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowUpLeft, Check, Clock, Layers } from 'lucide-react';
import { usePlatformStore } from '../../context/PlatformStoreContext';
import { SectionHeader } from '../ui/SectionHeader';
import { ActionLink } from '../ui/Button';
import { EditorialReveal } from '../motion/MotionPrimitives';

export function ServicesExplorerSection() {
  const { services } = usePlatformStore();
  const activeServices = services.filter((s) => s.isActive);
  const [selectedSlug, setSelectedSlug] = useState<string>(
    activeServices[0]?.slug ?? ''
  );
  const prefersReduced = useReducedMotion();

  const selectedService =
    activeServices.find((s) => s.slug === selectedSlug) ?? activeServices[0];

  if (!selectedService) return null;

  return (
    <section
      id="services-explorer"
      className="relative border-b silver-hairline py-20 lg:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12">
        <EditorialReveal>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <SectionHeader
              index="۰۲"
              kicker="کاوشگر خدمات مهندسی"
              title="انتخاب حوزه تخصصی و بررسی معماری تحویل"
              description="هر سرویس در ACCESS یک محصول مهندسی کامل با اسکیمای داده، مستندات فنی و مسیر نگهداری بلندمدت است."
            />
            <ActionLink to="/services" variant="silver" size="md">
              <span>فهرست کامل خدمات</span>
              <ArrowUpLeft className="h-4 w-4" aria-hidden="true" />
            </ActionLink>
          </div>
        </EditorialReveal>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
          {/* Interactive Service Selector Rail */}
          <div
            role="tablist"
            aria-label="فهرست انتخاب خدمات ACCESS"
            className="lg:col-span-5 flex flex-col gap-3"
          >
            {activeServices.map((service) => {
              const isSelected = service.slug === selectedService.slug;
              return (
                <button
                  key={service.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setSelectedSlug(service.slug)}
                  className={`group relative flex items-start justify-between gap-4 rounded-2xl p-5 text-right transition-all duration-200 cursor-pointer ${
                    isSelected
                      ? 'glass-luminous text-[#F1F5F9]'
                      : 'glass-smoked text-[#9CA6B8] hover:text-[#F1F5F9] hover:border-[#C4CCD8]/30'
                  }`}
                >
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex items-center gap-2 text-xs">
                      <span
                        className={`font-mono font-semibold tabular-nums ${
                          isSelected ? 'text-[#C6F432]' : 'text-[#8892A4]'
                        }`}
                      >
                        {service.indexLabel}
                      </span>
                      <span aria-hidden="true" className="text-[#8892A4]">
                        /
                      </span>
                      <span className="text-[#8892A4]">{service.categoryLabel}</span>
                    </div>
                    <h3 className="text-base sm:text-lg font-bold leading-snug">
                      {service.title}
                    </h3>
                    <p className="text-xs text-[#8892A4] line-clamp-1">
                      {service.subtitle}
                    </p>
                  </div>

                  <ArrowUpLeft
                    className={`h-4 w-4 shrink-0 mt-1 transition-transform duration-150 ${
                      isSelected
                        ? 'text-[#C6F432] translate-x-[-2px] translate-y-[-2px]'
                        : 'text-[#8892A4] group-hover:text-[#C4CCD8]'
                    }`}
                    aria-hidden="true"
                  />
                </button>
              );
            })}
          </div>

          {/* Interactive Service Spotlight Stage */}
          <div className="lg:col-span-7">
            <AnimatePresence mode="wait">
              <motion.div
                key={selectedService.slug}
                initial={prefersReduced ? false : { opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={prefersReduced ? { opacity: 0 } : { opacity: 0, x: 12 }}
                transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                className="rounded-3xl glass-frosted p-7 sm:p-10 space-y-7"
              >
                <div className="flex flex-wrap items-center justify-between gap-4 border-b silver-hairline pb-5">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#8892A4]">
                    <span className="font-mono text-[#C6F432] tabular-nums">
                      {selectedService.indexLabel}.
                    </span>
                    <span className="text-[#C4CCD8]">{selectedService.categoryLabel}</span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1 tabular-nums">
                      <Clock className="h-3.5 w-3.5 text-[#8892A4]" aria-hidden="true" />
                      {selectedService.typicalTimeline}
                    </span>
                  </div>
                  <span className="font-mono text-xs text-[#C6F432] tabular-nums">
                    {selectedService.startingBudget}
                  </span>
                </div>

                <div className="space-y-3">
                  <h3 className="text-2xl sm:text-3xl font-extrabold text-[#F1F5F9] leading-snug">
                    {selectedService.title}
                  </h3>
                  <p className="text-sm sm:text-base text-[#C4CCD8] leading-7">
                    {selectedService.subtitle}
                  </p>
                  <p className="text-sm leading-8 text-[#9CA6B8]">
                    {selectedService.description}
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 border-t silver-hairline pt-6">
                  <div className="space-y-3">
                    <p className="text-xs font-semibold text-[#F1F5F9]">
                      اقلام تحویلی کلیدی
                    </p>
                    <ul className="space-y-2.5">
                      {selectedService.deliverables.map((item) => (
                        <li
                          key={item}
                          className="flex items-start gap-2.5 text-xs sm:text-sm text-[#C4CCD8] leading-6"
                        >
                          <Check
                            className="h-4 w-4 shrink-0 text-[#C6F432] mt-1"
                            aria-hidden="true"
                          />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="space-y-4">
                    <div className="space-y-2">
                      <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#F1F5F9]">
                        <Layers className="h-3.5 w-3.5 text-[#C6F432]" aria-hidden="true" />
                        <span>پشته و معماری پیشنهادی</span>
                      </p>
                      <p className="text-xs leading-6 text-[#9CA6B8]">
                        {selectedService.architectureOverview}
                      </p>
                    </div>

                    <div className="pt-2 border-t silver-hairline">
                      <p className="text-[11px] text-[#8892A4] mb-1.5">فناوری‌های اصلی:</p>
                      <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-[#E6EBF2]">
                        {selectedService.architectureStack.map((tech, idx) => (
                          <span key={tech}>
                            {tech}
                            {idx < selectedService.architectureStack.length - 1 ? ' ·' : ''}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 border-t silver-hairline pt-6">
                  <Link
                    to={`/services/${selectedService.slug}`}
                    className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#F1F5F9] hover:text-[#C6F432] transition-colors"
                  >
                    <span>مطالعه کامل صفحه سرویس</span>
                    <ArrowUpLeft className="h-4 w-4" aria-hidden="true" />
                  </Link>

                  <ActionLink
                    to={`/request?service=${selectedService.slug}`}
                    variant="primary"
                    size="md"
                  >
                    <span>ثبت درخواست این سرویس</span>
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

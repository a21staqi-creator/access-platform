import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpLeft } from 'lucide-react';
import { usePlatformStore } from '../../context/PlatformStoreContext';
import { SectionHeader } from '../ui/SectionHeader';
import { MediaFrame } from '../ui/MediaFrame';
import { ActionLink } from '../ui/Button';
import { EditorialReveal } from '../motion/MotionPrimitives';

export function ProjectShowcaseSection() {
  const { portfolio } = usePlatformStore();
  const featuredProjects = portfolio.slice(0, 3);
  const [focusedProjectId, setFocusedProjectId] = useState<string>(
    featuredProjects[0]?.id ?? ''
  );

  if (featuredProjects.length === 0) return null;

  const leadProject = featuredProjects[0];
  const secondaryProjects = featuredProjects.slice(1);
  const activeInspect =
    featuredProjects.find((p) => p.id === focusedProjectId) ?? leadProject;

  return (
    <section
      id="showcase"
      className="relative border-b silver-hairline py-20 lg:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12">
        <EditorialReveal>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <SectionHeader
              index="۰۴"
              kicker="نمایشگاه پروژه‌های مهندسی"
              title="محصولات و تجربه‌های عملی در اکوسیستم ACCESS"
              description="هر مورد با وضعیت واقعی پروژه، چالش، تصمیم‌های فنی و محدوده پیاده‌سازی معرفی می‌شود؛ بدون آمار یا مشتری ساختگی."
            />
            <ActionLink to="/portfolio" variant="silver" size="md">
              <span>آرشیو کامل نمونه‌کارها</span>
              <ArrowUpLeft className="h-4 w-4" aria-hidden="true" />
            </ActionLink>
          </div>
        </EditorialReveal>

        {/* Asymmetric Editorial Grid */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Wide Lead Study */}
          <EditorialReveal className="lg:col-span-7">
            <article className="group h-full flex flex-col justify-between rounded-3xl glass-metallic overflow-hidden hover:border-[#C6F432]/40 transition-colors">
              <div>
                <Link to={`/portfolio/${leadProject.slug}`} className="block">
                  <MediaFrame
                    src={leadProject.imageUrl}
                    alt={leadProject.imageAlt}
                    title={leadProject.title}
                    aspectClass="aspect-[16/10]"
                    className="border-0 border-b silver-hairline"
                  />
                </Link>

                <div className="p-7 sm:p-8 space-y-4">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#8892A4]">
                    <span className="text-[#C6F432] font-semibold">پروژه شاخص</span>
                    <span aria-hidden="true">·</span>
                    <span>{leadProject.sector}</span>
                    <span aria-hidden="true">·</span>
                    <span>{leadProject.clientName}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{leadProject.year}</span>
                  </div>

                  <h3 className="text-2xl font-bold text-[#F1F5F9] leading-snug">
                    <Link
                      to={`/portfolio/${leadProject.slug}`}
                      className="hover:text-[#C6F432] transition-colors"
                    >
                      {leadProject.title}
                    </Link>
                  </h3>

                  <p className="text-sm sm:text-base leading-8 text-[#9CA6B8]">
                    {leadProject.summary}
                  </p>
                </div>
              </div>

              <div className="px-7 sm:px-8 pb-7 pt-5 border-t silver-hairline flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-base font-bold text-[#C6F432]">
                    {leadProject.outcomeMetric}
                  </p>
                  <p className="text-xs text-[#8892A4] mt-0.5">
                    {leadProject.outcomeContext}
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setFocusedProjectId(leadProject.id)}
                    className="min-h-[40px] rounded-xl border silver-hairline px-3.5 text-xs text-[#C4CCD8] hover:border-[#C6F432]/60 hover:text-[#F1F5F9] transition-colors cursor-pointer"
                  >
                    پیش‌نمایش معماری
                  </button>
                  <ActionLink
                    to={`/portfolio/${leadProject.slug}`}
                    variant="primary"
                    size="sm"
                  >
                    <span>مطالعه موردی</span>
                    <ArrowUpLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  </ActionLink>
                </div>
              </div>
            </article>
          </EditorialReveal>

          {/* Secondary Stacked Studies */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            {secondaryProjects.map((project, idx) => (
              <EditorialReveal key={project.id} delay={idx * 0.08} className="flex-1">
                <article className="h-full flex flex-col justify-between rounded-3xl glass-smoked overflow-hidden hover:border-[#C4CCD8]/35 transition-colors">
                  <div className="grid grid-cols-1 sm:grid-cols-12">
                    <Link
                      to={`/portfolio/${project.slug}`}
                      className="sm:col-span-5 block"
                    >
                      <MediaFrame
                        src={project.imageUrl}
                        alt={project.imageAlt}
                        title={project.title}
                        aspectClass="aspect-[4/3] sm:h-full sm:aspect-auto"
                        className="border-0 sm:border-l silver-hairline h-full"
                      />
                    </Link>

                    <div className="sm:col-span-7 p-6 flex flex-col justify-between space-y-4">
                      <div className="space-y-2">
                        <div className="flex items-center gap-2 text-xs text-[#8892A4]">
                          <span>{project.sector}</span>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">{project.year}</span>
                        </div>
                        <h3 className="text-lg font-bold text-[#F1F5F9] leading-snug">
                          <Link
                            to={`/portfolio/${project.slug}`}
                            className="hover:text-[#C6F432] transition-colors"
                          >
                            {project.title}
                          </Link>
                        </h3>
                        <p className="text-xs leading-6 text-[#9CA6B8] line-clamp-3">
                          {project.summary}
                        </p>
                      </div>

                      <div className="pt-3 border-t silver-hairline flex flex-wrap items-center justify-between gap-2">
                        <p className="text-xs font-semibold text-[#C6F432]">
                          {project.outcomeMetric}
                        </p>
                        <button
                          type="button"
                          onClick={() => setFocusedProjectId(project.id)}
                          className="text-xs text-[#C4CCD8] hover:text-[#C6F432] cursor-pointer"
                        >
                          بازبینی سریع
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              </EditorialReveal>
            ))}
          </div>
        </div>

        {/* Interactive Quick Architecture Strip */}
        <div className="rounded-3xl glass-frosted p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#8892A4]">
              <span className="text-[#C6F432] font-semibold">بازبینی معماری</span>
              <span aria-hidden="true">·</span>
              <span className="text-[#F1F5F9]">{activeInspect.title}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">مدت اجرا: {activeInspect.duration}</span>
            </div>
            <p className="text-sm leading-7 text-[#C4CCD8]">
              {activeInspect.architecture}
            </p>
            <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-[#8892A4] pt-1">
              {activeInspect.stack.map((tech, idx) => (
                <span key={tech}>
                  {tech}
                  {idx < activeInspect.stack.length - 1 ? ' ·' : ''}
                </span>
              ))}
            </div>
          </div>

          <ActionLink
            to={`/portfolio/${activeInspect.slug}`}
            variant="metallic"
            size="md"
          >
            <span>باز کردن مطالعه موردی کامل</span>
            <ArrowUpLeft className="h-4 w-4" aria-hidden="true" />
          </ActionLink>
        </div>
      </div>
    </section>
  );
}

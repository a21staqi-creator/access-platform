import { useParams, Link } from 'react-router-dom';
import { ArrowRight, ArrowUpLeft, CheckCircle2 } from 'lucide-react';
import { usePlatformStore } from '../context/PlatformStoreContext';
import { MediaFrame } from '../components/ui/MediaFrame';
import { ActionLink } from '../components/ui/Button';

export function ProjectDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { portfolio } = usePlatformStore();

  const project = portfolio.find((p) => p.slug === slug);

  if (!project) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-24 text-center space-y-5">
        <h1 className="text-2xl font-bold text-[#F1F5F9]">پروژه مورد نظر یافت نشد</h1>
        <p className="text-sm text-[#9CA6B8]">
          لطفاً از آرشیو نمونه‌کارهای ACCESS یکی از مطالعات موردی موجود را انتخاب کنید.
        </p>
        <ActionLink to="/portfolio" variant="primary" size="md">
          بازگشت به نمونه‌کارها
        </ActionLink>
      </div>
    );
  }

  const relatedProjects = portfolio
    .filter((p) => p.id !== project.id)
    .slice(0, 2);

  return (
    <div className="py-14 lg:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 space-y-12">
        <div>
          <Link
            to="/portfolio"
            className="inline-flex items-center gap-2 text-xs text-[#9CA6B8] hover:text-[#C6F432] transition-colors"
          >
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
            <span>بازگشت به آرشیو نمونه‌کارها</span>
          </Link>
        </div>

        {/* Header */}
        <section className="space-y-6">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#8892A4]">
            <span>{project.categoryLabel}</span>
            <span aria-hidden="true">·</span>
            <span>{project.clientName}</span>
            <span aria-hidden="true">·</span>
            <span>{project.sector}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{project.year}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">مدت اجرا: {project.duration}</span>
          </div>

          <h1 className="text-2xl sm:text-4xl font-extrabold text-[#F1F5F9] leading-tight">
            {project.title}
          </h1>

          <p className="text-base sm:text-lg text-[#9CA6B8] leading-8 max-w-3xl">
            {project.summary}
          </p>
        </section>

        {/* Main Media */}
        <MediaFrame
          src={project.imageUrl}
          alt={project.imageAlt}
          title={project.title}
          aspectClass="aspect-[16/9]"
          className="rounded-3xl"
          priority
        />

        {/* Outcome & Case Study Deep Dive */}
        <section className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-4 lg:sticky lg:top-24 rounded-3xl glass-metallic p-7 space-y-4">
            <p className="text-xs text-[#8892A4]">دستاورد اندازه‌گیری‌شده</p>
            <p className="text-xl font-bold text-[#C6F432] leading-snug">
              {project.outcomeMetric}
            </p>
            <p className="text-xs leading-6 text-[#C4CCD8]">{project.outcomeContext}</p>

            <div className="border-t silver-hairline pt-4">
              <p className="text-xs text-[#8892A4] mb-2">پشته فناوری:</p>
              <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-[#F1F5F9]">
                {project.stack.map((tech, idx) => (
                  <span key={tech}>
                    {tech}
                    {idx < project.stack.length - 1 ? ' ·' : ''}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="lg:col-span-8 rounded-3xl glass-smoked p-7 sm:p-9 space-y-8">
            <div className="space-y-2">
              <h2 className="text-lg font-bold text-[#F1F5F9]">چالش اولیه سیستم</h2>
              <p className="text-sm sm:text-base leading-8 text-[#9CA6B8]">
                {project.challenge}
              </p>
            </div>

            <div className="border-t silver-hairline pt-6 space-y-2">
              <h2 className="text-lg font-bold text-[#F1F5F9]">معماری راه‌حل ACCESS</h2>
              <p className="text-sm sm:text-base leading-8 text-[#9CA6B8]">
                {project.architecture}
              </p>
            </div>

            <div className="border-t silver-hairline pt-6 space-y-3">
              <h2 className="text-lg font-bold text-[#F1F5F9]">نکات برجسته پیاده‌سازی</h2>
              <ul className="space-y-2.5">
                {project.executionHighlights.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2.5 text-sm text-[#C4CCD8] leading-7"
                  >
                    <CheckCircle2
                      className="h-4 w-4 shrink-0 text-[#C6F432] mt-1.5"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* CTA & Related */}
        <section className="rounded-3xl glass-luminous p-7 sm:p-9 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="space-y-1.5">
            <h2 className="text-lg sm:text-xl font-bold text-[#F1F5F9]">
              نیازمند معماری مشابه در سازمان خود هستید؟
            </h2>
            <p className="text-sm text-[#9CA6B8]">
              درخواست خود را با اشاره به این پروژه ثبت کنید.
            </p>
          </div>
          <ActionLink to={`/request?service=${project.category}`} variant="primary" size="md">
            <span>درخواست پروژه مشابه</span>
            <ArrowUpLeft className="h-4 w-4" aria-hidden="true" />
          </ActionLink>
        </section>

        {relatedProjects.length > 0 && (
          <section className="space-y-6 pt-4">
            <h2 className="text-xl font-bold text-[#F1F5F9]">سایر مطالعات موردی</h2>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {relatedProjects.map((rel) => (
                <Link
                  key={rel.id}
                  to={`/portfolio/${rel.slug}`}
                  className="rounded-2xl glass-frosted p-6 hover:border-[#C4CCD8]/35 transition-colors space-y-2"
                >
                  <p className="text-xs text-[#8892A4]">
                    {rel.categoryLabel} · {rel.year}
                  </p>
                  <h3 className="text-base font-bold text-[#F1F5F9]">{rel.title}</h3>
                  <p className="text-xs text-[#C6F432]">{rel.outcomeMetric}</p>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

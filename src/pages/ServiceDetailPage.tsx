import { useParams, Link } from 'react-router-dom';
import { ArrowRight, ArrowUpLeft, CheckCircle2 } from 'lucide-react';
import { usePlatformStore } from '../context/PlatformStoreContext';
import { ActionLink } from '../components/ui/Button';

export function ServiceDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { services } = usePlatformStore();

  const service = services.find((s) => s.slug === slug);

  if (!service) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-24 text-center space-y-5">
        <h1 className="text-2xl font-bold text-[#F1F5F9]">سرویس مورد نظر یافت نشد</h1>
        <p className="text-sm text-[#9CA6B8]">
          لطفاً از فهرست خدمات مهندسی ACCESS یکی از حوزه‌های فعال را انتخاب کنید.
        </p>
        <ActionLink to="/services" variant="primary" size="md">
          بازگشت به فهرست خدمات
        </ActionLink>
      </div>
    );
  }

  return (
    <div className="py-14 lg:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 space-y-12">
        <div>
          <Link
            to="/services"
            className="inline-flex items-center gap-2 text-xs text-[#9CA6B8] hover:text-[#C6F432] transition-colors"
          >
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
            <span>بازگشت به تمام خدمات</span>
          </Link>
        </div>

        {/* Hero Summary Panel */}
        <section className="rounded-3xl glass-luminous p-8 sm:p-11 space-y-6">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#8892A4]">
            <span className="tabular-nums font-semibold text-[#C6F432]">
              {service.indexLabel}.
            </span>
            <span>{service.categoryLabel}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{service.typicalTimeline}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{service.startingBudget}</span>
          </div>

          <h1 className="text-2xl sm:text-4xl font-extrabold text-[#F1F5F9] leading-tight">
            {service.title}
          </h1>

          <p className="text-base sm:text-lg text-[#C4CCD8] leading-8 max-w-3xl">
            {service.subtitle}
          </p>

          <p className="text-sm sm:text-base text-[#9CA6B8] leading-8 max-w-3xl">
            {service.description}
          </p>

          <div className="pt-2 flex flex-wrap items-center gap-4">
            <ActionLink to={`/request?service=${service.slug}`} variant="primary" size="lg">
              <span>سفارش و برآورد این سرویس</span>
              <ArrowUpLeft className="h-4 w-4" aria-hidden="true" />
            </ActionLink>
            <ActionLink to="/contact" variant="metallic" size="lg">
              <span>مشاوره تخصصی رایگان</span>
            </ActionLink>
          </div>
        </section>

        {/* Architecture & Deliverables */}
        <section className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7 rounded-3xl glass-smoked p-7 sm:p-8 space-y-5">
            <h2 className="text-xl font-bold text-[#F1F5F9]">معماری فنی و نحوه پیاده‌سازی</h2>
            <p className="text-sm sm:text-base leading-8 text-[#9CA6B8]">
              {service.architectureOverview}
            </p>

            <div className="border-t silver-hairline pt-5 space-y-2">
              <p className="text-xs font-semibold text-[#C6F432]">تضمین کیفیت و SLA</p>
              <p className="text-sm text-[#C4CCD8]">{service.slaSummary}</p>
            </div>

            <div className="border-t silver-hairline pt-5">
              <p className="text-xs text-[#8892A4] mb-3">فناوری‌های اصلی:</p>
              <div className="flex flex-wrap items-center gap-3 font-mono text-xs text-[#F1F5F9]">
                {service.architectureStack.map((tech, idx) => (
                  <span key={tech}>
                    {tech}
                    {idx < service.architectureStack.length - 1 ? ' ·' : ''}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 rounded-3xl glass-metallic p-7 sm:p-8 space-y-5">
            <h2 className="text-xl font-bold text-[#F1F5F9]">اقلام تحویلی</h2>
            <ul className="space-y-3.5">
              {service.deliverables.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-3 text-sm text-[#C4CCD8] leading-7"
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
        </section>

        {/* FAQs if available */}
        {service.faqs.length > 0 && (
          <section className="rounded-3xl glass-frosted p-7 sm:p-8 space-y-6">
            <h2 className="text-xl font-bold text-[#F1F5F9]">پرسش‌های متداول فنی</h2>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {service.faqs.map((faq) => (
                <div key={faq.question} className="space-y-2">
                  <h3 className="text-sm font-bold text-[#F1F5F9]">{faq.question}</h3>
                  <p className="text-sm leading-7 text-[#9CA6B8]">{faq.answer}</p>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

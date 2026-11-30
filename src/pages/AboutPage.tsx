import { useState } from 'react';
import { ArrowUpLeft } from 'lucide-react';
import { HERO_MEDIA, LEADERSHIP_TEAM } from '../data/catalog';
import { SectionHeader } from '../components/ui/SectionHeader';
import { MediaFrame } from '../components/ui/MediaFrame';
import { ActionLink } from '../components/ui/Button';
import { EditorialReveal } from '../components/motion/MotionPrimitives';

const PRINCIPLES = [
  {
    index: '۰۱',
    code: 'CONNECT',
    title: 'اتصال معنادار (CONNECT)',
    description:
      'شروع هر پروژه با درک دقیق فرآیند کسب‌وکار، ساختار داده و گلوگاه‌های واقعی تیم بهره‌بردار است، نه انتخاب کورکورانه ابزارها.',
    practice:
      'در گام اول، نقشه‌برداری کامل جریان‌های کاری، کاربران و محدودیت‌های زیرساختی انجام می‌شود.',
  },
  {
    index: '۰۲',
    code: 'BUILD',
    title: 'مهندسی مستحکم (BUILD)',
    description:
      'کد تمیز، تایپ‌اسکریپت سخت‌گیرانه، جداسازی کامل سرویس‌ها و مستندسازی دقیق تضمین می‌کند سامانه در سال‌های آینده نیز قابل توسعه بماند.',
    practice:
      'هر ماژول با تایپ‌های مشترک، قرارداد API شفاف و بدون بدهی فنی پنهان پیاده‌سازی می‌شود.',
  },
  {
    index: '۰۳',
    code: 'BEYOND',
    title: 'تکامل فراتر از امروز (BEYOND)',
    description:
      'معماری‌های ما برای مقیاس‌پذیری در لبه، مهاجرت امن داده و انطباق با نیازهای آینده طراحی می‌شوند.',
    practice:
      'تحویل کامل مالکیت کد، راهنمای استقرار روی لبه و معماری آماده رشد چندساله.',
  },
];

export function AboutPage() {
  const [activePrinciple, setActivePrinciple] = useState(0);
  const selected = PRINCIPLES[activePrinciple];

  return (
    <div>
      {/* Studio Overview */}
      <section className="border-b silver-hairline py-16 lg:py-22">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <SectionHeader
                index="۰۱"
                kicker="درباره ACCESS"
                title="استودیوی مهندسی سیستم‌ها، نرم‌افزارهای ابری و محصولات دقیق دیجیتال"
                description="ACCESS به عنوان یک هسته مهندسی بلندمدت شکل گرفته تا شکاف میان ایده فناوری و اجرای صنعتی قابل اتکا را از بین ببرد."
              />
            </div>
            <div className="lg:col-span-5 lg:text-end space-y-2">
              <p className="font-display-latin text-sm tracking-[0.2em] text-[#C6F432]">
                CONNECT • BUILD • BEYOND
              </p>
              <p className="text-xs text-[#8892A4]">
                مستقر در تهران · همکاری مهندسی با تیم‌های منطقه‌ای و بین‌المللی
              </p>
            </div>
          </div>

          <EditorialReveal>
            <div className="rounded-3xl glass-metallic p-2 sm:p-3">
              <MediaFrame
                src={HERO_MEDIA.studioLabUrl}
                alt="فضای مهندسی و استودیوی طراحی سیستم ACCESS در ساعات پایانی روز"
                aspectClass="aspect-[16/8]"
                className="rounded-2xl border-0"
                priority
              />
            </div>
          </EditorialReveal>
        </div>
      </section>

      {/* Core Pillars — Interactive Manifesto */}
      <section className="border-b silver-hairline bg-[#070B13]/80 py-16 lg:py-22">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-10">
          <SectionHeader
            index="۰۲"
            kicker="فلسفه مهندسی"
            title="سه اصل حاکم بر تصمیم‌های فنی ما"
          />

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="lg:col-span-5 flex flex-col gap-3">
              {PRINCIPLES.map((item, idx) => {
                const isSelected = idx === activePrinciple;
                return (
                  <button
                    key={item.index}
                    type="button"
                    onClick={() => setActivePrinciple(idx)}
                    className={`rounded-2xl p-6 text-right transition-colors cursor-pointer ${
                      isSelected
                        ? 'glass-luminous'
                        : 'glass-smoked hover:border-[#C4CCD8]/35'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs mb-2">
                      <span className="font-mono font-semibold tabular-nums text-[#C6F432]">
                        {item.index}.
                      </span>
                      <span className="font-display-latin tracking-[0.16em] text-[#8892A4]">
                        {item.code}
                      </span>
                    </div>
                    <h3 className="text-base sm:text-lg font-bold text-[#F1F5F9]">
                      {item.title}
                    </h3>
                  </button>
                );
              })}
            </div>

            <div className="lg:col-span-7 rounded-3xl glass-frosted p-8 sm:p-10 flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <p className="font-display-latin text-xs tracking-[0.18em] text-[#C6F432]">
                  {selected.code} PRINCIPLE
                </p>
                <h3 className="text-2xl font-bold text-[#F1F5F9]">{selected.title}</h3>
                <p className="text-base leading-8 text-[#C4CCD8]">{selected.description}</p>
              </div>
              <div className="border-t silver-hairline pt-5">
                <p className="text-xs text-[#8892A4] mb-1.5">در عمل چگونه اجرا می‌شود:</p>
                <p className="text-sm leading-7 text-[#9CA6B8]">{selected.practice}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Leadership / Discipline Leads */}
      <section className="border-b silver-hairline py-16 lg:py-22">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-10">
          <SectionHeader
            index="۰۳"
            kicker="رهبری فنی"
            title="تیم هسته مهندسی و طراحی سیستم"
            description="ترکیب تخصص در معماری توزیع‌شده، امنیت کاربردی و طراحی رابط‌های کاربری فارسی."
          />

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {LEADERSHIP_TEAM.map((member, idx) => (
              <EditorialReveal key={member.id} delay={idx * 0.06}>
                <div className="h-full rounded-3xl glass-smoked p-7 space-y-5 hover:border-[#C4CCD8]/35 transition-colors">
                  <div className="flex items-center gap-4">
                    <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl glass-metallic font-display-latin text-lg font-bold text-[#C6F432]">
                      {member.initials}
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-[#F1F5F9]">{member.name}</h3>
                      <p className="text-xs text-[#C4CCD8] mt-1">{member.role}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 text-xs text-[#8892A4]">
                    <span>{member.discipline}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{member.experienceYears}</span>
                  </div>

                  <p className="text-sm leading-7 text-[#9CA6B8] border-t silver-hairline pt-4">
                    {member.focusArea}
                  </p>
                </div>
              </EditorialReveal>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl glass-metallic p-8 sm:p-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
            <div className="space-y-2">
              <h2 className="text-xl sm:text-2xl font-bold text-[#F1F5F9]">
                آماده همکاری مهندسی با تیم شما هستیم
              </h2>
              <p className="text-sm text-[#9CA6B8]">
                برای مشاوره فنی یا ثبت پروژه جدید از مسیرهای مستقیم اقدام کنید.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <ActionLink to="/request" variant="primary" size="md">
                <span>ثبت درخواست پروژه</span>
                <ArrowUpLeft className="h-4 w-4" aria-hidden="true" />
              </ActionLink>
              <ActionLink to="/contact" variant="silver" size="md">
                <span>تماس با ما</span>
              </ActionLink>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

import { ArrowUpLeft, Code2, Layers3, Network, Send } from 'lucide-react';
import { SectionHeader } from '../components/ui/SectionHeader';
import { ActionLink } from '../components/ui/Button';
import { EditorialReveal } from '../components/motion/MotionPrimitives';

const PRINCIPLES = [
  {
    index: '۰۱',
    code: 'CONNECT',
    title: 'اتصال معنادار',
    description: 'هر همکاری با شناخت مسئله، نیاز واقعی کاربر و مسیر درست حل آن آغاز می‌شود؛ نه با انتخاب عجولانه ابزارها.',
    icon: Network,
  },
  {
    index: '۰۲',
    code: 'BUILD',
    title: 'ساخت دقیق و قابل اتکا',
    description: 'محصول دیجیتال باید خوش‌ساخت، قابل توسعه و متناسب با نیاز واقعی کسب‌وکار باشد؛ از تجربه کاربری تا زیرساخت.',
    icon: Code2,
  },
  {
    index: '۰۳',
    code: 'BEYOND',
    title: 'فراتر از راه‌حل‌های معمول',
    description: 'هدف ACCESS فقط تحویل یک صفحه یا ابزار نیست؛ ساخت راهکارهایی است که بتوانند همراه رشد ایده و کسب‌وکار توسعه پیدا کنند.',
    icon: Layers3,
  },
];

export function AboutPage() {
  return (
    <div>
      <section className="border-b silver-hairline py-16 lg:py-22">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-8">
              <SectionHeader
                index="۰۱"
                kicker="درباره ACCESS"
                title="ایده‌ها را به تجربه‌های دیجیتال واقعی تبدیل می‌کنیم"
                description="ACCESS یک برند فناوری و توسعه محصولات دیجیتال است؛ با تمرکز بر طراحی و ساخت وب‌سایت، سامانه‌های اختصاصی، ابزارهای هوشمند و اتوماسیون فرایندهای کسب‌وکار."
              />
            </div>
            <div className="lg:col-span-4 lg:text-end space-y-2">
              <p className="font-display-latin text-sm tracking-[0.2em] text-[#C6F432]">CONNECT • BUILD • BEYOND</p>
              <p className="text-xs text-[#8892A4]">از شناخت مسئله تا ساخت راهکار</p>
            </div>
          </div>

          <EditorialReveal>
            <div className="rounded-3xl glass-metallic p-8 sm:p-10 lg:p-12">
              <p className="font-display-latin text-xs tracking-[0.2em] text-[#C6F432]">THE ACCESS APPROACH</p>
              <h2 className="mt-4 max-w-3xl text-2xl sm:text-3xl font-bold leading-relaxed text-[#F1F5F9]">
                فناوری زمانی ارزشمند است که یک مسئله واقعی را ساده‌تر، سریع‌تر و بهتر حل کند.
              </h2>
              <p className="mt-5 max-w-2xl text-sm sm:text-base leading-8 text-[#9CA6B8]">
                در ACCESS روی ترکیب طراحی سنجیده، مهندسی نرم‌افزار و تجربه کاربری تمرکز می‌کنیم تا خروجی نهایی فقط زیبا نباشد؛ کاربردی، قابل اعتماد و آماده رشد هم باشد.
              </p>
            </div>
          </EditorialReveal>
        </div>
      </section>

      <section className="border-b silver-hairline bg-[#070B13]/80 py-16 lg:py-22">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-10">
          <SectionHeader index="۰۲" kicker="اصول ACCESS" title="سه اصل در مسیر ساخت هر محصول" />
          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {PRINCIPLES.map((item, idx) => {
              const Icon = item.icon;
              return (
                <EditorialReveal key={item.code} delay={idx * 0.06}>
                  <article className="h-full rounded-3xl glass-smoked p-7 space-y-5">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-sm text-[#C6F432]">{item.index}</span>
                      <Icon className="h-5 w-5 text-[#C6F432]" aria-hidden="true" />
                    </div>
                    <p className="font-display-latin text-xs tracking-[0.18em] text-[#8892A4]">{item.code}</p>
                    <h3 className="text-lg font-bold text-[#F1F5F9]">{item.title}</h3>
                    <p className="text-sm leading-8 text-[#9CA6B8]">{item.description}</p>
                  </article>
                </EditorialReveal>
              );
            })}
          </div>
        </div>
      </section>

      <section className="border-b silver-hairline py-16 lg:py-22">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeader
            index="۰۳"
            kicker="بنیان‌گذار"
            title="پشت ACCESS"
            description="مسیر و چشم‌انداز ACCESS با راهبری بنیان‌گذار آن شکل گرفته است."
          />
          <EditorialReveal>
            <div className="mt-8 max-w-3xl rounded-3xl glass-metallic p-7 sm:p-9">
              <div className="flex flex-col sm:flex-row sm:items-center gap-5">
                <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl border silver-hairline bg-[#0A101C] font-display-latin text-2xl font-bold text-[#C6F432]">
                  MT
                </div>
                <div>
                  <p className="text-xl font-bold text-[#F1F5F9]">محمدتقی قدرتی کلاتی</p>
                  <p className="mt-1 text-sm text-[#C6F432]">بنیان‌گذار ACCESS</p>
                  <p className="mt-3 text-sm leading-7 text-[#9CA6B8]">
                    تمرکز بر طراحی محصولات دیجیتال، توسعه سامانه‌های نرم‌افزاری و تبدیل ایده‌ها به راهکارهای کاربردی.
                  </p>
                </div>
              </div>
            </div>
          </EditorialReveal>
        </div>
      </section>

      <section className="py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl glass-metallic p-8 sm:p-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
            <div className="space-y-2">
              <h2 className="text-xl sm:text-2xl font-bold text-[#F1F5F9]">ایده‌ای برای ساختن دارید؟</h2>
              <p className="text-sm text-[#9CA6B8]">بیایید درباره مسئله و راهکار مناسب آن گفتگو کنیم.</p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <ActionLink to="/request" variant="primary" size="md">
                <span>ثبت درخواست پروژه</span>
                <ArrowUpLeft className="h-4 w-4" aria-hidden="true" />
              </ActionLink>
              <a href="https://t.me/AccessContact" target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-2 rounded-xl border silver-hairline px-4 text-sm text-[#E6EBF2] hover:border-[#C6F432]/60 transition-colors">
                <Send className="h-4 w-4 text-[#C6F432]" /> گفتگو در تلگرام
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

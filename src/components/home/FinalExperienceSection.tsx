import { ArrowUpLeft } from 'lucide-react';
import { ActionLink } from '../ui/Button';
import { EditorialReveal, MagneticWrapper } from '../motion/MotionPrimitives';

export function FinalExperienceSection() {
  return (
    <section id="cta-final" className="relative overflow-hidden py-20 lg:py-28">
      {/* Subtle controlled atmospheric glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-1/2 -translate-x-1/2 h-[340px] w-[720px] rounded-full bg-[#C6F432]/[0.07] blur-[140px]"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <EditorialReveal>
          <div className="rounded-3xl glass-luminous p-8 sm:p-14 lg:p-16 flex flex-col lg:flex-row lg:items-center justify-between gap-10">
            <div className="space-y-5 max-w-2xl">
              <p className="font-display-latin text-xs tracking-[0.22em] text-[#C6F432]">
                CONNECT • BUILD • BEYOND
              </p>
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#F1F5F9] leading-[1.22]">
                آماده ساخت زیرساختی هستید که{' '}
                <span className="lime-metallic-text">فراتر از استاندارد</span> عمل کند؟
              </h2>
              <p className="text-sm sm:text-base leading-8 text-[#9CA6B8]">
                محدوده فنی پروژه خود را ثبت کنید تا تیم معماری ACCESS ساختار پیشنهادی، زمان‌بندی و نقشه اجرا را برای شما آماده کند؛ یا وارد پورتال شوید و تجربه کاربری را بررسی نمایید.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4 shrink-0">
              <MagneticWrapper>
                <ActionLink to="/request" variant="primary" size="lg">
                  <span>ثبت درخواست پروژه</span>
                  <ArrowUpLeft className="h-4 w-4" aria-hidden="true" />
                </ActionLink>
              </MagneticWrapper>

              <ActionLink to="/login" variant="metallic" size="lg">
                <span>ورود به پورتال</span>
              </ActionLink>
            </div>
          </div>
        </EditorialReveal>
      </div>
    </section>
  );
}

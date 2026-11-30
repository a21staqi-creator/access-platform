import { ArrowUpLeft, Bot, Globe2, Workflow } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'motion/react';

const items = [
  { number: '01', title: 'وب‌سایت و پلتفرم', description: 'از سایت معرفی تا سامانه‌های اختصاصی و پنل‌های مدیریتی.', icon: Globe2, href: '/services/enterprise-web-platforms' },
  { number: '02', title: 'ربات و هوش مصنوعی', description: 'ربات‌های تلگرامی، دستیارها و ابزارهای هوشمند.', icon: Bot, href: '/services/ai-data-automation' },
  { number: '03', title: 'اتوماسیون و اتصال', description: 'حذف کارهای تکراری و متصل‌کردن ابزارهای کسب‌وکار.', icon: Workflow, href: '/services/ai-data-automation' },
];

export function QuickServicesSection() {
  const reduced = useReducedMotion();
  return (
    <section id="quick-services" className="relative border-y border-white/[0.07] bg-[#080C13] py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <div className="mb-10 flex flex-col gap-4 sm:mb-14 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="mb-3 font-mono text-[10px] tracking-[0.24em] text-[#C6F432]">WHAT WE CREATE</p>
            <h2 className="text-3xl font-black text-white sm:text-4xl">از کجا شروع کنیم؟</h2>
          </div>
          <Link to="/services" className="inline-flex items-center gap-2 text-sm text-[#A7B1C0] transition-colors hover:text-[#C6F432]">
            همه خدمات <ArrowUpLeft className="h-4 w-4" />
          </Link>
        </div>
        <div className="grid gap-3 md:grid-cols-3">
          {items.map((item, index) => {
            const Icon = item.icon;
            return (
              <motion.div key={item.number} whileHover={reduced ? undefined : { y: -6 }} transition={{ duration: 0.22 }}>
                <Link to={item.href} className="group flex h-full min-h-[220px] flex-col justify-between rounded-[1.7rem] border border-white/[0.08] bg-white/[0.025] p-6 transition-colors hover:border-[#C6F432]/35 hover:bg-[#C6F432]/[0.035] sm:p-7">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs text-[#687486]">{item.number}</span>
                    <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/10 bg-[#0C121B] text-[#C6F432] transition-colors group-hover:border-[#C6F432]/40 group-hover:bg-[#C6F432] group-hover:text-[#05070B]">
                      <Icon className="h-5 w-5" />
                    </span>
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-white">{item.title}</h3>
                    <p className="mt-2 text-sm leading-7 text-[#929EAF]">{item.description}</p>
                  </div>
                  <span className="mt-5 inline-flex items-center gap-2 text-xs font-semibold text-[#C6F432]">بیشتر بدانید <ArrowUpLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-1 group-hover:-translate-y-1" /></span>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

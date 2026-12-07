import { Link } from 'react-router-dom';
import { ArrowUpLeft, ArrowUpRight, Bot, Orbit, Send } from 'lucide-react';

interface FooterProps { onOpenCommand?: () => void; }

export function Footer({ onOpenCommand }: FooterProps) {
  return (
    <footer className="relative z-20 overflow-hidden border-t silver-hairline bg-[#06090F] pb-20 md:pb-0">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 access-grid-bg opacity-[0.12]" />
      <div className="relative mx-auto max-w-7xl px-5 py-14 sm:px-8 sm:py-16 lg:px-10">
        <div className="grid gap-12 md:grid-cols-[1.4fr_.8fr_.8fr_1fr]">
          <div><Link to="/" className="inline-flex items-center gap-3 font-display-latin text-2xl font-black tracking-[.18em] text-white transition-colors hover:text-[#C6F432]"><span className="flex h-9 w-9 rotate-45 items-center justify-center rounded-lg border border-[#C6F432]/50 bg-[#C6F432]/[0.07]"><span className="-rotate-45 text-lg">A</span></span>ACCESS</Link><p className="mt-4 font-display-latin text-[10px] tracking-[.2em] text-[#C6F432]">CONNECT • BUILD • BEYOND</p><p className="mt-4 max-w-sm text-sm leading-8 text-[#8F9BAD]">طراحی و توسعه وب‌سایت، پلتفرم‌های اختصاصی و ابزارهای هوشمند؛ برای تبدیل ایده‌ها به راهکارهای واقعی.</p>{onOpenCommand&&<button type="button" onClick={onOpenCommand} className="mt-5 inline-flex min-h-10 items-center gap-3 rounded-xl border silver-hairline bg-white/[0.025] px-3.5 text-xs text-[#AAB5C4] transition-colors hover:border-[#C6F432]/35 hover:text-white">جستجوی سریع <kbd className="font-mono text-[10px] text-[#687589]">Ctrl + K</kbd></button>}</div>
          <div><h3 className="text-xs font-bold text-white">کاوش در ACCESS</h3><ul className="mt-5 space-y-3 text-sm text-[#8F9BAD]"><li><Link to="/" className="hover:text-[#C6F432]">صفحه اصلی</Link></li><li><Link to="/services" className="hover:text-[#C6F432]">خدمات</Link></li><li><Link to="/portfolio" className="hover:text-[#C6F432]">نمونه‌کارها</Link></li><li><Link to="/about" className="hover:text-[#C6F432]">درباره ما</Link></li><li><Link to="/contact" className="hover:text-[#C6F432]">تماس با ما</Link></li></ul></div>
          <div><h3 className="text-xs font-bold text-white">تجربه و حساب</h3><ul className="mt-5 space-y-3 text-sm text-[#8F9BAD]"><li><Link to="/universe" className="inline-flex items-center gap-2 hover:text-[#C6F432]"><Orbit className="h-3.5 w-3.5" /> دنیای تعاملی</Link></li><li><Link to="/request" className="hover:text-[#C6F432]">ثبت درخواست پروژه</Link></li><li><Link to="/login" className="hover:text-[#C6F432]">ورود به حساب</Link></li><li><Link to="/register" className="hover:text-[#C6F432]">ساخت حساب</Link></li><li><Link to="/dashboard" className="hover:text-[#C6F432]">داشبورد مشتری</Link></li></ul></div>
          <div><h3 className="text-xs font-bold text-white">ارتباط مستقیم</h3><div className="mt-5 space-y-4"><a href="https://t.me/AccessContact" target="_blank" rel="noreferrer" className="flex items-center gap-3 text-sm text-[#C4CCD8] hover:text-[#C6F432]"><Send className="h-4 w-4 text-[#C6F432]" /><span dir="ltr">@AccessContact</span><ArrowUpRight className="mr-auto h-3.5 w-3.5" /></a><a href="https://t.me/ACCESS_shopbot?start=ref_8648990980" target="_blank" rel="noreferrer" className="flex items-center gap-3 text-sm text-[#C4CCD8] hover:text-[#C6F432]"><Bot className="h-4 w-4 text-[#C6F432]" /><span dir="ltr">@ACCESS_shopbot</span><ArrowUpRight className="mr-auto h-3.5 w-3.5" /></a><p className="border-t silver-hairline pt-4 text-xs text-[#758196]">بنیان‌گذار: محمدتقی قدرتی کلاتی</p></div></div>
        </div>
        <div className="mt-12 border-t silver-hairline pt-6">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-[#718096]">© ۱۴۰۵ ACCESS. تمامی حقوق محفوظ است.</p>
            <p className="font-mono text-[10px] tracking-[.15em] text-[#9AA5B5]">CONNECT • BUILD • BEYOND</p>
          </div>
          <div className="mt-7 flex flex-col items-center justify-center gap-2 rounded-2xl border border-[#C6F432]/15 bg-[radial-gradient(ellipse_at_center,rgba(198,244,50,.07),transparent_72%)] px-4 py-5 text-center">
            <span className="inline-flex items-center gap-2 text-[11px] font-medium tracking-wide text-[#C6F432]">
              <span className="h-px w-7 bg-gradient-to-l from-[#C6F432]/70 to-transparent" />
              ساخته شده با عشق توسط لیمو
              <span className="h-px w-7 bg-gradient-to-r from-[#C6F432]/70 to-transparent" />
            </span>
            <span className="font-mono text-[9px] tracking-[.24em] text-[#687589]">A LITTLE LEMON. A LOT OF LOVE.</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

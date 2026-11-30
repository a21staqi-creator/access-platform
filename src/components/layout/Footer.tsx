import { Link } from 'react-router-dom';
import { ArrowUpLeft, Send, Bot } from 'lucide-react';

interface FooterProps {
  onOpenCommand?: () => void;
}

export function Footer({ onOpenCommand }: FooterProps) {
  return (
    <footer className="relative z-20 border-t silver-hairline glass-smoked pb-20 md:pb-0">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          <div className="md:col-span-4 space-y-4">
            <Link to="/" className="inline-block font-display-latin text-2xl font-bold tracking-[0.16em] text-[#F1F5F9] hover:text-[#C6F432] transition-colors">
              ACCESS
            </Link>
            <p className="font-display-latin text-xs tracking-[0.18em] text-[#C6F432]">CONNECT • BUILD • BEYOND</p>
            <p className="text-sm leading-7 text-[#8892A4] max-w-sm">
              طراحی و توسعه محصولات دیجیتال، وب‌سایت‌ها، سامانه‌های اختصاصی و ابزارهای هوشمند برای تبدیل ایده‌ها به راهکارهای واقعی.
            </p>
            {onOpenCommand && (
              <button type="button" onClick={onOpenCommand} className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border silver-hairline bg-[#05070B]/80 px-3.5 text-xs text-[#C4CCD8] hover:border-[#C6F432]/60 hover:text-[#F1F5F9] transition-colors cursor-pointer">
                <span>جستجوی سریع صفحات</span>
                <kbd className="font-mono text-[11px] text-[#8892A4]">Ctrl+K</kbd>
              </button>
            )}
          </div>

          <div className="md:col-span-3 space-y-3">
            <h3 className="text-xs font-semibold text-[#F1F5F9]">وب‌سایت</h3>
            <ul className="space-y-2.5 text-sm text-[#8892A4]">
              <li><Link to="/services" className="hover:text-[#F1F5F9] transition-colors">خدمات</Link></li>
              <li><Link to="/portfolio" className="hover:text-[#F1F5F9] transition-colors">نمونه‌کارها</Link></li>
              <li><Link to="/about" className="hover:text-[#F1F5F9] transition-colors">درباره ACCESS</Link></li>
              <li>
                <Link to="/request" className="inline-flex items-center gap-1 text-[#C6F432] hover:underline">
                  <span>ثبت درخواست پروژه</span><ArrowUpLeft className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </li>
              <li><Link to="/contact" className="hover:text-[#F1F5F9] transition-colors">ارتباط با ما</Link></li>
            </ul>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h3 className="text-xs font-semibold text-[#F1F5F9]">حساب کاربری</h3>
            <ul className="space-y-2.5 text-sm text-[#8892A4]">
              <li><Link to="/login" className="hover:text-[#F1F5F9] transition-colors">ورود</Link></li>
              <li><Link to="/register" className="hover:text-[#F1F5F9] transition-colors">ثبت‌نام</Link></li>
              <li><Link to="/forgot-password" className="hover:text-[#F1F5F9] transition-colors">بازیابی رمز عبور</Link></li>
              <li><Link to="/dashboard" className="hover:text-[#F1F5F9] transition-colors">داشبورد مشتری</Link></li>
            </ul>
          </div>

          <div className="md:col-span-2 space-y-3">
            <h3 className="text-xs font-semibold text-[#F1F5F9]">راه‌های ارتباط</h3>
            <div className="space-y-3 text-sm">
              <a href="https://t.me/AccessContact" target="_blank" rel="noreferrer" className="flex items-center gap-2 text-[#C4CCD8] hover:text-[#C6F432] transition-colors">
                <Send className="h-4 w-4 text-[#C6F432]" /><span dir="ltr">@AccessContact</span>
              </a>
              <a href="https://t.me/ACCESS_shopbot?start=ref_8648990980" target="_blank" rel="noreferrer" className="flex items-center gap-2 text-[#C4CCD8] hover:text-[#C6F432] transition-colors">
                <Bot className="h-4 w-4 text-[#C6F432]" /><span dir="ltr">@ACCESS_shopbot</span>
              </a>
              <p className="text-xs leading-6 text-[#8892A4]">بنیان‌گذار: محمدتقی قدرتی کلاتی</p>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-t silver-hairline pt-6 text-xs text-[#8892A4]">
          <p>© ۱۴۰۵ <span className="font-display-latin text-[#C4CCD8]">ACCESS</span>. تمامی حقوق محفوظ است.</p>
          <p className="font-display-latin tracking-[0.12em] text-[#8892A4]">CONNECT • BUILD • BEYOND</p>
        </div>
      </div>
    </footer>
  );
}

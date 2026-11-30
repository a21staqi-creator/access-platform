import { ArrowUpLeft, Bot, Send, MessageCircle } from 'lucide-react';
import { SectionHeader } from '../components/ui/SectionHeader';
import { ActionLink } from '../components/ui/Button';

const CONTACT_TELEGRAM = 'https://t.me/AccessContact';
const ACCESS_BOT = 'https://t.me/ACCESS_shopbot?start=ref_8648990980';

export function ContactPage() {
  return (
    <div className="py-16 lg:py-22">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12">
        <SectionHeader
          index="۰۱"
          kicker="ارتباط با ACCESS"
          title="برای شروع یک همکاری آماده‌ایم"
          description="برای گفتگو درباره خدمات، ثبت درخواست یا پیگیری موضوعات مرتبط با ACCESS از مسیرهای رسمی زیر استفاده کنید."
        />

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7 rounded-3xl glass-metallic p-7 sm:p-10 space-y-7">
            <div className="space-y-2">
              <p className="font-display-latin text-xs tracking-[0.18em] text-[#C6F432]">DIRECT CONTACT</p>
              <h2 className="text-2xl font-bold text-[#F1F5F9]">گفتگوی مستقیم در تلگرام</h2>
              <p className="text-sm leading-8 text-[#9CA6B8]">
                برای پرسش‌های عمومی، هماهنگی و شروع گفتگو درباره پروژه، به حساب ارتباطی ACCESS پیام بدهید.
              </p>
            </div>
            <a href={CONTACT_TELEGRAM} target="_blank" rel="noreferrer" className="flex items-center justify-between gap-4 rounded-2xl glass-frosted p-5 hover:border-[#C6F432]/50 transition-colors">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#C6F432]/10 text-[#C6F432]">
                  <MessageCircle className="h-6 w-6" />
                </div>
                <div>
                  <p className="text-sm font-bold text-[#F1F5F9]">ارتباط با پشتیبانی ACCESS</p>
                  <p className="mt-1 font-mono text-xs text-[#C6F432]" dir="ltr">@AccessContact</p>
                </div>
              </div>
              <Send className="h-5 w-5 text-[#8892A4]" />
            </a>
            <a href={ACCESS_BOT} target="_blank" rel="noreferrer" className="flex items-center justify-between gap-4 rounded-2xl glass-frosted p-5 hover:border-[#C6F432]/50 transition-colors">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#C6F432]/10 text-[#C6F432]">
                  <Bot className="h-6 w-6" />
                </div>
                <div>
                  <p className="text-sm font-bold text-[#F1F5F9]">ربات خدمات ACCESS</p>
                  <p className="mt-1 font-mono text-xs text-[#C6F432]" dir="ltr">@ACCESS_shopbot</p>
                </div>
              </div>
              <Send className="h-5 w-5 text-[#8892A4]" />
            </a>
            <p className="text-xs leading-6 text-[#8892A4]">
              برای ثبت جزئیات یک پروژه، فرم درخواست پروژه در سایت را هم می‌توانید تکمیل کنید.
            </p>
          </div>

          <div className="lg:col-span-5 rounded-3xl glass-frosted p-7 sm:p-9 flex flex-col justify-between gap-8">
            <div className="space-y-4">
              <p className="font-display-latin text-xs tracking-[0.18em] text-[#C6F432]">START A PROJECT</p>
              <h2 className="text-xl font-bold text-[#F1F5F9]">از ایده تا اجرا</h2>
              <p className="text-sm leading-8 text-[#9CA6B8]">
                اگر برای کسب‌وکار یا ایده‌تان به وب‌سایت، ربات، پنل مدیریتی یا یک سامانه اختصاصی نیاز دارید، درخواستتان را ثبت کنید تا مسیر مناسب بررسی شود.
              </p>
            </div>
            <ActionLink to="/request" variant="primary" size="lg">
              <span>ثبت درخواست پروژه</span>
              <ArrowUpLeft className="h-4 w-4" aria-hidden="true" />
            </ActionLink>
            <div className="border-t silver-hairline pt-5">
              <p className="text-xs text-[#8892A4]">بنیان‌گذار ACCESS</p>
              <p className="mt-1 text-base font-bold text-[#F1F5F9]">محمدتقی قدرتی کلاتی</p>
              <p className="mt-1 text-xs text-[#9CA6B8]">CONNECT • BUILD • BEYOND</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

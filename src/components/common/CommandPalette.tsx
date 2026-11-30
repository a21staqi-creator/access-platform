import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, X, ArrowUpLeft } from 'lucide-react';
import { usePlatformStore } from '../../context/PlatformStoreContext';

interface CommandItem {
  id: string;
  title: string;
  subtitle: string;
  group: string;
  to: string;
}

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
}

const STATIC_COMMANDS: CommandItem[] = [
  { id: 'home', title: 'صفحه اصلی', subtitle: 'نمای کلی پلتفرم ACCESS', group: 'وب‌سایت عمومی', to: '/' },
  { id: 'about', title: 'درباره ACCESS', subtitle: 'فلسفه مهندسی و تیم رهبری', group: 'وب‌سایت عمومی', to: '/about' },
  { id: 'services', title: 'همه خدمات مهندسی', subtitle: 'فهرست کامل حوزه‌های تخصصی', group: 'وب‌سایت عمومی', to: '/services' },
  { id: 'portfolio', title: 'نمونه‌کارها و مطالعات موردی', subtitle: 'پروژه‌های اجراشده و نتایج عددی', group: 'وب‌سایت عمومی', to: '/portfolio' },
  { id: 'request', title: 'ثبت درخواست پروژه', subtitle: 'تعریف محدوده فنی و برآورد', group: 'وب‌سایت عمومی', to: '/request' },
  { id: 'contact', title: 'تماس با ما', subtitle: 'ارتباط مستقیم با استودیو', group: 'وب‌سایت عمومی', to: '/contact' },
  { id: 'login', title: 'ورود به حساب کاربری', subtitle: 'احراز هویت و نشست‌ها', group: 'احراز هویت', to: '/login' },
  { id: 'register', title: 'ثبت‌نام سازمان جدید', subtitle: 'ایجاد حساب در پورتال مشتریان', group: 'احراز هویت', to: '/register' },
  { id: 'forgot', title: 'بازیابی رمز عبور', subtitle: 'فراموشی رمز و تأیید ایمیل', group: 'احراز هویت', to: '/forgot-password' },

  { id: 'c-dash', title: 'داشبورد کارفرما', subtitle: 'نمای کلی و زمان‌بندی فعالیت‌ها', group: 'پورتال کارفرما', to: '/dashboard' },
  { id: 'c-projects', title: 'پروژه‌های من', subtitle: 'پیگیری وضعیت و مایلستون‌ها', group: 'پورتال کارفرما', to: '/dashboard/projects' },
  { id: 'c-new', title: 'درخواست پروژه جدید', subtitle: 'ثبت پروژه با پیوست R2', group: 'پورتال کارفرما', to: '/dashboard/new-request' },
  { id: 'c-messages', title: 'پیام‌ها', subtitle: 'گفتگو با تیم مهندسی ACCESS', group: 'پورتال کارفرما', to: '/dashboard/messages' },
  { id: 'c-notif', title: 'اعلان‌ها', subtitle: 'هشدارها و بروزرسانی‌ها', group: 'پورتال کارفرما', to: '/dashboard/notifications' },
  { id: 'c-invoices', title: 'صورتحساب‌ها', subtitle: 'فاکتورهای صادرشده و سررسیدها', group: 'پورتال کارفرما', to: '/dashboard/invoices' },
  { id: 'c-payments', title: 'تاریخچه پرداخت‌ها', subtitle: 'رسیدها و تراکنش‌های تسویه‌شده', group: 'پورتال کارفرما', to: '/dashboard/payments' },
  { id: 'c-support', title: 'مرکز پشتیبانی', subtitle: 'تیکت‌های فنی و پیگیری', group: 'پورتال کارفرما', to: '/dashboard/support' },
  { id: 'c-profile', title: 'پروفایل کاربری', subtitle: 'اطلاعات نماینده و سازمان', group: 'پورتال کارفرما', to: '/dashboard/profile' },
  { id: 'c-security', title: 'تنظیمات امنیتی', subtitle: 'تغییر رمز عبور و نشست‌های فعال', group: 'پورتال کارفرما', to: '/dashboard/security' },
  { id: 'c-prefs', title: 'ترجیحات حساب', subtitle: 'کانال‌های اعلان و فرمت تقویم', group: 'پورتال کارفرما', to: '/dashboard/preferences' },

  { id: 'a-dash', title: 'داشبورد مدیریت', subtitle: 'شاخص‌های کلان پلتفرم', group: 'پنل مدیریت', to: '/admin' },
  { id: 'a-users', title: 'مدیریت کاربران', subtitle: 'نقش‌ها و دسترسی‌های سازمانی', group: 'پنل مدیریت', to: '/admin/users' },
  { id: 'a-projects', title: 'مدیریت پروژه‌ها', subtitle: 'صف درخواست‌ها و وضعیت اجرا', group: 'پنل مدیریت', to: '/admin/projects' },
  { id: 'a-services', title: 'مدیریت خدمات', subtitle: 'تنظیم کاتالوگ خدمات مهندسی', group: 'پنل مدیریت', to: '/admin/services' },
  { id: 'a-portfolio', title: 'مدیریت نمونه‌کارها', subtitle: 'انتشار و برجسته‌سازی پروژه‌ها', group: 'پنل مدیریت', to: '/admin/portfolio' },
  { id: 'a-invoices', title: 'مدیریت صورتحساب‌ها', subtitle: 'صدور و وضعیت مالی', group: 'پنل مدیریت', to: '/admin/invoices' },
  { id: 'a-support', title: 'مدیریت پشتیبانی', subtitle: 'پاسخ‌گویی به تیکت‌ها', group: 'پنل مدیریت', to: '/admin/support' },
  { id: 'a-notif', title: 'مدیریت اعلان‌ها', subtitle: 'ارسال اطلاعیه به کاربران', group: 'پنل مدیریت', to: '/admin/notifications' },
  { id: 'a-analytics', title: 'تحلیل و آمار', subtitle: 'نرخ تبدیل و عملکرد تحویل', group: 'پنل مدیریت', to: '/admin/analytics' },
  { id: 'a-settings', title: 'تنظیمات سیستم', subtitle: 'پیکربندی Workers، D1 و R2', group: 'پنل مدیریت', to: '/admin/settings' },
];

export function CommandPalette({ open, onClose }: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const navigate = useNavigate();
  const { services, portfolio } = usePlatformStore();

  useEffect(() => {
    if (!open) {
      setQuery('');
      return;
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const allItems = useMemo<CommandItem[]>(() => {
    const serviceItems: CommandItem[] = services.map((s) => ({
      id: `srv-${s.id}`,
      title: s.title,
      subtitle: s.categoryLabel,
      group: 'جزئیات خدمات',
      to: `/services/${s.slug}`,
    }));
    const portfolioItems: CommandItem[] = portfolio.map((p) => ({
      id: `prj-${p.id}`,
      title: p.title,
      subtitle: `${p.clientName} · ${p.sector}`,
      group: 'پروژه‌های نمونه‌کار',
      to: `/portfolio/${p.slug}`,
    }));
    return [...STATIC_COMMANDS, ...serviceItems, ...portfolioItems];
  }, [services, portfolio]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allItems.slice(0, 12);
    return allItems
      .filter(
        (item) =>
          item.title.toLowerCase().includes(q) ||
          item.subtitle.toLowerCase().includes(q) ||
          item.group.toLowerCase().includes(q)
      )
      .slice(0, 14);
  }, [allItems, query]);

  if (!open) return null;

  function handleSelect(to: string) {
    navigate(to);
    onClose();
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="جستجوی سریع و رابط فرمان ACCESS"
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/75 p-4 pt-20 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl overflow-hidden rounded-2xl glass-panel-elevated"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b silver-hairline px-4 py-3.5">
          <Search className="h-4 w-4 shrink-0 text-[#C6F432]" aria-hidden="true" />
          <input
            type="search"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="جستجو در صفحات، خدمات، پروژه‌ها و پنل‌ها..."
            className="w-full bg-transparent text-sm text-[#F1F5F9] placeholder:text-[#8892A4] focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="بستن جستجو"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[#8892A4] hover:bg-[#151D2E] hover:text-[#F1F5F9] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-2">
          {filtered.length === 0 ? (
            <div className="p-8 text-center text-sm text-[#8892A4]">
              نتیجه‌ای مطابق با عبارت «{query}» یافت نشد.
            </div>
          ) : (
            <ul className="space-y-1">
              {filtered.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => handleSelect(item.to)}
                    className="flex w-full items-center justify-between gap-4 rounded-xl px-4 py-3 text-start hover:bg-[#151D2E]/80 transition-colors cursor-pointer"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-[#F1F5F9] truncate">
                        {item.title}
                      </p>
                      <p className="text-xs text-[#8892A4] truncate mt-0.5">
                        {item.group} · {item.subtitle}
                      </p>
                    </div>
                    <ArrowUpLeft className="h-4 w-4 shrink-0 text-[#8892A4]" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

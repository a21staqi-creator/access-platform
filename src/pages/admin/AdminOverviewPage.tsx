import { Link } from 'react-router-dom';
import { ArrowUpLeft } from 'lucide-react';
import { AdminShell } from './AdminShell';
import { usePlatformStore } from '../../context/PlatformStoreContext';
import { PROJECT_STATUS_META, formatToman } from '../../data/catalog';
import { InvoiceStatus, ProjectStatus, TicketStatus } from '../../types/domain';

export function AdminOverviewPage() {
  const { users, projects, invoices, tickets } = usePlatformStore();

  const pendingReviewCount = projects.filter(
    (p) =>
      p.status === ProjectStatus.SUBMITTED || p.status === ProjectStatus.UNDER_REVIEW
  ).length;
  const openTicketsCount = tickets.filter(
    (t) => t.status !== TicketStatus.RESOLVED
  ).length;
  const billedVolume = invoices.reduce((acc, cur) => acc + cur.amountToman, 0);
  const paidVolume = invoices
    .filter((i) => i.status === InvoiceStatus.PAID)
    .reduce((acc, cur) => acc + cur.amountToman, 0);

  return (
    <AdminShell breadcrumbCurrent="داشبورد مدیریت">
      <div className="space-y-8">
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl glass-panel p-6 space-y-1">
            <p className="text-xs text-[#8892A4]">کل کاربران ثبت‌شده</p>
            <p className="text-2xl font-bold text-[#F1F5F9] tabular-nums">{users.length}</p>
            <p className="text-xs text-[#9CA6B8]">دارای نقش‌های RBAC</p>
          </div>

          <div className="rounded-2xl glass-panel p-6 space-y-1">
            <p className="text-xs text-[#8892A4]">درخواست‌های نیازمند بررسی</p>
            <p className="text-2xl font-bold text-[#C6F432] tabular-nums">
              {pendingReviewCount}
            </p>
            <p className="text-xs text-[#9CA6B8]">از مجموع {projects.length} پروژه</p>
          </div>

          <div className="rounded-2xl glass-panel p-6 space-y-1">
            <p className="text-xs text-[#8892A4]">تیکت‌های باز پشتیبانی</p>
            <p className="text-2xl font-bold text-[#F1F5F9] tabular-nums">
              {openTicketsCount}
            </p>
            <p className="text-xs text-[#9CA6B8]">در انتظار اقدام تیم مهندسی</p>
          </div>

          <div className="rounded-2xl glass-panel p-6 space-y-1">
            <p className="text-xs text-[#8892A4]">درآمد وصول‌شده / کل فاکتورها</p>
            <p className="text-lg font-bold text-emerald-400 tabular-nums">
              {formatToman(paidVolume)}
            </p>
            <p className="text-xs text-[#8892A4] tabular-nums">
              از {formatToman(billedVolume)}
            </p>
          </div>
        </section>

        <section className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7 rounded-2xl glass-panel p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h1 className="text-base font-bold text-[#F1F5F9]">آخرین پروژه‌ها و درخواست‌ها</h1>
              <Link
                to="/admin/projects"
                className="inline-flex items-center gap-1 text-xs text-[#C6F432] hover:underline"
              >
                <span>مدیریت کامل</span>
                <ArrowUpLeft className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
            <div className="divide-y divide-[rgba(196,204,216,0.08)]">
              {projects.slice(0, 5).map((prj) => {
                const meta = PROJECT_STATUS_META[prj.status];
                return (
                  <div
                    key={prj.id}
                    className="py-3.5 flex items-center justify-between gap-4 text-sm"
                  >
                    <div className="min-w-0">
                      <p className="font-medium text-[#F1F5F9] truncate">{prj.title}</p>
                      <p className="text-xs text-[#8892A4] mt-0.5">
                        {prj.code} · {prj.organization}
                      </p>
                    </div>
                    <span className={`text-xs font-medium shrink-0 ${meta.toneClass}`}>
                      {meta.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-5 rounded-2xl glass-panel p-6 space-y-4">
            <h2 className="text-base font-bold text-[#F1F5F9]">دسترسی سریع مدیریتی</h2>
            <div className="grid grid-cols-1 gap-2.5">
              {[
                { to: '/admin/users', label: 'تنظیم نقش‌ها و وضعیت کاربران' },
                { to: '/admin/invoices', label: 'صدور صورتحساب جدید برای پروژه‌ها' },
                { to: '/admin/support', label: 'پاسخ‌گویی به تیکت‌های پشتیبانی' },
                { to: '/admin/notifications', label: 'ارسال اطلاعیه همگانی در پورتال' },
                { to: '/admin/settings', label: 'پیکربندی Cloudflare D1 / R2 و امنیت' },
              ].map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  className="flex min-h-[44px] items-center justify-between rounded-xl border silver-hairline bg-[#05070B]/60 px-4 text-xs font-medium text-[#C4CCD8] hover:border-[#C6F432] hover:text-[#C6F432] transition-colors"
                >
                  <span>{item.label}</span>
                  <ArrowUpLeft className="h-4 w-4" aria-hidden="true" />
                </Link>
              ))}
            </div>
          </div>
        </section>
      </div>
    </AdminShell>
  );
}

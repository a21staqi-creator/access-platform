import { Link } from 'react-router-dom';
import { ArrowUpLeft, Clock } from 'lucide-react';
import { CustomerShell } from './CustomerShell';
import { usePlatformStore } from '../../context/PlatformStoreContext';
import { useAuth } from '../../context/AuthContext';
import { PROJECT_STATUS_META, formatToman } from '../../data/catalog';
import { InvoiceStatus, ProjectStatus, TicketStatus } from '../../types/domain';
import { ActionLink } from '../../components/ui/Button';

export function CustomerOverviewPage() {
  const { user } = useAuth();
  const { projects, invoices, notifications, tickets } = usePlatformStore();

  const activeProjects = projects.filter(
    (p) => p.status !== ProjectStatus.COMPLETED && p.status !== ProjectStatus.CANCELLED
  );
  const openTickets = tickets.filter((t) => t.status !== TicketStatus.RESOLVED);
  const pendingInvoicesTotal = invoices
    .filter((i) => i.status !== InvoiceStatus.PAID)
    .reduce((acc, cur) => acc + cur.amountToman, 0);

  return (
    <CustomerShell breadcrumbCurrent="نمای کلی">
      <div className="space-y-8">
        {/* Welcome Banner */}
        <section className="rounded-2xl glass-panel-elevated p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <p className="text-xs text-[#C6F432]">
              {user?.organization ?? 'حساب سازمانی'}
            </p>
            <h1 className="text-xl sm:text-2xl font-bold text-[#F1F5F9]">
              خوش آمدید، {user?.fullName ?? 'کارفرما'}
            </h1>
            <p className="text-sm text-[#9CA6B8]">
              خلاصه وضعیت پروژه‌های فعال، صورتحساب‌های جاری و آخرین فعالیت‌های تیم فنی ACCESS.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <ActionLink to="/dashboard/new-request" variant="primary" size="md">
              ثبت پروژه جدید
            </ActionLink>
            <ActionLink to="/dashboard/messages" variant="silver" size="md">
              پیام به تیم فنی
            </ActionLink>
          </div>
        </section>

        {/* KPI Cards */}
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl glass-panel p-6 space-y-1.5">
            <p className="text-xs text-[#8892A4]">پروژه‌های فعال</p>
            <p className="text-2xl font-bold text-[#F1F5F9] tabular-nums">
              {activeProjects.length}
            </p>
            <p className="text-xs text-[#9CA6B8]">از مجموع {projects.length} پروژه</p>
          </div>

          <div className="rounded-2xl glass-panel p-6 space-y-1.5">
            <p className="text-xs text-[#8892A4]">مانده صورتحساب‌های باز</p>
            <p className="text-xl font-bold text-[#C6F432] tabular-nums">
              {formatToman(pendingInvoicesTotal)}
            </p>
            <p className="text-xs text-[#9CA6B8]">قابل مشاهده در بخش صورتحساب‌ها</p>
          </div>

          <div className="rounded-2xl glass-panel p-6 space-y-1.5">
            <p className="text-xs text-[#8892A4]">تیکت‌های باز</p>
            <p className="text-2xl font-bold text-[#F1F5F9] tabular-nums">
              {openTickets.length}
            </p>
            <p className="text-xs text-[#9CA6B8]">میانگین پاسخ کمتر از ۴ ساعت</p>
          </div>

          <div className="rounded-2xl glass-panel p-6 space-y-1.5">
            <p className="text-xs text-[#8892A4]">اعلان‌های خوانده‌نشده</p>
            <p className="text-2xl font-bold text-[#F1F5F9] tabular-nums">
              {notifications.filter((n) => !n.isRead).length}
            </p>
            <p className="text-xs text-[#9CA6B8]">بروزرسانی مایلستون و مالی</p>
          </div>
        </section>

        {/* Projects & Activity Timeline */}
        <section className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7 rounded-2xl glass-panel p-6 sm:p-7 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-[#F1F5F9]">پروژه‌های اخیر</h2>
              <Link
                to="/dashboard/projects"
                className="inline-flex items-center gap-1 text-xs font-medium text-[#C6F432] hover:underline"
              >
                <span>مشاهده همه</span>
                <ArrowUpLeft className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>

            <div className="divide-y divide-[rgba(196,204,216,0.1)]">
              {projects.slice(0, 4).map((prj) => {
                const statusMeta = PROJECT_STATUS_META[prj.status];
                return (
                  <Link
                    key={prj.id}
                    to={`/dashboard/projects/${prj.id}`}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-4 hover:bg-[#151D2E]/40 rounded-xl px-2 transition-colors"
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center gap-2 text-xs text-[#8892A4]">
                        <span className="font-mono text-[#C6F432] tabular-nums">
                          {prj.code}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{prj.serviceTitle}</span>
                      </div>
                      <p className="text-sm font-semibold text-[#F1F5F9] truncate">
                        {prj.title}
                      </p>
                    </div>

                    <div className="flex items-center gap-4 shrink-0 text-xs">
                      <span className="font-mono text-[#C4CCD8] tabular-nums">
                        {prj.progressPercent}%
                      </span>
                      <span className={`font-medium ${statusMeta.toneClass}`}>
                        {statusMeta.label}
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-5 rounded-2xl glass-panel p-6 sm:p-7 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-[#F1F5F9]">خط زمانی فعالیت‌ها</h2>
              <Link
                to="/dashboard/notifications"
                className="text-xs text-[#9CA6B8] hover:text-[#C6F432]"
              >
                همه اعلان‌ها
              </Link>
            </div>

            <ul className="space-y-4">
              {notifications.slice(0, 4).map((item) => (
                <li
                  key={item.id}
                  className="flex items-start gap-3 border-b silver-hairline pb-4 last:border-b-0 last:pb-0"
                >
                  <Clock className="h-4 w-4 shrink-0 text-[#C6F432] mt-1" aria-hidden="true" />
                  <div className="space-y-1">
                    <p className="text-sm font-medium text-[#F1F5F9]">{item.title}</p>
                    <p className="text-xs leading-6 text-[#9CA6B8]">{item.message}</p>
                    <p className="text-[11px] text-[#8892A4]">{item.createdAt}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </div>
    </CustomerShell>
  );
}

import { AdminShell } from './AdminShell';
import { usePlatformStore } from '../../context/PlatformStoreContext';
import { PROJECT_STATUS_META, formatToman } from '../../data/catalog';
import { InvoiceStatus, ProjectStatus } from '../../types/domain';

export function AdminAnalyticsPage() {
  const { projects, invoices, services } = usePlatformStore();

  const statusBreakdown = Object.values(ProjectStatus).map((status) => {
    const count = projects.filter((p) => p.status === status).length;
    const ratio = projects.length > 0 ? Math.round((count / projects.length) * 100) : 0;
    return {
      status,
      label: PROJECT_STATUS_META[status].label,
      count,
      ratio,
    };
  });

  const paidTotal = invoices
    .filter((i) => i.status === InvoiceStatus.PAID)
    .reduce((acc, cur) => acc + cur.amountToman, 0);
  const pendingTotal = invoices
    .filter((i) => i.status !== InvoiceStatus.PAID)
    .reduce((acc, cur) => acc + cur.amountToman, 0);

  return (
    <AdminShell breadcrumbCurrent="تحلیل و آمار">
      <div className="space-y-8">
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl glass-panel p-6 space-y-1">
            <p className="text-xs text-[#8892A4]">درآمد قطعی‌شده</p>
            <p className="text-xl font-bold text-[#C6F432] tabular-nums">
              {formatToman(paidTotal)}
            </p>
          </div>
          <div className="rounded-2xl glass-panel p-6 space-y-1">
            <p className="text-xs text-[#8892A4]">مطالبات جاری و سررسید</p>
            <p className="text-xl font-bold text-[#F1F5F9] tabular-nums">
              {formatToman(pendingTotal)}
            </p>
          </div>
          <div className="rounded-2xl glass-panel p-6 space-y-1">
            <p className="text-xs text-[#8892A4]">تنوع خدمات فعال</p>
            <p className="text-xl font-bold text-[#F1F5F9] tabular-nums">
              {services.filter((s) => s.isActive).length} سرویس
            </p>
          </div>
        </section>

        <section className="rounded-2xl glass-panel p-6 sm:p-8 space-y-5">
          <h1 className="text-base font-bold text-[#F1F5F9]">
            توزیع پروژه‌ها در چرخه ۷ مرحله‌ای
          </h1>
          <div className="space-y-4">
            {statusBreakdown.map((row) => (
              <div key={row.status} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#E6EBF2]">{row.label}</span>
                  <span className="font-mono text-[#C4CCD8] tabular-nums">
                    {row.count} پروژه ({row.ratio}%)
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-[#151D2E]">
                  <div
                    className="h-full bg-[#C6F432]"
                    style={{ width: `${row.ratio}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </AdminShell>
  );
}

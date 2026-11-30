import { useState } from 'react';
import { CheckCircle2, Clock, AlertTriangle } from 'lucide-react';
import { CustomerShell } from './CustomerShell';
import { usePlatformStore } from '../../context/PlatformStoreContext';
import { formatToman } from '../../data/catalog';
import { InvoiceStatus } from '../../types/domain';

export function CustomerInvoicesPage() {
  const { invoices } = usePlatformStore();
  const [filter, setFilter] = useState<'all' | InvoiceStatus>('all');

  const filtered =
    filter === 'all' ? invoices : invoices.filter((i) => i.status === filter);

  return (
    <CustomerShell breadcrumbCurrent="صورتحساب‌ها">
      <div className="space-y-6">
        <div className="inline-flex flex-wrap rounded-xl glass-subtle p-1">
          {[
            { id: 'all', label: 'همه صورتحساب‌ها' },
            { id: InvoiceStatus.PENDING, label: 'در انتظار پرداخت' },
            { id: InvoiceStatus.OVERDUE, label: 'سررسید گذشته' },
            { id: InvoiceStatus.PAID, label: 'پرداخت‌شده' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id as 'all' | InvoiceStatus)}
              className={`min-h-[36px] rounded-lg px-4 text-xs font-medium cursor-pointer ${
                filter === tab.id
                  ? 'bg-[#C6F432] text-[#05070B] font-semibold'
                  : 'text-[#9CA6B8]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="overflow-x-auto rounded-2xl glass-panel">
          <table className="w-full text-right border-collapse">
            <thead>
              <tr className="border-b silver-hairline text-xs text-[#8892A4]">
                <th className="py-3.5 px-5 font-medium">شماره فاکتور</th>
                <th className="py-3.5 px-5 font-medium">شرح و پروژه</th>
                <th className="py-3.5 px-5 font-medium">تاریخ صدور</th>
                <th className="py-3.5 px-5 font-medium">سررسید</th>
                <th className="py-3.5 px-5 font-medium">مبلغ</th>
                <th className="py-3.5 px-5 font-medium">وضعیت</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[rgba(196,204,216,0.08)] text-sm">
              {filtered.map((inv) => (
                <tr key={inv.id} className="hover:bg-[#151D2E]/40">
                  <td className="py-4 px-5 font-mono text-xs text-[#C6F432] tabular-nums whitespace-nowrap">
                    {inv.invoiceNumber}
                  </td>
                  <td className="py-4 px-5">
                    <p className="font-medium text-[#F1F5F9]">{inv.title}</p>
                    <p className="text-xs text-[#8892A4] mt-0.5">{inv.projectTitle}</p>
                  </td>
                  <td className="py-4 px-5 text-xs text-[#C4CCD8] tabular-nums whitespace-nowrap">
                    {inv.issuedDate}
                  </td>
                  <td className="py-4 px-5 text-xs text-[#C4CCD8] tabular-nums whitespace-nowrap">
                    {inv.dueDate}
                  </td>
                  <td className="py-4 px-5 text-xs font-semibold text-[#F1F5F9] tabular-nums whitespace-nowrap">
                    {formatToman(inv.amountToman)}
                  </td>
                  <td className="py-4 px-5 text-xs whitespace-nowrap">
                    {inv.status === InvoiceStatus.PAID && (
                      <span className="inline-flex items-center gap-1.5 text-emerald-400">
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>پرداخت‌شده</span>
                      </span>
                    )}
                    {inv.status === InvoiceStatus.PENDING && (
                      <span className="inline-flex items-center gap-1.5 text-amber-300">
                        <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>در انتظار تسویه</span>
                      </span>
                    )}
                    {inv.status === InvoiceStatus.OVERDUE && (
                      <span className="inline-flex items-center gap-1.5 text-rose-400">
                        <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>سررسید گذشته</span>
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </CustomerShell>
  );
}

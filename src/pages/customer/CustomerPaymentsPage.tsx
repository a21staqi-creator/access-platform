import { CheckCircle2 } from 'lucide-react';
import { CustomerShell } from './CustomerShell';
import { usePlatformStore } from '../../context/PlatformStoreContext';
import { formatToman } from '../../data/catalog';

export function CustomerPaymentsPage() {
  const { payments } = usePlatformStore();

  const totalSettled = payments.reduce((acc, cur) => acc + cur.amountToman, 0);

  return (
    <CustomerShell breadcrumbCurrent="تاریخچه پرداخت‌ها">
      <div className="space-y-6">
        <div className="rounded-2xl glass-panel p-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs text-[#8892A4]">مجموع پرداخت‌های تسویه‌شده</p>
            <p className="mt-1 text-2xl font-bold text-[#C6F432] tabular-nums">
              {formatToman(totalSettled)}
            </p>
          </div>
          <p className="text-xs text-[#9CA6B8]">
            تعداد تراکنش‌های ثبت‌شده: <span className="tabular-nums text-[#F1F5F9]">{payments.length}</span>
          </p>
        </div>

        <div className="overflow-x-auto rounded-2xl glass-panel">
          <table className="w-full text-right border-collapse">
            <thead>
              <tr className="border-b silver-hairline text-xs text-[#8892A4]">
                <th className="py-3.5 px-5 font-medium">کد مرجع پرداخت</th>
                <th className="py-3.5 px-5 font-medium">شماره فاکتور</th>
                <th className="py-3.5 px-5 font-medium">روش تسویه</th>
                <th className="py-3.5 px-5 font-medium">زمان ثبت</th>
                <th className="py-3.5 px-5 font-medium">مبلغ</th>
                <th className="py-3.5 px-5 font-medium">وضعیت</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[rgba(196,204,216,0.08)] text-sm">
              {payments.map((pay) => (
                <tr key={pay.id} className="hover:bg-[#151D2E]/40">
                  <td className="py-4 px-5 font-mono text-xs text-[#C6F432] tabular-nums whitespace-nowrap">
                    {pay.referenceCode}
                  </td>
                  <td className="py-4 px-5 font-mono text-xs text-[#C4CCD8] tabular-nums whitespace-nowrap">
                    {pay.invoiceNumber}
                  </td>
                  <td className="py-4 px-5 text-xs text-[#E6EBF2]">{pay.method}</td>
                  <td className="py-4 px-5 text-xs text-[#9CA6B8] tabular-nums whitespace-nowrap">
                    {pay.paidAt}
                  </td>
                  <td className="py-4 px-5 text-xs font-semibold text-[#F1F5F9] tabular-nums whitespace-nowrap">
                    {formatToman(pay.amountToman)}
                  </td>
                  <td className="py-4 px-5 text-xs whitespace-nowrap">
                    <span className="inline-flex items-center gap-1.5 text-emerald-400">
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>تسویه‌شده</span>
                    </span>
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

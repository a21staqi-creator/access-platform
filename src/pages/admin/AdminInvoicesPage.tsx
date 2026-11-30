import { useState, type FormEvent } from 'react';
import { AdminShell } from './AdminShell';
import { usePlatformStore } from '../../context/PlatformStoreContext';
import { formatToman } from '../../data/catalog';
import { InvoiceStatus } from '../../types/domain';
import { ActionButton } from '../../components/ui/Button';

export function AdminInvoicesPage() {
  const { invoices, projects, createInvoice, updateInvoiceStatus } = usePlatformStore();

  const [projectId, setProjectId] = useState(projects[0]?.id ?? '');
  const [title, setTitle] = useState('');
  const [amountToman, setAmountToman] = useState('150000000');
  const [dueDate, setDueDate] = useState('۱۴۰۴/۱۰/۱۰');

  function handleIssue(event: FormEvent) {
    event.preventDefault();
    const numeric = Number(amountToman);
    if (!projectId || title.trim().length < 4 || Number.isNaN(numeric) || numeric <= 0) {
      return;
    }
    createInvoice({
      projectId,
      title: title.trim(),
      amountToman: numeric,
      dueDate: dueDate.trim(),
    });
    setTitle('');
  }

  return (
    <AdminShell breadcrumbCurrent="مدیریت صورتحساب‌ها">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-8 overflow-x-auto rounded-2xl glass-panel">
          <table className="w-full text-right border-collapse">
            <thead>
              <tr className="border-b silver-hairline text-xs text-[#8892A4]">
                <th className="py-3.5 px-5 font-medium">شماره</th>
                <th className="py-3.5 px-5 font-medium">سازمان و شرح</th>
                <th className="py-3.5 px-5 font-medium">مبلغ</th>
                <th className="py-3.5 px-5 font-medium">سررسید</th>
                <th className="py-3.5 px-5 font-medium">تغییر وضعیت</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[rgba(196,204,216,0.08)] text-sm">
              {invoices.map((inv) => (
                <tr key={inv.id} className="hover:bg-[#151D2E]/40">
                  <td className="py-4 px-5 font-mono text-xs text-[#C6F432] tabular-nums whitespace-nowrap">
                    {inv.invoiceNumber}
                  </td>
                  <td className="py-4 px-5">
                    <p className="font-semibold text-[#F1F5F9]">{inv.title}</p>
                    <p className="text-xs text-[#8892A4] mt-0.5">{inv.organization}</p>
                  </td>
                  <td className="py-4 px-5 text-xs font-semibold text-[#F1F5F9] tabular-nums whitespace-nowrap">
                    {formatToman(inv.amountToman)}
                  </td>
                  <td className="py-4 px-5 text-xs text-[#C4CCD8] tabular-nums whitespace-nowrap">
                    {inv.dueDate}
                  </td>
                  <td className="py-4 px-5 whitespace-nowrap">
                    <select
                      aria-label={`وضعیت فاکتور ${inv.invoiceNumber}`}
                      value={inv.status}
                      onChange={(e) =>
                        updateInvoiceStatus(inv.id, e.target.value as InvoiceStatus)
                      }
                      className="h-9 rounded-lg border silver-hairline bg-[#05070B] px-2.5 text-xs text-[#F1F5F9]"
                    >
                      <option value={InvoiceStatus.PENDING}>در انتظار پرداخت</option>
                      <option value={InvoiceStatus.PAID}>پرداخت‌شده</option>
                      <option value={InvoiceStatus.OVERDUE}>سررسید گذشته</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <form
          onSubmit={handleIssue}
          className="lg:col-span-4 rounded-2xl glass-panel p-6 space-y-4 h-fit"
        >
          <h1 className="text-base font-bold text-[#F1F5F9]">صدور صورتحساب جدید</h1>
          <div>
            <label htmlFor="inv-prj" className="block text-xs text-[#C4CCD8] mb-1.5">
              پروژه
            </label>
            <select
              id="inv-prj"
              value={projectId}
              onChange={(e) => setProjectId(e.target.value)}
              className="h-10 w-full rounded-xl border silver-hairline bg-[#05070B]/80 px-3 text-xs text-[#F1F5F9]"
            >
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.code} — {p.organization}
                </option>
              ))}
            </select>
          </div>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="شرح صورتحساب..."
            aria-label="شرح صورتحساب"
            className="h-11 w-full rounded-xl border silver-hairline bg-[#05070B]/80 px-4 text-sm text-[#F1F5F9]"
          />
          <input
            type="number"
            dir="ltr"
            value={amountToman}
            onChange={(e) => setAmountToman(e.target.value)}
            placeholder="مبلغ به تومان"
            aria-label="مبلغ به تومان"
            className="h-11 w-full rounded-xl border silver-hairline bg-[#05070B]/80 px-4 text-sm text-[#F1F5F9] text-left tabular-nums"
          />
          <input
            type="text"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            placeholder="تاریخ سررسید"
            aria-label="تاریخ سررسید"
            className="h-11 w-full rounded-xl border silver-hairline bg-[#05070B]/80 px-4 text-sm text-[#F1F5F9] tabular-nums"
          />
          <ActionButton
            type="submit"
            variant="primary"
            size="md"
            className="w-full"
            disabled={title.trim().length < 4}
          >
            صدور صورتحساب
          </ActionButton>
        </form>
      </div>
    </AdminShell>
  );
}

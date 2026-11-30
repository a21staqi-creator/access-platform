import { useState, type FormEvent } from 'react';
import { AdminShell } from './AdminShell';
import { usePlatformStore } from '../../context/PlatformStoreContext';
import { useAuth } from '../../context/AuthContext';
import { TicketStatus, UserRole } from '../../types/domain';
import { ActionButton } from '../../components/ui/Button';

export function AdminSupportPage() {
  const { tickets, replySupportTicket, updateTicketStatus } = usePlatformStore();
  const { user } = useAuth();
  const [selectedId, setSelectedId] = useState(tickets[0]?.id ?? '');
  const [reply, setReply] = useState('');

  const active = tickets.find((t) => t.id === selectedId) ?? tickets[0];

  function handleReply(event: FormEvent) {
    event.preventDefault();
    if (!active || reply.trim().length < 2) return;
    replySupportTicket(
      active.id,
      user?.fullName ?? 'مدیریت ACCESS',
      UserRole.ADMIN,
      reply.trim(),
      TicketStatus.IN_PROGRESS
    );
    setReply('');
  }

  return (
    <AdminShell breadcrumbCurrent="مدیریت پشتیبانی">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-5 rounded-2xl glass-panel p-5 space-y-3 h-fit">
          <h1 className="text-base font-bold text-[#F1F5F9]">صف تیکت‌های مشتریان</h1>
          {tickets.map((tck) => (
            <button
              key={tck.id}
              type="button"
              onClick={() => setSelectedId(tck.id)}
              className={`w-full rounded-xl p-3.5 text-start border cursor-pointer ${
                active?.id === tck.id
                  ? 'bg-[#151D2E] border-[#C6F432]/50'
                  : 'border-transparent hover:bg-[#0F1522]'
              }`}
            >
              <div className="flex items-center justify-between text-xs">
                <span className="font-mono text-[#C6F432] tabular-nums">
                  {tck.ticketCode}
                </span>
                <span className="text-[#8892A4]">{tck.organization}</span>
              </div>
              <p className="mt-1 text-sm font-medium text-[#F1F5F9] truncate">
                {tck.subject}
              </p>
            </button>
          ))}
        </div>

        <div className="lg:col-span-7 rounded-2xl glass-panel p-6 sm:p-7 space-y-5">
          {active ? (
            <>
              <div className="flex flex-wrap items-center justify-between gap-4 border-b silver-hairline pb-4">
                <div>
                  <p className="font-mono text-xs text-[#C6F432] tabular-nums">
                    {active.ticketCode} · {active.ownerName}
                  </p>
                  <h2 className="mt-1 text-lg font-bold text-[#F1F5F9]">{active.subject}</h2>
                </div>

                <select
                  aria-label="تغییر وضعیت تیکت"
                  value={active.status}
                  onChange={(e) =>
                    updateTicketStatus(active.id, e.target.value as TicketStatus)
                  }
                  className="h-9 rounded-lg border silver-hairline bg-[#05070B] px-3 text-xs text-[#F1F5F9]"
                >
                  <option value={TicketStatus.OPEN}>باز</option>
                  <option value={TicketStatus.IN_PROGRESS}>در دست بررسی</option>
                  <option value={TicketStatus.WAITING_CUSTOMER}>در انتظار مشتری</option>
                  <option value={TicketStatus.RESOLVED}>بسته‌شده</option>
                </select>
              </div>

              <p className="text-sm leading-7 text-[#C4CCD8]">{active.description}</p>

              <div className="space-y-3">
                {active.replies.map((rep) => (
                  <div
                    key={rep.id}
                    className="rounded-xl border silver-hairline bg-[#05070B]/70 p-4 space-y-1"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-[#C6F432]">
                        {rep.authorName}
                      </span>
                      <span className="text-[#8892A4] tabular-nums">{rep.createdAt}</span>
                    </div>
                    <p className="text-sm text-[#E6EBF2] leading-7">{rep.text}</p>
                  </div>
                ))}
              </div>

              <form onSubmit={handleReply} className="flex gap-2 pt-2">
                <input
                  type="text"
                  value={reply}
                  onChange={(e) => setReply(e.target.value)}
                  placeholder="پاسخ رسمی تیم پشتیبانی..."
                  aria-label="پاسخ پشتیبانی"
                  className="h-11 flex-1 rounded-xl border silver-hairline bg-[#05070B]/80 px-4 text-sm text-[#F1F5F9]"
                />
                <ActionButton
                  type="submit"
                  variant="primary"
                  size="md"
                  disabled={reply.trim().length < 2}
                >
                  ثبت پاسخ
                </ActionButton>
              </form>
            </>
          ) : (
            <p className="text-sm text-[#8892A4]">تیکتی انتخاب نشده است.</p>
          )}
        </div>
      </div>
    </AdminShell>
  );
}

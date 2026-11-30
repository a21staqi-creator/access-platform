import { useState, type FormEvent } from 'react';
import { CustomerShell } from './CustomerShell';
import { usePlatformStore } from '../../context/PlatformStoreContext';
import { useAuth } from '../../context/AuthContext';
import { TicketStatus, UserRole } from '../../types/domain';
import { ActionButton } from '../../components/ui/Button';

export function CustomerSupportPage() {
  const { tickets, projects, createSupportTicket, replySupportTicket } =
    usePlatformStore();
  const { user } = useAuth();

  const [selectedTicketId, setSelectedTicketId] = useState(tickets[0]?.id ?? '');
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [projectCode, setProjectCode] = useState(projects[0]?.code ?? '');
  const [priority, setPriority] = useState<'normal' | 'high' | 'urgent'>('normal');
  const [replyDraft, setReplyDraft] = useState('');

  const activeTicket = tickets.find((t) => t.id === selectedTicketId) ?? tickets[0];

  function handleCreate(event: FormEvent) {
    event.preventDefault();
    if (subject.trim().length < 4 || description.trim().length < 8) return;
    const created = createSupportTicket({
      ownerName: user?.fullName ?? 'کارفرما',
      organization: user?.organization ?? 'سازمان',
      projectCode,
      subject: subject.trim(),
      description: description.trim(),
      priority,
    });
    setSelectedTicketId(created.id);
    setSubject('');
    setDescription('');
  }

  function handleReply(event: FormEvent) {
    event.preventDefault();
    if (!activeTicket || replyDraft.trim().length < 2) return;
    replySupportTicket(
      activeTicket.id,
      user?.fullName ?? 'کارفرما',
      user?.role ?? UserRole.CUSTOMER,
      replyDraft.trim()
    );
    setReplyDraft('');
  }

  return (
    <CustomerShell breadcrumbCurrent="مرکز پشتیبانی">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Ticket List + Create Form */}
        <div className="lg:col-span-5 space-y-6">
          <div className="rounded-2xl glass-panel p-5 space-y-3">
            <h1 className="text-base font-bold text-[#F1F5F9]">تیکت‌های ثبت‌شده</h1>
            <div className="space-y-2">
              {tickets.map((tck) => (
                <button
                  key={tck.id}
                  type="button"
                  onClick={() => setSelectedTicketId(tck.id)}
                  className={`w-full rounded-xl p-3.5 text-start border transition-colors cursor-pointer ${
                    activeTicket?.id === tck.id
                      ? 'bg-[#151D2E] border-[#C6F432]/50'
                      : 'border-transparent hover:bg-[#0F1522]'
                  }`}
                >
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-mono text-[#C6F432] tabular-nums">
                      {tck.ticketCode}
                    </span>
                    <span className="text-[#8892A4]">
                      {tck.status === TicketStatus.RESOLVED
                        ? 'بسته‌شده'
                        : tck.status === TicketStatus.IN_PROGRESS
                          ? 'در دست بررسی'
                          : 'باز'}
                    </span>
                  </div>
                  <p className="mt-1 text-sm font-medium text-[#F1F5F9] truncate">
                    {tck.subject}
                  </p>
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={handleCreate} className="rounded-2xl glass-panel p-6 space-y-4">
            <h2 className="text-base font-bold text-[#F1F5F9]">ثبت تیکت پشتیبانی جدید</h2>
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="موضوع تیکت..."
              aria-label="موضوع تیکت"
              className="h-11 w-full rounded-xl border silver-hairline bg-[#05070B]/80 px-4 text-sm text-[#F1F5F9] focus:border-[#C6F432] focus:outline-none"
            />
            <div className="grid grid-cols-2 gap-3">
              <select
                aria-label="پروژه مرتبط"
                value={projectCode}
                onChange={(e) => setProjectCode(e.target.value)}
                className="h-10 rounded-xl border silver-hairline bg-[#05070B]/80 px-3 text-xs text-[#F1F5F9]"
              >
                {projects.map((p) => (
                  <option key={p.code} value={p.code}>
                    {p.code}
                  </option>
                ))}
              </select>
              <select
                aria-label="اولویت"
                value={priority}
                onChange={(e) =>
                  setPriority(e.target.value as 'normal' | 'high' | 'urgent')
                }
                className="h-10 rounded-xl border silver-hairline bg-[#05070B]/80 px-3 text-xs text-[#F1F5F9]"
              >
                <option value="normal">عادی</option>
                <option value="high">بالا</option>
                <option value="urgent">فوری</option>
              </select>
            </div>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="توضیحات فنی درخواست..."
              aria-label="توضیحات تیکت"
              className="w-full rounded-xl border silver-hairline bg-[#05070B]/80 p-3 text-sm text-[#F1F5F9] focus:border-[#C6F432] focus:outline-none"
            />
            <ActionButton
              type="submit"
              variant="primary"
              size="md"
              className="w-full"
              disabled={subject.trim().length < 4 || description.trim().length < 8}
            >
              ارسال تیکت جدید
            </ActionButton>
          </form>
        </div>

        {/* Active Ticket Conversation */}
        <div className="lg:col-span-7 rounded-2xl glass-panel p-6 sm:p-7 space-y-5 h-fit">
          {activeTicket ? (
            <>
              <div className="border-b silver-hairline pb-4 space-y-1.5">
                <div className="flex items-center justify-between text-xs text-[#8892A4]">
                  <span className="font-mono text-[#C6F432] tabular-nums">
                    {activeTicket.ticketCode}
                  </span>
                  <span className="tabular-nums">{activeTicket.updatedAt}</span>
                </div>
                <h2 className="text-lg font-bold text-[#F1F5F9]">{activeTicket.subject}</h2>
                <p className="text-sm leading-7 text-[#C4CCD8]">
                  {activeTicket.description}
                </p>
              </div>

              <div className="space-y-3">
                {activeTicket.replies.map((rep) => (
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
                  value={replyDraft}
                  onChange={(e) => setReplyDraft(e.target.value)}
                  placeholder="پاسخ یا تکمیل اطلاعات تیکت..."
                  aria-label="متن پاسخ تیکت"
                  className="h-11 flex-1 rounded-xl border silver-hairline bg-[#05070B]/80 px-4 text-sm text-[#F1F5F9] focus:border-[#C6F432] focus:outline-none"
                />
                <ActionButton
                  type="submit"
                  variant="silver"
                  size="md"
                  disabled={replyDraft.trim().length < 2}
                >
                  ارسال پاسخ
                </ActionButton>
              </form>
            </>
          ) : (
            <p className="text-sm text-[#8892A4]">یک تیکت را از لیست انتخاب کنید.</p>
          )}
        </div>
      </div>
    </CustomerShell>
  );
}

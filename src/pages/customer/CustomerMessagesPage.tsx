import { useState, type FormEvent } from 'react';
import { Send } from 'lucide-react';
import { CustomerShell } from './CustomerShell';
import { usePlatformStore } from '../../context/PlatformStoreContext';
import { useAuth } from '../../context/AuthContext';
import { UserRole } from '../../types/domain';
import { ActionButton } from '../../components/ui/Button';

export function CustomerMessagesPage() {
  const { projects, messages, sendProjectMessage } = usePlatformStore();
  const { user } = useAuth();
  const [selectedProjectId, setSelectedProjectId] = useState(projects[0]?.id ?? '');
  const [draft, setDraft] = useState('');

  const activeProject = projects.find((p) => p.id === selectedProjectId) ?? projects[0];
  const thread = messages.filter((m) => m.projectId === activeProject?.id);

  function handleSend(event: FormEvent) {
    event.preventDefault();
    if (!activeProject || draft.trim().length < 2) return;
    sendProjectMessage(
      activeProject.id,
      user?.fullName ?? 'کارفرما',
      user?.role ?? UserRole.CUSTOMER,
      draft.trim()
    );
    setDraft('');
  }

  return (
    <CustomerShell breadcrumbCurrent="پیام‌ها">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 min-h-[540px]">
        {/* Project Threads List */}
        <aside className="lg:col-span-4 rounded-2xl glass-panel p-4 space-y-2">
          <p className="px-2 py-1 text-xs font-semibold text-[#8892A4]">
            کانال‌های گفتگو بر اساس پروژه
          </p>
          {projects.map((prj) => {
            const active = prj.id === activeProject?.id;
            return (
              <button
                key={prj.id}
                type="button"
                onClick={() => setSelectedProjectId(prj.id)}
                className={`w-full rounded-xl p-3.5 text-start transition-colors cursor-pointer border ${
                  active
                    ? 'bg-[#151D2E] border-[#C6F432]/50 text-[#F1F5F9]'
                    : 'bg-transparent border-transparent text-[#9CA6B8] hover:bg-[#0F1522]'
                }`}
              >
                <p className="font-mono text-[11px] text-[#C6F432] tabular-nums">
                  {prj.code}
                </p>
                <p className="text-sm font-medium mt-0.5 truncate">{prj.title}</p>
              </button>
            );
          })}
        </aside>

        {/* Active Conversation */}
        <div className="lg:col-span-8 flex flex-col rounded-2xl glass-panel overflow-hidden">
          <div className="border-b silver-hairline px-6 py-4">
            <h1 className="text-base font-bold text-[#F1F5F9]">
              {activeProject?.title ?? 'انتخاب پروژه'}
            </h1>
            <p className="text-xs text-[#8892A4] mt-0.5">
              راهبر فنی: {activeProject?.leadEngineer}
            </p>
          </div>

          <div className="flex-1 space-y-4 p-6 overflow-y-auto max-h-[420px]">
            {thread.length === 0 ? (
              <p className="text-sm text-[#8892A4] text-center py-12">
                هنوز پیامی در این گفتگو ثبت نشده است.
              </p>
            ) : (
              thread.map((msg) => (
                <div
                  key={msg.id}
                  className="rounded-xl border silver-hairline bg-[#05070B]/70 p-4 space-y-1.5"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#C6F432]">{msg.senderName}</span>
                    <span className="text-[#8892A4] tabular-nums">{msg.sentAt}</span>
                  </div>
                  <p className="text-sm text-[#E6EBF2] leading-7">{msg.body}</p>
                </div>
              ))
            )}
          </div>

          <form
            onSubmit={handleSend}
            className="border-t silver-hairline p-4 flex items-center gap-3"
          >
            <input
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="پیام خود را بنویسید..."
              aria-label="متن پیام"
              className="h-11 flex-1 rounded-xl border silver-hairline bg-[#05070B]/80 px-4 text-sm text-[#F1F5F9] focus:border-[#C6F432] focus:outline-none"
            />
            <ActionButton
              type="submit"
              variant="primary"
              size="md"
              disabled={draft.trim().length < 2}
            >
              <Send className="h-4 w-4" aria-hidden="true" />
              <span>ارسال</span>
            </ActionButton>
          </form>
        </div>
      </div>
    </CustomerShell>
  );
}

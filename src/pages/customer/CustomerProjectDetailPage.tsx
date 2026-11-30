import { useState, type ChangeEvent, type FormEvent } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowRight, Paperclip, Send } from 'lucide-react';
import { CustomerShell } from './CustomerShell';
import { usePlatformStore } from '../../context/PlatformStoreContext';
import { useAuth } from '../../context/AuthContext';
import { PROJECT_STATUS_META } from '../../data/catalog';
import { validateSafeAttachment } from '../../services/apiClient';
import { MilestoneStatus, UserRole } from '../../types/domain';
import { ActionButton, ActionLink } from '../../components/ui/Button';

export function CustomerProjectDetailPage() {
  const { id } = useParams<{ id: string }>();
  const {
    projects,
    messages,
    addProjectAttachment,
    sendProjectMessage,
  } = usePlatformStore();
  const { user } = useAuth();

  const [newMessage, setNewMessage] = useState('');
  const [uploadError, setUploadError] = useState<string | null>(null);

  const project = projects.find((p) => p.id === id);

  if (!project) {
    return (
      <CustomerShell breadcrumbCurrent="جزئیات پروژه">
        <div className="rounded-2xl glass-panel p-12 text-center space-y-4">
          <h1 className="text-xl font-bold text-[#F1F5F9]">پروژه مورد نظر یافت نشد</h1>
          <ActionLink to="/dashboard/projects" variant="primary" size="md">
            بازگشت به فهرست پروژه‌ها
          </ActionLink>
        </div>
      </CustomerShell>
    );
  }

  const statusMeta = PROJECT_STATUS_META[project.status];
  const projectMessages = messages.filter((m) => m.projectId === project.id);

  function handleUpload(event: ChangeEvent<HTMLInputElement>) {
    setUploadError(null);
    const file = event.target.files?.[0];
    if (!file || !project) return;
    const err = validateSafeAttachment(file);
    if (err) {
      setUploadError(err);
      return;
    }
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
    addProjectAttachment(project.id, {
      id: `att-${Date.now()}`,
      fileName: file.name,
      mimeType: file.type,
      sizeBytes: file.size,
      r2ObjectKey: `projects/${project.code}/${Date.now()}-${safeName}`,
      uploadedAt: 'هم‌اکنون',
      uploadedBy: user?.fullName ?? 'کارفرما',
    });
    event.target.value = '';
  }

  function handleSendMessage(event: FormEvent) {
    event.preventDefault();
    if (!project || newMessage.trim().length < 2) return;
    sendProjectMessage(
      project.id,
      user?.fullName ?? 'کارفرما',
      user?.role ?? UserRole.CUSTOMER,
      newMessage.trim()
    );
    setNewMessage('');
  }

  return (
    <CustomerShell breadcrumbCurrent={project.code}>
      <div className="space-y-8">
        <div>
          <Link
            to="/dashboard/projects"
            className="inline-flex items-center gap-2 text-xs text-[#9CA6B8] hover:text-[#C6F432]"
          >
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
            <span>بازگشت به پروژه‌های من</span>
          </Link>
        </div>

        {/* Summary Header */}
        <section className="rounded-2xl glass-panel-elevated p-6 sm:p-8 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#8892A4]">
                <span className="font-mono text-[#C6F432] tabular-nums">
                  {project.code}
                </span>
                <span aria-hidden="true">·</span>
                <span>{project.serviceTitle}</span>
                <span aria-hidden="true">·</span>
                <span>راهبر فنی: {project.leadEngineer}</span>
              </div>
              <h1 className="text-xl sm:text-2xl font-bold text-[#F1F5F9]">
                {project.title}
              </h1>
            </div>

            <span className={`text-sm font-semibold ${statusMeta.toneClass}`}>
              {statusMeta.label}
            </span>
          </div>

          <p className="text-sm leading-7 text-[#9CA6B8]">{project.requirements}</p>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 border-t silver-hairline pt-4 text-xs">
            <div>
              <p className="text-[#8892A4]">پیشرفت کلی</p>
              <p className="mt-1 font-mono text-base font-bold text-[#C6F432] tabular-nums">
                {project.progressPercent}%
              </p>
            </div>
            <div>
              <p className="text-[#8892A4]">تاریخ ثبت</p>
              <p className="mt-1 text-[#E6EBF2] tabular-nums">{project.submittedAt}</p>
            </div>
            <div>
              <p className="text-[#8892A4]">موعد هدف</p>
              <p className="mt-1 text-[#E6EBF2] tabular-nums">{project.targetRelease}</p>
            </div>
            <div>
              <p className="text-[#8892A4]">محرمانگی (NDA)</p>
              <p className="mt-1 text-[#E6EBF2]">
                {project.requiresNda ? 'توافق‌نامه فعال' : 'استاندارد'}
              </p>
            </div>
          </div>
        </section>

        {/* Milestones */}
        <section className="rounded-2xl glass-panel p-6 sm:p-7 space-y-4">
          <h2 className="text-base font-bold text-[#F1F5F9]">مایلستون‌ها و مراحل اجرا</h2>
          {project.milestones.length === 0 ? (
            <p className="text-sm text-[#8892A4]">
              مایلستون‌های اجرایی پس از اتمام بررسی فنی و تأیید محدوده در این بخش منتشر می‌شوند.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-right border-collapse">
                <thead>
                  <tr className="border-b silver-hairline text-xs text-[#8892A4]">
                    <th className="py-3 px-4 font-medium">کد</th>
                    <th className="py-3 px-4 font-medium">عنوان</th>
                    <th className="py-3 px-4 font-medium">فاز</th>
                    <th className="py-3 px-4 font-medium">موعد</th>
                    <th className="py-3 px-4 font-medium">پیشرفت</th>
                    <th className="py-3 px-4 font-medium">وضعیت</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[rgba(196,204,216,0.08)] text-sm">
                  {project.milestones.map((ms) => (
                    <tr key={ms.id}>
                      <td className="py-3.5 px-4 font-mono text-xs text-[#8892A4] tabular-nums">
                        {ms.code}
                      </td>
                      <td className="py-3.5 px-4">
                        <p className="font-medium text-[#F1F5F9]">{ms.title}</p>
                        <p className="text-xs text-[#8892A4] mt-0.5">
                          {ms.deliverableNote}
                        </p>
                      </td>
                      <td className="py-3.5 px-4 text-xs text-[#C4CCD8]">{ms.phase}</td>
                      <td className="py-3.5 px-4 text-xs text-[#C4CCD8] tabular-nums">
                        {ms.dueDate}
                      </td>
                      <td className="py-3.5 px-4 font-mono text-xs text-[#F1F5F9] tabular-nums">
                        {ms.progressPercent}%
                      </td>
                      <td className="py-3.5 px-4 text-xs">
                        {ms.status === MilestoneStatus.COMPLETED && (
                          <span className="text-emerald-400">تکمیل‌شده</span>
                        )}
                        {ms.status === MilestoneStatus.IN_PROGRESS && (
                          <span className="text-[#C6F432]">در حال اجرا</span>
                        )}
                        {ms.status === MilestoneStatus.IN_REVIEW && (
                          <span className="text-amber-300">در انتظار بازبینی</span>
                        )}
                        {ms.status === MilestoneStatus.SCHEDULED && (
                          <span className="text-[#8892A4]">زمان‌بندی‌شده</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Attachments & Team Communication */}
        <section className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-5 rounded-2xl glass-panel p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-bold text-[#F1F5F9]">فایل‌های پیوست (R2)</h2>
              <label className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-lg border silver-hairline bg-[#0F1522] px-3 text-xs text-[#C6F432]">
                <Paperclip className="h-3.5 w-3.5" aria-hidden="true" />
                <span>افزودن فایل</span>
                <input
                  type="file"
                  accept=".pdf,.png,.jpg,.jpeg,.webp,.txt,.docx"
                  onChange={handleUpload}
                  className="sr-only"
                />
              </label>
            </div>

            {uploadError && <p className="text-xs text-rose-400">{uploadError}</p>}

            {project.attachments.length === 0 ? (
              <p className="text-xs text-[#8892A4] py-4">
                هنوز فایلی برای این پروژه بارگذاری نشده است.
              </p>
            ) : (
              <ul className="divide-y divide-[rgba(196,204,216,0.08)]">
                {project.attachments.map((att) => (
                  <li key={att.id} className="py-3 space-y-1 text-xs">
                    <p className="font-medium text-[#F1F5F9]" dir="ltr">
                      {att.fileName}
                    </p>
                    <p className="text-[#8892A4] tabular-nums">
                      {(att.sizeBytes / 1024).toFixed(0)} KB · {att.uploadedBy} ·{' '}
                      {att.uploadedAt}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="lg:col-span-7 rounded-2xl glass-panel p-6 space-y-4">
            <h2 className="text-base font-bold text-[#F1F5F9]">گفتگو با تیم مهندسی ACCESS</h2>

            <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
              {projectMessages.length === 0 ? (
                <p className="text-xs text-[#8892A4] py-4">
                  هنوز پیامی در این پروژه ثبت نشده است.
                </p>
              ) : (
                projectMessages.map((msg) => (
                  <div
                    key={msg.id}
                    className="rounded-xl border silver-hairline bg-[#05070B]/70 p-4 space-y-1.5"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-[#C6F432]">
                        {msg.senderName}
                      </span>
                      <span className="text-[#8892A4] tabular-nums">{msg.sentAt}</span>
                    </div>
                    <p className="text-sm text-[#E6EBF2] leading-7">{msg.body}</p>
                  </div>
                ))
              )}
            </div>

            <form onSubmit={handleSendMessage} className="flex gap-2 pt-2">
              <input
                type="text"
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                placeholder="پیام خود را برای تیم پروژه بنویسید..."
                aria-label="متن پیام پروژه"
                className="h-11 flex-1 rounded-xl border silver-hairline bg-[#05070B]/80 px-4 text-sm text-[#F1F5F9] placeholder:text-[#8892A4] focus:border-[#C6F432] focus:outline-none"
              />
              <ActionButton
                type="submit"
                variant="primary"
                size="md"
                disabled={newMessage.trim().length < 2}
              >
                <Send className="h-4 w-4" aria-hidden="true" />
                <span>ارسال</span>
              </ActionButton>
            </form>
          </div>
        </section>
      </div>
    </CustomerShell>
  );
}

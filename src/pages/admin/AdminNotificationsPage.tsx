import { useState, type FormEvent } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { AdminShell } from './AdminShell';
import { usePlatformStore } from '../../context/PlatformStoreContext';
import type { PlatformNotification } from '../../types/domain';
import { ActionButton } from '../../components/ui/Button';

export function AdminNotificationsPage() {
  const { notifications, broadcastNotification } = usePlatformStore();
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [category, setCategory] =
    useState<PlatformNotification['category']>('system');
  const [sentNotice, setSentNotice] = useState(false);

  function handleSend(event: FormEvent) {
    event.preventDefault();
    if (title.trim().length < 3 || message.trim().length < 6) return;
    broadcastNotification(title.trim(), message.trim(), category);
    setTitle('');
    setMessage('');
    setSentNotice(true);
    window.setTimeout(() => setSentNotice(false), 3000);
  }

  return (
    <AdminShell breadcrumbCurrent="مدیریت اعلان‌ها">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <form
          onSubmit={handleSend}
          className="lg:col-span-5 rounded-2xl glass-panel p-6 space-y-4 h-fit"
        >
          <h1 className="text-base font-bold text-[#F1F5F9]">ارسال اطلاعیه جدید</h1>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="عنوان اعلان..."
            aria-label="عنوان اعلان"
            className="h-11 w-full rounded-xl border silver-hairline bg-[#05070B]/80 px-4 text-sm text-[#F1F5F9]"
          />
          <select
            aria-label="دسته‌بندی اعلان"
            value={category}
            onChange={(e) =>
              setCategory(e.target.value as PlatformNotification['category'])
            }
            className="h-10 w-full rounded-xl border silver-hairline bg-[#05070B]/80 px-3 text-xs text-[#F1F5F9]"
          >
            <option value="system">اطلاعیه سیستمی</option>
            <option value="project">بروزرسانی پروژه</option>
            <option value="billing">امور مالی</option>
            <option value="security">هشدار امنیتی</option>
          </select>
          <textarea
            rows={4}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="متن کامل اطلاعیه برای کاربران پورتال..."
            aria-label="متن اعلان"
            className="w-full rounded-xl border silver-hairline bg-[#05070B]/80 p-4 text-sm text-[#F1F5F9]"
          />
          {sentNotice && (
            <p className="flex items-center gap-2 text-xs text-emerald-400">
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              <span>اعلان در فهرست اطلاع‌رسانی پورتال منتشر شد.</span>
            </p>
          )}
          <ActionButton
            type="submit"
            variant="primary"
            size="md"
            className="w-full"
            disabled={title.trim().length < 3 || message.trim().length < 6}
          >
            انتشار اعلان
          </ActionButton>
        </form>

        <div className="lg:col-span-7 rounded-2xl glass-panel p-6 space-y-4">
          <h2 className="text-base font-bold text-[#F1F5F9]">تاریخچه اعلان‌های ارسال‌شده</h2>
          <div className="divide-y divide-[rgba(196,204,216,0.08)]">
            {notifications.map((n) => (
              <div key={n.id} className="py-4 space-y-1">
                <div className="flex items-center justify-between text-xs text-[#8892A4]">
                  <span>{n.category}</span>
                  <span>{n.createdAt}</span>
                </div>
                <p className="text-sm font-semibold text-[#F1F5F9]">{n.title}</p>
                <p className="text-xs leading-6 text-[#9CA6B8]">{n.message}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AdminShell>
  );
}

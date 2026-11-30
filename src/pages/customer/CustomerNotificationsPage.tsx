import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCheck } from 'lucide-react';
import { CustomerShell } from './CustomerShell';
import { usePlatformStore } from '../../context/PlatformStoreContext';

export function CustomerNotificationsPage() {
  const { notifications, markNotificationRead, markAllNotificationsRead } =
    usePlatformStore();
  const [filter, setFilter] = useState<'all' | 'unread'>('all');

  const items =
    filter === 'unread' ? notifications.filter((n) => !n.isRead) : notifications;

  return (
    <CustomerShell breadcrumbCurrent="اعلان‌ها">
      <div className="max-w-4xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="inline-flex rounded-xl glass-subtle p-1">
            {[
              { id: 'all', label: 'همه اعلان‌ها' },
              { id: 'unread', label: 'خوانده‌نشده' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id as 'all' | 'unread')}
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

          <button
            type="button"
            onClick={markAllNotificationsRead}
            className="inline-flex min-h-[38px] items-center gap-2 rounded-lg border silver-hairline bg-[#090D16] px-4 text-xs text-[#C4CCD8] hover:border-[#C6F432] hover:text-[#C6F432] cursor-pointer"
          >
            <CheckCheck className="h-4 w-4" aria-hidden="true" />
            <span>علامت‌گذاری همه به‌عنوان خوانده‌شده</span>
          </button>
        </div>

        <div className="space-y-3">
          {items.length === 0 ? (
            <div className="rounded-2xl glass-panel p-10 text-center text-sm text-[#8892A4]">
              اعلان خوانده‌نشده‌ای وجود ندارد.
            </div>
          ) : (
            items.map((n) => (
              <div
                key={n.id}
                className={`rounded-2xl glass-panel p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                  !n.isRead ? 'border-[#C6F432]/40' : ''
                }`}
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-xs text-[#8892A4]">
                    {!n.isRead && (
                      <span className="text-[#C6F432] font-semibold">جدید</span>
                    )}
                    <span>{n.createdAt}</span>
                  </div>
                  <h2 className="text-sm font-bold text-[#F1F5F9]">{n.title}</h2>
                  <p className="text-xs sm:text-sm text-[#9CA6B8] leading-6">
                    {n.message}
                  </p>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  {n.actionRoute && (
                    <Link
                      to={n.actionRoute}
                      onClick={() => markNotificationRead(n.id)}
                      className="text-xs font-semibold text-[#C6F432] hover:underline"
                    >
                      مشاهده
                    </Link>
                  )}
                  {!n.isRead && (
                    <button
                      type="button"
                      onClick={() => markNotificationRead(n.id)}
                      className="text-xs text-[#9CA6B8] hover:text-[#F1F5F9] cursor-pointer"
                    >
                      خوانده شد
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </CustomerShell>
  );
}

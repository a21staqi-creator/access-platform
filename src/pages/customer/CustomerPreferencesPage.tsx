import { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { CustomerShell } from './CustomerShell';
import { usePlatformStore } from '../../context/PlatformStoreContext';

export function CustomerPreferencesPage() {
  const { preferences, updatePreferences } = usePlatformStore();
  const [saved, setSaved] = useState(false);

  function toggleAndSave(patch: Partial<typeof preferences>) {
    updatePreferences(patch);
    setSaved(true);
    window.setTimeout(() => setSaved(false), 2000);
  }

  return (
    <CustomerShell breadcrumbCurrent="ترجیحات حساب">
      <div className="max-w-3xl space-y-6">
        <section className="rounded-2xl glass-panel p-6 sm:p-8 space-y-6">
          <div className="flex items-center justify-between border-b silver-hairline pb-4">
            <div>
              <h1 className="text-xl font-bold text-[#F1F5F9]">ترجیحات اعلان و نمایش</h1>
              <p className="mt-1 text-xs text-[#9CA6B8]">
                تنظیم نحوه دریافت گزارش‌های پروژه و قالب نمایش اطلاعات در پورتال.
              </p>
            </div>
            {saved && (
              <span className="inline-flex items-center gap-1.5 text-xs text-emerald-400">
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                <span>ذخیره شد</span>
              </span>
            )}
          </div>

          <div className="space-y-4">
            {[
              {
                key: 'emailProjectUpdates' as const,
                title: 'ایمیل بروزرسانی مایلستون‌های پروژه',
                desc: 'ارسال ایمیل هنگام تغییر وضعیت فازها یا بارگذاری خروجی جدید.',
              },
              {
                key: 'emailBillingAlerts' as const,
                title: 'اعلان‌های مالی و صدور صورتحساب',
                desc: 'اطلاع‌رسانی خودکار هنگام صدور فاکتور یا یادآوری سررسید.',
              },
              {
                key: 'securityLoginAlerts' as const,
                title: 'هشدار امنیتی ورودهای جدید',
                desc: 'ارسال پیام هنگام ثبت نشست جدید روی حساب شما.',
              },
              {
                key: 'weeklyDigest' as const,
                title: 'گزارش خلاصه هفتگی وضعیت پروژه‌ها',
                desc: 'جمع‌بندی هفتگی پیشرفت تمام پروژه‌های فعال سازمان.',
              },
            ].map((item) => (
              <label
                key={item.key}
                className="flex items-center justify-between gap-4 rounded-xl border silver-hairline bg-[#05070B]/60 p-4 cursor-pointer"
              >
                <div>
                  <p className="text-sm font-medium text-[#F1F5F9]">{item.title}</p>
                  <p className="text-xs text-[#8892A4] mt-0.5">{item.desc}</p>
                </div>
                <input
                  type="checkbox"
                  checked={preferences[item.key]}
                  onChange={(e) => toggleAndSave({ [item.key]: e.target.checked })}
                  className="h-4 w-4 accent-[#C6F432] shrink-0"
                />
              </label>
            ))}
          </div>

          <div className="border-t silver-hairline pt-5 flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-[#F1F5F9]">تقویم نمایش تاریخ‌ها</p>
              <p className="text-xs text-[#8892A4]">انتخاب فرمت تاریخ در جداول پورتال</p>
            </div>
            <select
              aria-label="فرمت تقویم"
              value={preferences.calendarFormat}
              onChange={(e) =>
                toggleAndSave({
                  calendarFormat: e.target.value as 'jalali' | 'gregorian',
                })
              }
              className="h-10 rounded-xl border silver-hairline bg-[#05070B] px-3 text-xs text-[#F1F5F9]"
            >
              <option value="jalali">شمسی (جلالی)</option>
              <option value="gregorian">میلادی (ISO)</option>
            </select>
          </div>
        </section>
      </div>
    </CustomerShell>
  );
}

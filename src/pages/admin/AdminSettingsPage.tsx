import { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { AdminShell } from './AdminShell';
import { usePlatformStore } from '../../context/PlatformStoreContext';
import { WORKERS_ENDPOINTS, getAdapterMode, getConfiguredWorkerOrigin } from '../../services/apiClient';

const RBAC_MATRIX = [
  { capability: 'مشاهده و ثبت درخواست پروژه', customer: 'دارد', engineer: 'دارد', admin: 'دارد' },
  { capability: 'بارگذاری فایل پیوست روی R2', customer: 'پروژه خود', engineer: 'پروژه‌های تخصیص‌یافته', admin: 'کامل' },
  { capability: 'تغییر وضعیت ۷گانه پروژه و تخصیص مهندس', customer: 'ندارد', engineer: 'پروژه‌های خود', admin: 'کامل' },
  { capability: 'صدور صورتحساب و مدیریت مالی', customer: 'مشاهده فاکتور خود', engineer: 'ندارد', admin: 'کامل' },
  { capability: 'مدیریت کاربران، نقش‌ها و تنظیمات سیستم', customer: 'ندارد', engineer: 'ندارد', admin: 'کامل' },
];

export function AdminSettingsPage() {
  const { systemSettings, updateSystemSettings } = usePlatformStore();
  const [saved, setSaved] = useState(false);

  function savePatch(patch: Partial<typeof systemSettings>) {
    updateSystemSettings(patch);
    setSaved(true);
    window.setTimeout(() => setSaved(false), 2000);
  }

  return (
    <AdminShell breadcrumbCurrent="تنظیمات سیستم">
      <div className="space-y-8">
        {/* Workers / D1 / R2 Infrastructure */}
        <section className="rounded-2xl glass-panel p-6 sm:p-8 space-y-5">
          <div className="flex items-center justify-between">
            <h1 className="text-lg font-bold text-[#F1F5F9]">
              پیکربندی زیرساخت Cloudflare (Workers · D1 · R2)
            </h1>
            {saved && (
              <span className="inline-flex items-center gap-1.5 text-xs text-emerald-400">
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                <span>ذخیره شد</span>
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3 text-xs">
            <div className="rounded-xl border silver-hairline bg-[#05070B]/70 p-4 space-y-1">
              <p className="text-[#8892A4]">حالت آداپتور فعلی</p>
              <p className="font-mono text-sm font-semibold text-[#C6F432]">
                {getAdapterMode()}
              </p>
            </div>
            <div className="rounded-xl border silver-hairline bg-[#05070B]/70 p-4 space-y-1">
              <p className="text-[#8892A4]">D1 Database Binding</p>
              <p className="font-mono text-sm text-[#F1F5F9]">
                {systemSettings.d1DatabaseBinding}
              </p>
            </div>
            <div className="rounded-xl border silver-hairline bg-[#05070B]/70 p-4 space-y-1">
              <p className="text-[#8892A4]">R2 Storage Bucket</p>
              <p className="font-mono text-sm text-[#F1F5F9]">
                {systemSettings.r2BucketName}
              </p>
            </div>
          </div>

          <div className="rounded-xl border silver-hairline bg-[#05070B]/70 p-4 text-xs space-y-1">
            <p className="text-[#8892A4]">Workers API Origin (VITE_API_BASE_URL)</p>
            <p className="font-mono text-[#C4CCD8]">{getConfiguredWorkerOrigin()}</p>
          </div>
        </section>

        {/* Policy Toggles */}
        <section className="rounded-2xl glass-panel p-6 sm:p-8 space-y-4">
          <h2 className="text-base font-bold text-[#F1F5F9]">سیاست‌های امنیتی و ثبت‌نام</h2>
          {[
            {
              key: 'allowPublicRegistration' as const,
              title: 'اجازه ثبت‌نام عمومی سازمان‌ها',
              desc: 'در صورت غیرفعال‌سازی، حساب‌های جدید فقط توسط مدیر ایجاد می‌شوند.',
            },
            {
              key: 'requireEmailVerification' as const,
              title: 'الزام تأیید ایمیل پیش از دسترسی به پورتال',
              desc: 'کاربران تازه‌ثبت‌نام‌شده تا پیش از تأیید ایمیل امکان ثبت پروژه نخواهند داشت.',
            },
            {
              key: 'maintenanceMode' as const,
              title: 'حالت نگهداری (Maintenance Mode)',
              desc: 'مسدودسازی موقت درخواست‌های نوشتن هنگام اجرای مایگریشن D1.',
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
                checked={systemSettings[item.key]}
                onChange={(e) => savePatch({ [item.key]: e.target.checked })}
                className="h-4 w-4 accent-[#C6F432]"
              />
            </label>
          ))}
        </section>

        {/* RBAC Matrix */}
        <section className="rounded-2xl glass-panel p-6 sm:p-8 space-y-4">
          <h2 className="text-base font-bold text-[#F1F5F9]">
            ماتریس کنترل دسترسی سمت سرور (RBAC)
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-right border-collapse text-xs">
              <thead>
                <tr className="border-b silver-hairline text-[#8892A4]">
                  <th className="py-3 px-4 font-medium">عملیات</th>
                  <th className="py-3 px-4 font-medium">Customer</th>
                  <th className="py-3 px-4 font-medium">Engineer</th>
                  <th className="py-3 px-4 font-medium">Admin</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[rgba(196,204,216,0.08)]">
                {RBAC_MATRIX.map((row) => (
                  <tr key={row.capability}>
                    <td className="py-3 px-4 text-[#F1F5F9] font-medium">
                      {row.capability}
                    </td>
                    <td className="py-3 px-4 text-[#9CA6B8]">{row.customer}</td>
                    <td className="py-3 px-4 text-[#9CA6B8]">{row.engineer}</td>
                    <td className="py-3 px-4 text-[#C6F432]">{row.admin}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-[11px] text-[#8892A4]">
            تعداد مسیرهای API تعریف‌شده در آداپتور Workers:{' '}
            <span className="font-mono text-[#E6EBF2] tabular-nums">
              {Object.keys(WORKERS_ENDPOINTS).length}
            </span>
          </p>
        </section>
      </div>
    </AdminShell>
  );
}

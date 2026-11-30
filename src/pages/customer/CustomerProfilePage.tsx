import { useState, type FormEvent } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { CustomerShell } from './CustomerShell';
import { useAuth } from '../../context/AuthContext';
import { ActionButton } from '../../components/ui/Button';

export function CustomerProfilePage() {
  const { user, updateCurrentUserProfile } = useAuth();
  const [fullName, setFullName] = useState(user?.fullName ?? '');
  const [organization, setOrganization] = useState(user?.organization ?? '');
  const [phone, setPhone] = useState(user?.phone ?? '');
  const [savedNotice, setSavedNotice] = useState(false);

  function handleSave(event: FormEvent) {
    event.preventDefault();
    if (fullName.trim().length < 2) return;
    updateCurrentUserProfile({
      fullName: fullName.trim(),
      organization: organization.trim(),
      phone: phone.trim(),
    });
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 3000);
  }

  return (
    <CustomerShell breadcrumbCurrent="پروفایل من">
      <div className="max-w-3xl space-y-6">
        <div className="rounded-2xl glass-panel p-7 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b silver-hairline pb-5">
            <div>
              <h1 className="text-xl font-bold text-[#F1F5F9]">اطلاعات پروفایل و سازمان</h1>
              <p className="mt-1 text-xs text-[#9CA6B8]">
                مشخصات نماینده و نام سازمان برای صدور صورتحساب و قراردادها استفاده می‌شود.
              </p>
            </div>
            <span className="text-xs text-[#C6F432]">
              {user?.emailVerified ? 'ایمیل تأییدشده' : 'در انتظار تأیید ایمیل'}
            </span>
          </div>

          <form onSubmit={handleSave} className="space-y-5">
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="prof-name" className="block text-xs text-[#C4CCD8] mb-2">
                  نام و نام خانوادگی
                </label>
                <input
                  id="prof-name"
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="h-11 w-full rounded-xl border silver-hairline bg-[#05070B]/80 px-4 text-sm text-[#F1F5F9] focus:border-[#C6F432] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="prof-org" className="block text-xs text-[#C4CCD8] mb-2">
                  نام سازمان
                </label>
                <input
                  id="prof-org"
                  type="text"
                  value={organization}
                  onChange={(e) => setOrganization(e.target.value)}
                  className="h-11 w-full rounded-xl border silver-hairline bg-[#05070B]/80 px-4 text-sm text-[#F1F5F9] focus:border-[#C6F432] focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="prof-email" className="block text-xs text-[#C4CCD8] mb-2">
                  ایمیل اصلی حساب
                </label>
                <input
                  id="prof-email"
                  type="email"
                  dir="ltr"
                  disabled
                  value={user?.email ?? ''}
                  className="h-11 w-full rounded-xl border silver-hairline bg-[#05070B]/40 px-4 text-sm text-[#8892A4] text-left cursor-not-allowed"
                />
              </div>

              <div>
                <label htmlFor="prof-phone" className="block text-xs text-[#C4CCD8] mb-2">
                  شماره تماس مستقیم
                </label>
                <input
                  id="prof-phone"
                  type="tel"
                  dir="ltr"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="h-11 w-full rounded-xl border silver-hairline bg-[#05070B]/80 px-4 text-sm text-[#F1F5F9] focus:border-[#C6F432] focus:outline-none text-left tabular-nums"
                />
              </div>
            </div>

            {savedNotice && (
              <div className="flex items-center gap-2 text-xs text-emerald-400">
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                <span>تغییرات پروفایل در نشست فعلی ذخیره شد.</span>
              </div>
            )}

            <ActionButton type="submit" variant="primary" size="md">
              ذخیره تغییرات پروفایل
            </ActionButton>
          </form>
        </div>
      </div>
    </CustomerShell>
  );
}

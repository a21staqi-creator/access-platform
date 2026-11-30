import { useState, type FormEvent } from 'react';
import { CheckCircle2, Shield } from 'lucide-react';
import { CustomerShell } from './CustomerShell';
import { useAuth } from '../../context/AuthContext';
import { usePlatformStore } from '../../context/PlatformStoreContext';
import { ActionButton } from '../../components/ui/Button';

export function CustomerSecurityPage() {
  const { user, updateCurrentUserProfile } = useAuth();
  const { deviceSessions, revokeDeviceSession } = usePlatformStore();

  const [currentPassword, setCurrentPassword] = useState('');
  const [nextPassword, setNextPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordFeedback, setPasswordFeedback] = useState<{
    ok: boolean;
    text: string;
  } | null>(null);

  function handleChangePassword(event: FormEvent) {
    event.preventDefault();
    if (currentPassword.length < 8) {
      setPasswordFeedback({ ok: false, text: 'رمز عبور فعلی را وارد کنید.' });
      return;
    }
    if (nextPassword.length < 8 || nextPassword !== confirmPassword) {
      setPasswordFeedback({
        ok: false,
        text: 'رمز جدید باید حداقل ۸ کاراکتر بوده و با تکرار آن یکسان باشد.',
      });
      return;
    }
    setPasswordFeedback({
      ok: true,
      text: 'درخواست تغییر رمز عبور در پیش‌نمایش ثبت شد. در محیط Cloudflare Workers هش جدید در جدول users ذخیره و نشست‌های قبلی باطل می‌شوند.',
    });
    setCurrentPassword('');
    setNextPassword('');
    setConfirmPassword('');
  }

  return (
    <CustomerShell breadcrumbCurrent="تنظیمات امنیتی">
      <div className="max-w-4xl space-y-8">
        {/* Two-Factor Readiness */}
        <section className="rounded-2xl glass-panel p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-[#C6F432]">
              <Shield className="h-4 w-4" aria-hidden="true" />
              <h1 className="text-base font-bold text-[#F1F5F9]">
                تأیید هویت دومرحله‌ای (2FA)
              </h1>
            </div>
            <p className="text-xs sm:text-sm text-[#9CA6B8]">
              افزودن لایه امنیتی مضاعف هنگام ورود از دستگاه‌های ناشناس.
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              updateCurrentUserProfile({
                twoFactorEnabled: !user?.twoFactorEnabled,
              })
            }
            className={`min-h-[42px] rounded-xl px-5 text-xs font-semibold cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
              user?.twoFactorEnabled
                ? 'bg-[#C6F432] text-[#05070B]'
                : 'border silver-hairline-strong bg-[#0F1522] text-[#E6EBF2]'
            }`}
          >
            {user?.twoFactorEnabled ? 'فعال است (تغییر وضعیت)' : 'فعال‌سازی 2FA'}
          </button>
        </section>

        {/* Password Change */}
        <section className="rounded-2xl glass-panel p-6 sm:p-8 space-y-5">
          <h2 className="text-base font-bold text-[#F1F5F9]">تغییر رمز عبور</h2>
          <form onSubmit={handleChangePassword} className="space-y-4 max-w-lg">
            <input
              type="password"
              dir="ltr"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="رمز عبور فعلی"
              aria-label="رمز عبور فعلی"
              className="h-11 w-full rounded-xl border silver-hairline bg-[#05070B]/80 px-4 text-sm text-[#F1F5F9] text-left focus:border-[#C6F432] focus:outline-none"
            />
            <input
              type="password"
              dir="ltr"
              value={nextPassword}
              onChange={(e) => setNextPassword(e.target.value)}
              placeholder="رمز عبور جدید (حداقل ۸ کاراکتر)"
              aria-label="رمز عبور جدید"
              className="h-11 w-full rounded-xl border silver-hairline bg-[#05070B]/80 px-4 text-sm text-[#F1F5F9] text-left focus:border-[#C6F432] focus:outline-none"
            />
            <input
              type="password"
              dir="ltr"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="تکرار رمز عبور جدید"
              aria-label="تکرار رمز عبور جدید"
              className="h-11 w-full rounded-xl border silver-hairline bg-[#05070B]/80 px-4 text-sm text-[#F1F5F9] text-left focus:border-[#C6F432] focus:outline-none"
            />
            {passwordFeedback && (
              <p
                className={`flex items-center gap-2 text-xs ${
                  passwordFeedback.ok ? 'text-emerald-400' : 'text-rose-400'
                }`}
              >
                {passwordFeedback.ok && <CheckCircle2 className="h-4 w-4 shrink-0" />}
                <span>{passwordFeedback.text}</span>
              </p>
            )}
            <ActionButton type="submit" variant="primary" size="md">
              بروزرسانی رمز عبور
            </ActionButton>
          </form>
        </section>

        {/* Active Sessions */}
        <section className="rounded-2xl glass-panel p-6 sm:p-8 space-y-4">
          <h2 className="text-base font-bold text-[#F1F5F9]">نشست‌های فعال و دستگاه‌ها</h2>
          <ul className="divide-y divide-[rgba(196,204,216,0.08)]">
            {deviceSessions.map((sess) => (
              <li
                key={sess.id}
                className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm"
              >
                <div>
                  <p className="font-medium text-[#F1F5F9]" dir="ltr">
                    {sess.deviceLabel}
                  </p>
                  <p className="text-xs text-[#8892A4] mt-0.5">
                    {sess.locationLabel} · {sess.lastSeen}
                  </p>
                </div>
                {sess.isCurrent ? (
                  <span className="text-xs font-semibold text-[#C6F432]">نشست جاری</span>
                ) : (
                  <button
                    type="button"
                    onClick={() => revokeDeviceSession(sess.id)}
                    className="min-h-[36px] rounded-lg border border-rose-500/40 px-3 text-xs text-rose-300 hover:bg-rose-500/10 cursor-pointer w-fit"
                  >
                    لغو نشست
                  </button>
                )}
              </li>
            ))}
          </ul>
        </section>
      </div>
    </CustomerShell>
  );
}

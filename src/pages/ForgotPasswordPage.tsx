import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { ActionButton } from '../components/ui/Button';

type RecoveryTab = 'forgot' | 'reset' | 'verify';

export function ForgotPasswordPage() {
  const { requestPasswordReset, resetPassword, verifyEmailToken } = useAuth();
  const [tab, setTab] = useState<RecoveryTab>('forgot');

  const [email, setEmail] = useState('');
  const [token, setToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  async function handleForgotSubmit(event: FormEvent) {
    event.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setFeedback({ ok: false, text: 'نشانی ایمیل معتبر نیست.' });
      return;
    }
    setSubmitting(true);
    const res = await requestPasswordReset(email.trim());
    setSubmitting(false);
    setFeedback({ ok: res.ok, text: res.message });
  }

  async function handleResetSubmit(event: FormEvent) {
    event.preventDefault();
    if (token.trim().length < 6) {
      setFeedback({ ok: false, text: 'کد یا توکن بازیابی معتبر نیست.' });
      return;
    }
    if (newPassword.length < 8) {
      setFeedback({ ok: false, text: 'رمز عبور جدید باید حداقل ۸ کاراکتر باشد.' });
      return;
    }
    setSubmitting(true);
    const res = await resetPassword(token.trim(), newPassword);
    setSubmitting(false);
    setFeedback({ ok: res.ok, text: res.message });
  }

  async function handleVerifySubmit(event: FormEvent) {
    event.preventDefault();
    if (token.trim().length < 6) {
      setFeedback({ ok: false, text: 'توکن تأیید ایمیل را وارد کنید.' });
      return;
    }
    setSubmitting(true);
    const res = await verifyEmailToken(token.trim());
    setSubmitting(false);
    setFeedback({ ok: res.ok, text: res.message });
  }

  return (
    <div className="py-14 lg:py-20">
      <div className="mx-auto max-w-xl px-4 sm:px-6">
        <div className="rounded-3xl glass-luminous p-7 sm:p-10 space-y-6">
          <div className="space-y-2">
            <p className="font-display-latin text-xs tracking-[0.18em] text-[#C6F432]">
              ACCOUNT RECOVERY
            </p>
            <h1 className="text-2xl font-bold text-[#F1F5F9]">
              بازیابی حساب و تأیید ایمیل
            </h1>
            <p className="text-sm text-[#9CA6B8]">
              درخواست لینک بازیابی رمز عبور، ثبت رمز جدید با توکن یا تأیید ایمیل سازمانی.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="عملیات بازیابی حساب"
            className="grid grid-cols-3 gap-1.5 rounded-xl border silver-hairline bg-[#05070B]/80 p-1.5"
          >
            {[
              { id: 'forgot', label: 'فراموشی رمز' },
              { id: 'reset', label: 'بازنشانی رمز' },
              { id: 'verify', label: 'تأیید ایمیل' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={tab === item.id}
                onClick={() => {
                  setTab(item.id as RecoveryTab);
                  setFeedback(null);
                }}
                className={`min-h-[38px] rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  tab === item.id
                    ? 'bg-[#C6F432] text-[#05070B]'
                    : 'text-[#9CA6B8] hover:text-[#F1F5F9]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          {tab === 'forgot' && (
            <form onSubmit={handleForgotSubmit} noValidate className="space-y-4">
              <div>
                <label
                  htmlFor="forgot-email"
                  className="block text-xs font-medium text-[#C4CCD8] mb-2"
                >
                  ایمیل ثبت‌شده حساب
                </label>
                <input
                  id="forgot-email"
                  type="email"
                  dir="ltr"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@company.ir"
                  className="h-11 w-full rounded-xl border silver-hairline bg-[#05070B]/80 px-4 text-sm text-[#F1F5F9] focus:border-[#C6F432] focus:outline-none text-left"
                />
              </div>
              <ActionButton
                type="submit"
                variant="primary"
                size="lg"
                className="w-full"
                disabled={submitting}
              >
                {submitting ? 'در حال ارسال...' : 'ارسال لینک بازیابی'}
              </ActionButton>
            </form>
          )}

          {tab === 'reset' && (
            <form onSubmit={handleResetSubmit} noValidate className="space-y-4">
              <div>
                <label
                  htmlFor="reset-token"
                  className="block text-xs font-medium text-[#C4CCD8] mb-2"
                >
                  کد یا توکن بازیابی
                </label>
                <input
                  id="reset-token"
                  type="text"
                  dir="ltr"
                  value={token}
                  onChange={(e) => setToken(e.target.value)}
                  placeholder="RST-XXXXXX"
                  className="h-11 w-full rounded-xl border silver-hairline bg-[#05070B]/80 px-4 font-mono text-sm text-[#F1F5F9] focus:border-[#C6F432] focus:outline-none text-left"
                />
              </div>
              <div>
                <label
                  htmlFor="reset-new-password"
                  className="block text-xs font-medium text-[#C4CCD8] mb-2"
                >
                  رمز عبور جدید
                </label>
                <input
                  id="reset-new-password"
                  type="password"
                  dir="ltr"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="حداقل ۸ کاراکتر"
                  className="h-11 w-full rounded-xl border silver-hairline bg-[#05070B]/80 px-4 text-sm text-[#F1F5F9] focus:border-[#C6F432] focus:outline-none text-left"
                />
              </div>
              <ActionButton
                type="submit"
                variant="primary"
                size="lg"
                className="w-full"
                disabled={submitting}
              >
                {submitting ? 'در حال ثبت...' : 'تغییر رمز عبور'}
              </ActionButton>
            </form>
          )}

          {tab === 'verify' && (
            <form onSubmit={handleVerifySubmit} noValidate className="space-y-4">
              <div>
                <label
                  htmlFor="verify-token"
                  className="block text-xs font-medium text-[#C4CCD8] mb-2"
                >
                  توکن تأیید ایمیل
                </label>
                <input
                  id="verify-token"
                  type="text"
                  dir="ltr"
                  value={token}
                  onChange={(e) => setToken(e.target.value)}
                  placeholder="VRF-XXXXXX"
                  className="h-11 w-full rounded-xl border silver-hairline bg-[#05070B]/80 px-4 font-mono text-sm text-[#F1F5F9] focus:border-[#C6F432] focus:outline-none text-left"
                />
              </div>
              <ActionButton
                type="submit"
                variant="primary"
                size="lg"
                className="w-full"
                disabled={submitting}
              >
                {submitting ? 'در حال بررسی...' : 'تأیید نشانی ایمیل'}
              </ActionButton>
            </form>
          )}

          {feedback && (
            <div
              className={`flex items-start gap-2.5 rounded-xl border p-4 text-xs leading-6 ${
                feedback.ok
                  ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200'
                  : 'border-rose-500/40 bg-rose-500/10 text-rose-200'
              }`}
            >
              {feedback.ok ? (
                <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
              ) : (
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              )}
              <span>{feedback.text}</span>
            </div>
          )}

          <div className="border-t silver-hairline pt-5 flex items-center justify-between text-xs text-[#9CA6B8]">
            <Link to="/login" className="text-[#C6F432] hover:underline">
              بازگشت به صفحه ورود
            </Link>
            <Link to="/register" className="hover:text-[#F1F5F9]">
              ثبت‌نام جدید
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

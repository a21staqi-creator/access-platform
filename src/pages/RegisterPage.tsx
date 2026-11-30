import { useMemo, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Eye, EyeOff, CheckCircle2, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { ActionButton } from '../components/ui/Button';

export function RegisterPage() {
  const { registerWithWorkers } = useAuth();

  const [fullName, setFullName] = useState('');
  const [organization, setOrganization] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [formError, setFormError] = useState<string | null>(null);
  const [serverMessage, setServerMessage] = useState<{
    ok: boolean;
    text: string;
  } | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const passwordStrength = useMemo(() => {
    let score = 0;
    if (password.length >= 10) score += 1;
    if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1;
    if (/[0-9]/.test(password)) score += 1;
    if (/[^A-Za-z0-9]/.test(password)) score += 1;
    const labels = ['بسیار ضعیف', 'ضعیف', 'متوسط', 'قوی', 'بسیار قوی'];
    return { score, label: labels[score] };
  }, [password]);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setFormError(null);
    setServerMessage(null);

    if (fullName.trim().length < 2) {
      setFormError('نام و نام خانوادگی حداقل باید ۲ کاراکتر باشد.');
      return;
    }
    if (organization.trim().length < 2) {
      setFormError('نام سازمان یا کسب‌وکار الزامی است.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setFormError('نشانی ایمیل معتبر نیست.');
      return;
    }
    if (password.length < 10) {
      setFormError('رمز عبور باید حداقل ۱۰ کاراکتر باشد.');
      return;
    }
    if (password !== confirmPassword) {
      setFormError('رمز عبور و تکرار آن یکسان نیستند.');
      return;
    }

    setSubmitting(true);
    const res = await registerWithWorkers({
      fullName: fullName.trim(),
      organization: organization.trim(),
      email: email.trim(),
      password,
    });
    setSubmitting(false);

    setServerMessage({ ok: res.ok, text: res.message });
  }

  return (
    <div className="py-14 lg:py-20">
      <div className="mx-auto max-w-xl px-4 sm:px-6">
        <div className="rounded-3xl glass-luminous p-7 sm:p-10 space-y-6">
          <div className="space-y-2">
            <p className="font-display-latin text-xs tracking-[0.18em] text-[#C6F432]">
              NEW ORGANIZATION ACCOUNT
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#F1F5F9]">
              ثبت‌نام حساب سازمانی
            </h1>
            <p className="text-sm text-[#9CA6B8]">
              حساب شما به‌صورت امن ثبت می‌شود. در حال حاضر تأیید ایمیل خودکار فعال نیست.
            </p>
          </div>

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="reg-fullname"
                  className="block text-xs font-medium text-[#C4CCD8] mb-2"
                >
                  نام و نام خانوادگی *
                </label>
                <input
                  id="reg-fullname"
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="نام کامل"
                  className="h-11 w-full rounded-xl border silver-hairline bg-[#05070B]/80 px-4 text-sm text-[#F1F5F9] focus:border-[#C6F432] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="reg-org"
                  className="block text-xs font-medium text-[#C4CCD8] mb-2"
                >
                  نام سازمان *
                </label>
                <input
                  id="reg-org"
                  type="text"
                  value={organization}
                  onChange={(e) => setOrganization(e.target.value)}
                  placeholder="شرکت یا تیم"
                  className="h-11 w-full rounded-xl border silver-hairline bg-[#05070B]/80 px-4 text-sm text-[#F1F5F9] focus:border-[#C6F432] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="reg-email"
                className="block text-xs font-medium text-[#C4CCD8] mb-2"
              >
                ایمیل سازمانی *
              </label>
              <input
                id="reg-email"
                type="email"
                dir="ltr"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@company.ir"
                className="h-11 w-full rounded-xl border silver-hairline bg-[#05070B]/80 px-4 text-sm text-[#F1F5F9] focus:border-[#C6F432] focus:outline-none text-left"
              />
            </div>

            <div>
              <label
                htmlFor="reg-password"
                className="block text-xs font-medium text-[#C4CCD8] mb-2"
              >
                رمز عبور *
              </label>
              <div className="relative">
                <input
                  id="reg-password"
                  type={showPassword ? 'text' : 'password'}
                  dir="ltr"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="حداقل ۱۰ کاراکتر ترکیبی"
                  className="h-11 w-full rounded-xl border silver-hairline bg-[#05070B]/80 pr-4 pl-11 text-sm text-[#F1F5F9] focus:border-[#C6F432] focus:outline-none text-left"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'مخفی کردن رمز عبور' : 'نمایش رمز عبور'}
                  className="absolute left-2 top-1/2 -translate-y-1/2 flex h-8 w-8 items-center justify-center text-[#8892A4] hover:text-[#F1F5F9] cursor-pointer"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {password.length > 0 && (
                <div className="mt-2 flex items-center justify-between text-xs">
                  <div className="flex gap-1.5 flex-1 ml-3">
                    {[1, 2, 3, 4].map((step) => (
                      <span
                        key={step}
                        className={`h-1 flex-1 rounded-full ${
                          passwordStrength.score >= step
                            ? 'bg-[#C6F432]'
                            : 'bg-[#151D2E]'
                        }`}
                      />
                    ))}
                  </div>
                  <span className="text-[#9CA6B8]">{passwordStrength.label}</span>
                </div>
              )}
            </div>

            <div>
              <label
                htmlFor="reg-confirm"
                className="block text-xs font-medium text-[#C4CCD8] mb-2"
              >
                تکرار رمز عبور *
              </label>
              <input
                id="reg-confirm"
                type="password"
                dir="ltr"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="تکرار رمز عبور"
                className="h-11 w-full rounded-xl border silver-hairline bg-[#05070B]/80 px-4 text-sm text-[#F1F5F9] focus:border-[#C6F432] focus:outline-none text-left"
              />
            </div>

            {formError && (
              <p className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-xs text-rose-300">
                {formError}
              </p>
            )}

            {serverMessage && (
              <div
                className={`flex items-start gap-2.5 rounded-xl border p-4 text-xs leading-6 ${
                  serverMessage.ok
                    ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200'
                    : 'border-amber-500/40 bg-amber-500/10 text-amber-200'
                }`}
              >
                {serverMessage.ok ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
                ) : (
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                )}
                <span>{serverMessage.text}</span>
              </div>
            )}

            <div className="pt-2">
              <ActionButton
                type="submit"
                variant="primary"
                size="lg"
                className="w-full"
                disabled={submitting}
              >
                {submitting ? 'در حال ثبت‌نام...' : 'ایجاد حساب کاربری'}
              </ActionButton>
            </div>
          </form>

          <div className="border-t silver-hairline pt-5 flex flex-wrap items-center justify-between gap-3 text-xs text-[#9CA6B8]">
            <span>قبلاً ثبت‌نام کرده‌اید؟</span>
            <Link to="/login" className="font-semibold text-[#C6F432] hover:underline">
              ورود به حساب
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

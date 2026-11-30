import { useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, AlertCircle, ArrowUpLeft, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getConfiguredWorkerOrigin } from '../services/apiClient';
import { UserRole } from '../types/domain';
import { ActionButton } from '../components/ui/Button';

export function LoginPage() {
  const { loginWithWorkers, enterUiPreviewRole } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const state = location.state as { from?: string; requiredRole?: UserRole } | null;

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setErrorMessage(null);

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setErrorMessage('نشانی ایمیل واردشده معتبر نیست.');
      return;
    }
    if (password.length < 8) {
      setErrorMessage('رمز عبور باید حداقل ۸ کاراکتر باشد.');
      return;
    }

    setSubmitting(true);
    const result = await loginWithWorkers(email.trim(), password);
    setSubmitting(false);

    if (!result.ok) {
      setErrorMessage(result.message);
      return;
    }

    navigate(state?.from ?? '/dashboard', { replace: true });
  }

  function handlePreviewEnter(role: UserRole.CUSTOMER | UserRole.ADMIN) {
    enterUiPreviewRole(role);
    if (role === UserRole.ADMIN) {
      navigate(state?.from?.startsWith('/admin') ? state.from : '/admin', { replace: true });
    } else {
      navigate(state?.from?.startsWith('/dashboard') ? state.from : '/dashboard', {
        replace: true,
      });
    }
  }

  return (
    <div className="py-14 lg:py-20">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
          {/* Login Card */}
          <div className="lg:col-span-7 rounded-3xl glass-luminous p-7 sm:p-10 space-y-6">
            <div className="space-y-2">
              <p className="font-display-latin text-xs tracking-[0.18em] text-[#C6F432]">
                ACCESS AUTHENTICATION
              </p>
              <h1 className="text-2xl sm:text-3xl font-bold text-[#F1F5F9]">
                ورود به پورتال ACCESS
              </h1>
              <p className="text-sm text-[#9CA6B8]">
                برای دسترسی به مرکز حساب کارفرما، پروژه‌ها و پنل مدیریت وارد شوید.
              </p>
            </div>

            {state?.from && (
              <div className="rounded-xl border silver-hairline bg-[#05070B]/70 px-4 py-3 text-xs text-[#C4CCD8]">
                مسیر <code className="font-mono text-[#C6F432]">{state.from}</code> محافظت‌شده است و نیازمند نشست فعال است.
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              <div>
                <label
                  htmlFor="login-email"
                  className="block text-xs font-medium text-[#C4CCD8] mb-2"
                >
                  ایمیل کاری
                </label>
                <input
                  id="login-email"
                  type="email"
                  dir="ltr"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@organization.ir"
                  className="h-11 w-full rounded-xl border silver-hairline bg-[#05070B]/80 px-4 text-sm text-[#F1F5F9] placeholder:text-[#8892A4]/70 focus:border-[#C6F432] focus:outline-none text-left"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <label
                    htmlFor="login-password"
                    className="text-xs font-medium text-[#C4CCD8]"
                  >
                    رمز عبور
                  </label>
                  <Link
                    to="/forgot-password"
                    className="text-xs text-[#C6F432] hover:underline"
                  >
                    رمز عبور را فراموش کرده‌اید؟
                  </Link>
                </div>
                <div className="relative">
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    dir="ltr"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="حداقل ۸ کاراکتر"
                    className="h-11 w-full rounded-xl border silver-hairline bg-[#05070B]/80 pr-4 pl-11 text-sm text-[#F1F5F9] placeholder:text-[#8892A4]/70 focus:border-[#C6F432] focus:outline-none text-left"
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
              </div>

              {errorMessage && (
                <div className="flex items-start gap-2.5 rounded-xl border border-amber-500/35 bg-amber-500/10 p-4 text-xs leading-6 text-amber-200">
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{errorMessage}</span>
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
                  {submitting ? 'در حال بررسی اعتبار...' : 'ورود امن با Cloudflare Workers'}
                </ActionButton>
              </div>
            </form>

            <div className="border-t silver-hairline pt-5 flex flex-wrap items-center justify-between gap-3 text-xs text-[#9CA6B8]">
              <span>حساب سازمانی ندارید؟</span>
              <Link to="/register" className="font-semibold text-[#C6F432] hover:underline">
                ایجاد حساب کاربری جدید
              </Link>
            </div>
          </div>

          {/* Transparent Auth Status & UI Preview Switcher */}
          <div className="lg:col-span-5 space-y-6">
            <div className="rounded-3xl glass-smoked p-7 space-y-4">
              <div className="flex items-center gap-2 text-[#C6F432]">
                <ShieldCheck className="h-5 w-5" aria-hidden="true" />
                <h2 className="text-base font-bold text-[#F1F5F9]">
                  وضعیت اتصال امنیتی
                </h2>
              </div>
              <p className="text-xs sm:text-sm leading-7 text-[#9CA6B8]">
                در معماری ACCESS هیچ رمز عبور متنی یا توکن جعلی در مرورگر ذخیره نمی‌شود. ورود واقعی پس از تنظیم سرور Workers و پایگاه‌داده D1 فعال می‌گردد.
              </p>
              <div className="rounded-xl border silver-hairline bg-[#05070B]/80 p-3.5 text-xs space-y-1">
                <p className="text-[#8892A4]">آدرس آداپتور Workers:</p>
                <p className="font-mono text-[#C4CCD8] break-all">
                  {getConfiguredWorkerOrigin()}
                </p>
              </div>
            </div>

            <div className="rounded-3xl glass-metallic p-7 space-y-4">
              <h2 className="text-base font-bold text-[#F1F5F9]">
                حالت پیش‌نمایش رابط کاربری (دمو)
              </h2>
              <p className="text-xs leading-6 text-[#9CA6B8]">
                برای آزمایش صفحات حفاظت‌شده کارفرما و پنل مدیریت پیش از اتصال بک‌اند، نقش مورد نظر را انتخاب کنید:
              </p>
              <div className="flex flex-col gap-3">
                <button
                  type="button"
                  onClick={() => handlePreviewEnter(UserRole.CUSTOMER)}
                  className="flex min-h-[44px] w-full items-center justify-between rounded-xl border silver-hairline-strong bg-[#090D16]/85 px-4 text-xs font-semibold text-[#F1F5F9] hover:border-[#C6F432] hover:text-[#C6F432] transition-colors cursor-pointer"
                >
                  <span>ورود پیش‌نمایش به مرکز حساب کارفرما</span>
                  <ArrowUpLeft className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => handlePreviewEnter(UserRole.ADMIN)}
                  className="flex min-h-[44px] w-full items-center justify-between rounded-xl border silver-hairline-strong bg-[#090D16]/85 px-4 text-xs font-semibold text-[#C4CCD8] hover:border-[#C6F432] hover:text-[#C6F432] transition-colors cursor-pointer"
                >
                  <span>ورود پیش‌نمایش به پنل مدیریت ACCESS</span>
                  <ArrowUpLeft className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

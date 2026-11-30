import { useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowUpLeft, Eye, EyeOff, Fingerprint, LockKeyhole, Mail, ShieldCheck, Sparkles, TerminalSquare, Zap } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getConfiguredWorkerOrigin } from '../services/apiClient';
import { UserRole } from '../types/domain';
import { ActionButton } from '../components/ui/Button';

export function LoginPage() {
  const { loginWithWorkers, isInitializing, adapterMode } = useAuth();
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
      setErrorMessage('ایمیل واردشده معتبر نیست؛ آدرس را بررسی کنید.');
      return;
    }
    if (password.length < 10) {
      setErrorMessage('رمز عبور باید حداقل ۱۰ کاراکتر داشته باشد.');
      return;
    }
    setSubmitting(true);
    try {
      const result = await loginWithWorkers(email.trim(), password);
      if (!result.ok) {
        setErrorMessage(result.message);
        return;
      }
      const fallback = state?.requiredRole === UserRole.ADMIN ? '/admin' : '/dashboard';
      navigate(state?.from ?? fallback, { replace: true });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="relative isolate overflow-hidden py-12 sm:py-16 lg:py-20">
      <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute -top-32 left-[-8rem] h-80 w-80 rounded-full bg-[#C6F432]/[0.07] blur-[100px]" />
        <div className="absolute -bottom-40 right-[-6rem] h-96 w-96 rounded-full bg-sky-400/[0.06] blur-[120px]" />
        <div className="absolute inset-0 opacity-[0.12] [background-image:linear-gradient(rgba(255,255,255,.07)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.07)_1px,transparent_1px)] [background-size:54px_54px] [mask-image:linear-gradient(to_bottom,black,transparent_85%)]" />
      </div>
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex items-center justify-between gap-4">
          <Link to="/" className="inline-flex items-center gap-2 text-xs text-[#9CA6B8] hover:text-[#F1F5F9] transition-colors"><ArrowLeft className="h-4 w-4" /> بازگشت به وب‌سایت</Link>
          <span className="font-display-latin text-[10px] tracking-[0.24em] text-[#788397]">ACCESS / IDENTITY</span>
        </div>
        <div className="grid overflow-hidden rounded-[2rem] border border-white/[0.09] bg-[#080D17]/85 shadow-[0_35px_120px_-45px_rgba(0,0,0,.9)] backdrop-blur-2xl lg:grid-cols-[1.02fr_.98fr]">
          <section className="relative flex min-h-[600px] flex-col justify-between overflow-hidden border-b border-white/[0.08] p-7 sm:p-10 lg:border-b-0 lg:border-l lg:p-12">
            <div className="pointer-events-none absolute -left-24 top-24 h-72 w-72 rounded-full border border-[#C6F432]/15" />
            <div className="pointer-events-none absolute -left-12 top-36 h-48 w-48 rounded-full border border-[#C6F432]/10" />
            <div className="pointer-events-none absolute bottom-20 left-12 h-56 w-56 rounded-full bg-[#C6F432]/[0.06] blur-3xl" />
            <div className="relative">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#C6F432]/20 bg-[#C6F432]/[0.07] px-3 py-1.5 text-[10px] tracking-[0.12em] text-[#D8F98A]"><Sparkles className="h-3.5 w-3.5" /> YOUR DIGITAL WORKSPACE</div>
              <h1 className="mt-8 max-w-lg text-3xl font-bold leading-[1.5] text-[#F5F7FA] sm:text-4xl">ورود به دنیای<span className="block font-display-latin tracking-[0.08em] text-[#C6F432]">ACCESS</span></h1>
              <p className="mt-5 max-w-md text-sm leading-8 text-[#A3ADBE]">یک نقطه امن برای مدیریت حساب، پیگیری پروژه‌ها و ادامه مسیر ساخت محصولات دیجیتال.</p>
            </div>
            <div className="relative my-12 flex min-h-44 items-center justify-center">
              <div className="absolute h-52 w-52 rounded-full border border-[#C6F432]/20 shadow-[0_0_70px_-35px_rgba(198,244,50,.6)]" />
              <div className="absolute h-40 w-40 rotate-45 rounded-[2rem] border border-white/10 bg-white/[0.025] backdrop-blur-sm" />
              <div className="relative flex h-24 w-24 items-center justify-center rounded-[1.8rem] border border-[#C6F432]/30 bg-[#101827]/90 shadow-[0_0_60px_-20px_rgba(198,244,50,.4)]"><Fingerprint className="h-11 w-11 text-[#C6F432]" strokeWidth={1.2} /></div>
              <span className="absolute bottom-1 left-[12%] font-mono text-[9px] tracking-[0.2em] text-[#657185]">IDENTITY VERIFIED</span>
              <span className="absolute right-[8%] top-2 font-mono text-[9px] tracking-[0.2em] text-[#657185]">SECURE SESSION</span>
            </div>
            <div className="relative grid grid-cols-3 gap-3 border-t border-white/[0.08] pt-6">
              <div><ShieldCheck className="mb-2 h-4 w-4 text-[#C6F432]" /><p className="text-[11px] font-semibold text-[#E8EDF5]">نشست امن</p><p className="mt-1 text-[10px] text-[#788397]">HttpOnly Cookie</p></div>
              <div><LockKeyhole className="mb-2 h-4 w-4 text-[#C6F432]" /><p className="text-[11px] font-semibold text-[#E8EDF5]">رمزنگاری</p><p className="mt-1 text-[10px] text-[#788397]">Password Hash</p></div>
              <div><Zap className="mb-2 h-4 w-4 text-[#C6F432]" /><p className="text-[11px] font-semibold text-[#E8EDF5]">زیرساخت</p><p className="mt-1 text-[10px] text-[#788397]">Cloudflare Edge</p></div>
            </div>
          </section>
          <section className="p-7 sm:p-10 lg:p-12">
            <div className="mb-8"><p className="font-display-latin text-[10px] tracking-[0.24em] text-[#C6F432]">WELCOME BACK</p><h2 className="mt-3 text-2xl font-bold text-[#F1F5F9]">ورود به حساب کاربری</h2><p className="mt-2 text-sm leading-7 text-[#8F9BAE]">اطلاعات حساب خود را وارد کنید تا به فضای کاری‌تان دسترسی پیدا کنید.</p></div>
            {state?.from && <div className="mb-6 rounded-xl border border-[#C6F432]/20 bg-[#C6F432]/[0.06] px-4 py-3 text-xs leading-6 text-[#D5E6A3]">برای ادامه به صفحه موردنظر، ابتدا وارد حساب خود شوید.</div>}
            <form onSubmit={handleSubmit} noValidate className="space-y-5">
              <div><label htmlFor="login-email" className="mb-2 block text-xs font-medium text-[#D1D8E3]">آدرس ایمیل</label><div className="relative"><Mail className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#748198]" /><input id="login-email" type="email" dir="ltr" autoComplete="username" inputMode="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@example.com" className="h-14 w-full rounded-2xl border border-white/[0.1] bg-[#050912]/90 pr-11 pl-4 text-left text-sm text-[#F1F5F9] outline-none transition placeholder:text-[#596579] focus:border-[#C6F432]/65 focus:ring-4 focus:ring-[#C6F432]/[0.08]" /></div></div>
              <div><div className="mb-2 flex items-center justify-between gap-3"><label htmlFor="login-password" className="text-xs font-medium text-[#D1D8E3]">رمز عبور</label><Link to="/forgot-password" className="text-[11px] text-[#C6F432] hover:text-[#E2FFA0] transition-colors">بازیابی رمز عبور</Link></div><div className="relative"><LockKeyhole className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#748198]" /><input id="login-password" type={showPassword ? 'text' : 'password'} dir="ltr" autoComplete="current-password" required minLength={10} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="رمز عبور حساب" className="h-14 w-full rounded-2xl border border-white/[0.1] bg-[#050912]/90 pr-11 pl-12 text-left text-sm text-[#F1F5F9] outline-none transition placeholder:text-[#596579] focus:border-[#C6F432]/65 focus:ring-4 focus:ring-[#C6F432]/[0.08]" /><button type="button" onClick={() => setShowPassword((value) => !value)} aria-label={showPassword ? 'مخفی کردن رمز عبور' : 'نمایش رمز عبور'} className="absolute left-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-xl text-[#8995A8] transition hover:bg-white/[0.06] hover:text-white">{showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button></div></div>
              {errorMessage && <div role="alert" className="rounded-2xl border border-rose-400/25 bg-rose-400/[0.07] px-4 py-3 text-xs leading-6 text-rose-200">{errorMessage}</div>}
              <ActionButton type="submit" variant="primary" size="lg" className="h-14 w-full rounded-2xl text-sm" disabled={submitting || isInitializing || adapterMode !== 'cloudflare-worker'}>{submitting ? 'در حال بررسی اطلاعات…' : isInitializing ? 'در حال بررسی نشست…' : 'ورود امن به ACCESS'}{!submitting && <ArrowUpLeft className="h-4 w-4" />}</ActionButton>
            </form>
            <div className="mt-6 flex items-start gap-3 rounded-2xl border border-white/[0.07] bg-white/[0.025] p-4"><TerminalSquare className="mt-0.5 h-4 w-4 shrink-0 text-[#C6F432]" /><div><p className="text-xs font-semibold text-[#E8EDF5]">وضعیت سرویس ورود</p><p className="mt-1 text-[11px] leading-6 text-[#8793A6]">{adapterMode === 'cloudflare-worker' ? 'اتصال به سرویس احراز هویت Cloudflare فعال است.' : 'اتصال سرور هنوز برای این نسخه تنظیم نشده است؛ ورود واقعی در دسترس نیست.'}</p><p className="mt-1 break-all font-mono text-[9px] text-[#66748A]" dir="ltr">{getConfiguredWorkerOrigin()}</p></div></div>
            <div className="mt-8 border-t border-white/[0.08] pt-6 text-center"><p className="text-xs text-[#8F9BAE]">هنوز حساب کاربری ندارید؟</p><Link to="/register" className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-[#C6F432] transition hover:text-[#E2FFA0]">ساخت حساب جدید <ArrowUpLeft className="h-4 w-4" /></Link></div>
          </section>
        </div>
        <p className="mt-6 text-center font-display-latin text-[9px] tracking-[0.22em] text-[#596579]">ACCESS IDENTITY LAYER · CONNECT • BUILD • BEYOND</p>
      </div>
    </main>
  );
}

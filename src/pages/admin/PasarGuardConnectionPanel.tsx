import { useState } from 'react';
import { Activity, CheckCircle2, Link2, ShieldAlert } from 'lucide-react';
import { callWorkersApi, WORKERS_ENDPOINTS } from '../../services/apiClient';

interface ConnectionResult {
  connected: boolean;
  provider: string;
  adminUsername: string;
  checkedAt: string;
  note: string;
}

export function PasarGuardConnectionPanel() {
  const [checking, setChecking] = useState(false);
  const [message, setMessage] = useState('');
  const [result, setResult] = useState<ConnectionResult | null>(null);

  async function checkConnection() {
    setChecking(true);
    setMessage('');
    setResult(null);
    const response = await callWorkersApi<ConnectionResult>(
      WORKERS_ENDPOINTS.adminPasarGuardConnection,
      { method: 'POST', timeoutMs: 12000 },
    );
    if (response.ok && response.data) {
      setResult(response.data);
      setMessage('اتصال و احراز هویت مدیریتی با موفقیت تأیید شد.');
    } else {
      setMessage(response.error ?? 'بررسی اتصال ناموفق بود.');
    }
    setChecking(false);
  }

  return (
    <section className="rounded-2xl border border-white/[0.09] bg-[#090F18]/90 p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#C6F432]/20 bg-[#C6F432]/[0.06] text-[#C6F432]"><Link2 className="h-5 w-5" /></span>
          <div>
            <h2 className="text-sm font-bold text-white">اتصال به PasarGuard موجود</h2>
            <p className="mt-1 max-w-2xl text-[11px] leading-6 text-[#8F9BAD]">اتصال از سمت Worker و با Secretهای سرور انجام می‌شود؛ اطلاعات ورود در مرورگر یا پایگاه داده ACCESS ذخیره نمی‌شوند.</p>
          </div>
        </div>
        <button type="button" onClick={() => void checkConnection()} disabled={checking} className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-[#C6F432] px-4 text-xs font-bold text-[#080B10] disabled:cursor-wait disabled:opacity-50">
          <Activity className={checking ? 'h-4 w-4 animate-pulse' : 'h-4 w-4'} />
          {checking ? 'در حال بررسی امن…' : 'آزمایش اتصال واقعی'}
        </button>
      </div>
      {message && (
        <div className={`mt-4 flex items-start gap-2 rounded-xl border p-3 text-[11px] leading-6 ${result ? 'border-emerald-400/20 bg-emerald-400/[0.05] text-emerald-200' : 'border-amber-300/20 bg-amber-300/[0.045] text-amber-100'}`}>
          {result ? <CheckCircle2 className="mt-1 h-4 w-4 shrink-0" /> : <ShieldAlert className="mt-1 h-4 w-4 shrink-0" />}
          <span>{message}</span>
        </div>
      )}
      {result && (
        <div className="mt-3 grid gap-2 sm:grid-cols-3">
          <div className="rounded-lg border border-white/[0.07] bg-black/20 p-3"><p className="text-[9px] text-[#7F8CA0]">وضعیت اتصال</p><p className="mt-1 text-xs font-semibold text-emerald-300">تأییدشده</p></div>
          <div className="rounded-lg border border-white/[0.07] bg-black/20 p-3"><p className="text-[9px] text-[#7F8CA0]">حساب مدیریتی</p><p className="mt-1 truncate text-xs font-semibold text-white">{result.adminUsername}</p></div>
          <div className="rounded-lg border border-white/[0.07] bg-black/20 p-3"><p className="text-[9px] text-[#7F8CA0]">زمان بررسی</p><p className="mt-1 text-xs text-white" dir="ltr">{new Date(result.checkedAt).toLocaleString()}</p></div>
        </div>
      )}
      <p className="mt-4 border-t border-white/[0.07] pt-3 text-[10px] leading-6 text-[#758297]">پیش‌نیاز سمت Cloudflare: تنظیم Secretهای PASARGUARD_BASE_URL، PASARGUARD_USERNAME و PASARGUARD_PASSWORD. این دکمه فقط اتصال و هویت را بررسی می‌کند و هیچ تغییری روی کاربران یا سرویس‌های سرور اعمال نمی‌کند.</p>
    </section>
  );
}

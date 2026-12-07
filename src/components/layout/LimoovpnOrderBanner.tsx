import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpLeft, CheckCircle2, Clock3, PackageCheck } from 'lucide-react';

type SavedOrder = { orderId: string; customerToken: string };
type OrderStatus = { status: string; remainingSeconds: number | null; configLink?: string | null };
const KEY = 'access_limoovpn_active_order_v1';
const API = 'https://access-platform-api.a21s-taqi.workers.dev';

export function LimoovpnOrderBanner() {
  const [order, setOrder] = useState<SavedOrder | null>(null);
  const [status, setStatus] = useState<OrderStatus | null>(null);

  useEffect(() => {
    const sync = () => {
      try {
        const raw = localStorage.getItem(KEY);
        const value = raw ? JSON.parse(raw) as SavedOrder : null;
        setOrder(value?.orderId && value?.customerToken ? value : null);
      } catch { setOrder(null); }
    };
    sync();
    window.addEventListener('storage', sync);
    window.addEventListener('limoovpn-order-updated', sync);
    return () => {
      window.removeEventListener('storage', sync);
      window.removeEventListener('limoovpn-order-updated', sync);
    };
  }, []);

  useEffect(() => {
    if (!order) { setStatus(null); return; }
    let alive = true;
    const refresh = async () => {
      try {
        const response = await fetch(API + '/api/v1/vpn/orders/' + encodeURIComponent(order.orderId) + '?token=' + encodeURIComponent(order.customerToken), { cache: 'no-store' });
        const payload = await response.json();
        if (alive && response.ok && payload.data) setStatus(payload.data as OrderStatus);
      } catch { /* retry on next cycle */ }
    };
    void refresh();
    const timer = window.setInterval(() => void refresh(), 5000);
    return () => { alive = false; window.clearInterval(timer); };
  }, [order]);

  if (!order) return null;
  const delivered = status?.status === 'completed' && Boolean(status.configLink);
  const approved = status?.status === 'approved';
  const label = delivered ? 'کانفیگ سفارش آماده است؛ برای دریافت وارد پیگیری شو.' :
    approved ? 'پرداخت تأیید شده؛ سفارش در مرحله آماده‌سازی کانفیگ است.' :
    status?.status === 'rejected' ? 'رسید نیاز به اصلاح دارد؛ برای ارسال مجدد وارد شو.' :
    status?.status === 'awaiting_review' ? 'رسید ارسال شده و در انتظار بررسی مدیر است.' :
    'سفارش فعال LIMOO VPN شما ذخیره شده است؛ برای ادامه وارد پیگیری شو.';
  return (
    <div dir="rtl" className="sticky top-0 z-[70] border-b border-[#C6F432]/30 bg-[#0A1019]/95 px-3 py-3 shadow-[0_8px_35px_#0008] backdrop-blur-xl sm:px-5">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#C6F432]/30 bg-[#C6F432]/10 text-[#C6F432]">
            {delivered ? <PackageCheck className="h-5 w-5" /> : approved ? <Clock3 className="h-5 w-5" /> : <CheckCircle2 className="h-5 w-5" />}
          </span>
          <div className="min-w-0">
            <p className="text-[10px] font-bold tracking-wider text-[#C6F432]">پیگیری سفارش LIMOO VPN · #{order.orderId}</p>
            <p className="mt-1 truncate text-xs leading-5 text-white sm:text-sm">{label}</p>
          </div>
        </div>
        <Link to="/limoovpn" className="flex shrink-0 items-center gap-1 rounded-xl bg-[#C6F432] px-3 py-2.5 text-xs font-black text-[#101407]">
          {delivered ? 'دریافت کانفیگ' : 'پیگیری سفارش'} <ArrowUpLeft className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}

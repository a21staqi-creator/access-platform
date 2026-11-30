import type { ReactNode } from 'react';
import { Navigate, useLocation, Link } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { UserRole } from '../../types/domain';

interface ProtectedRouteProps {
  allowedRoles: UserRole[];
  children: ReactNode;
}

export function ProtectedRoute({ allowedRoles, children }: ProtectedRouteProps) {
  const { isAuthenticated, user, isInitializing } = useAuth();
  const location = useLocation();

  if (isInitializing) {
    return <div className="min-h-[60vh] flex items-center justify-center bg-[#05070B] p-6"><div className="rounded-2xl glass-smoked px-6 py-5 text-center space-y-3"><div className="mx-auto h-7 w-7 rounded-full border-2 border-[#C6F432]/25 border-t-[#C6F432] animate-spin" /><p className="text-xs text-[#9CA6B8]">در حال بازیابی نشست امن شما…</p></div></div>;
  }
  if (!isAuthenticated || !user) {
    return (
      <Navigate
        to="/login"
        replace
        state={{
          from: location.pathname,
          requiredRole: allowedRoles.includes(UserRole.ADMIN)
            ? UserRole.ADMIN
            : UserRole.CUSTOMER,
        }}
      />
    );
  }

  if (!allowedRoles.includes(user.role)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#05070B] p-6 access-ambient-canvas">
        <div className="max-w-lg w-full rounded-2xl glass-panel-elevated p-8 text-center space-y-5">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-rose-500/40 bg-rose-500/10 text-rose-400">
            <ShieldAlert className="h-6 w-6" aria-hidden="true" />
          </div>
          <h1 className="text-xl font-bold text-[#F1F5F9]">
            عدم دسترسی به این بخش
          </h1>
          <p className="text-sm leading-7 text-[#9CA6B8]">
            نشست فعلی شما مجوز ورود به مسیر <code className="font-mono text-[#E6EBF2]">{location.pathname}</code> را ندارد.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link
              to={user.role === UserRole.ADMIN ? '/admin' : '/dashboard'}
              className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-[#C6F432] px-5 text-sm font-semibold text-[#05070B]"
            >
              بازگشت به پنل مجاز
            </Link>
            <Link
              to="/login"
              className="inline-flex min-h-[44px] items-center justify-center rounded-lg border silver-hairline bg-[#0F1522] px-5 text-sm font-medium text-[#E6EBF2]"
            >
              تغییر حساب کاربری
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}

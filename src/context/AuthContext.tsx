import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { INITIAL_USERS } from '../data/catalog';
import {
  UserRole,
  type AuthSession,
  type UserAccount,
} from '../types/domain';
import { callWorkersApi, getAdapterMode, WORKERS_ENDPOINTS } from '../services/apiClient';

interface AuthActionResult {
  ok: boolean;
  message: string;
}

interface AuthContextValue {
  session: AuthSession | null;
  isAuthenticated: boolean;
  isInitializing: boolean;
  user: UserAccount | null;
  adapterMode: 'cloudflare-worker' | 'ui-preview';
  loginWithWorkers: (email: string, password: string) => Promise<AuthActionResult>;
  registerWithWorkers: (payload: {
    fullName: string;
    organization: string;
    email: string;
    password: string;
  }) => Promise<AuthActionResult>;
  requestPasswordReset: (email: string) => Promise<AuthActionResult>;
  resetPassword: (token: string, newPassword: string) => Promise<AuthActionResult>;
  verifyEmailToken: (token: string) => Promise<AuthActionResult>;
  enterUiPreviewRole: (role: UserRole.CUSTOMER | UserRole.ADMIN) => void;
  updateCurrentUserProfile: (patch: Partial<Pick<UserAccount, 'fullName' | 'organization' | 'phone' | 'twoFactorEnabled'>>) => void;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  // Held strictly in React memory — never persisted in localStorage
  const [session, setSession] = useState<AuthSession | null>(null);
  const adapterMode = getAdapterMode();
  const [isInitializing, setIsInitializing] = useState(adapterMode === 'cloudflare-worker');
  useEffect(() => {
    if (adapterMode !== 'cloudflare-worker') {
      setIsInitializing(false);
      return;
    }
    let active = true;
    callWorkersApi<AuthSession>(WORKERS_ENDPOINTS.authMe, { method: 'GET', timeoutMs: 10000 })
      .then((res) => { if (active) setSession(res.ok && res.data ? res.data : null); })
      .catch(() => { if (active) setSession(null); })
      .finally(() => { if (active) setIsInitializing(false); });
    return () => { active = false; };
  }, [adapterMode]);

  async function loginWithWorkers(
    email: string,
    password: string
  ): Promise<AuthActionResult> {
    if (adapterMode === 'ui-preview') {
      return {
        ok: false,
        message:
          'احراز هویت تولیدی نیازمند اتصال به Cloudflare Workers و پایگاه‌داده D1 است. برای بررسی صفحات کاربری یا مدیریت از ورود پیش‌نمایش UI استفاده کنید.',
      };
    }

    const res = await callWorkersApi<AuthSession>(WORKERS_ENDPOINTS.authLogin, {
      method: 'POST',
      body: { email, password },
    });

    if (!res.ok || !res.data) {
      return { ok: false, message: res.error ?? 'ورود ناموفق بود.' };
    }

    setSession(res.data);
    return { ok: true, message: 'ورود با موفقیت انجام شد.' };
  }

  async function registerWithWorkers(payload: {
    fullName: string;
    organization: string;
    email: string;
    password: string;
  }): Promise<AuthActionResult> {
    if (adapterMode === 'ui-preview') {
      return {
        ok: false,
        message:
          'ثبت‌نام واقعی و ذخیره هش رمز عبور در D1 نیازمند اتصال سرویس Cloudflare Workers است.',
      };
    }

    const res = await callWorkersApi<{ message: string }>(
      WORKERS_ENDPOINTS.authRegister,
      {
        method: 'POST',
        body: payload,
      }
    );

    if (!res.ok) {
      return { ok: false, message: res.error ?? 'ثبت‌نام انجام نشد.' };
    }

    return {
      ok: true,
      message: res.data?.message ?? 'لینک تأیید ایمیل برای شما ارسال شد.',
    };
  }

  async function requestPasswordReset(email: string): Promise<AuthActionResult> {
    if (adapterMode === 'ui-preview') {
      return {
        ok: true,
        message:
          'در حالت پیش‌نمایش UI، درخواست بازیابی برای شبیه‌سازی جریان کاربری ثبت شد. در محیط واقعی، ایمیل توکن بازیابی از طریق Cloudflare Workers ارسال می‌شود.',
      };
    }

    const res = await callWorkersApi<{ message: string }>(
      WORKERS_ENDPOINTS.authForgotPassword,
      { method: 'POST', body: { email } }
    );

    return {
      ok: res.ok,
      message: res.ok
        ? res.data?.message ?? 'در صورت وجود حساب، لینک بازیابی ارسال شد.'
        : res.error ?? 'خطا در ارسال درخواست بازیابی.',
    };
  }

  async function resetPassword(
    token: string,
    newPassword: string
  ): Promise<AuthActionResult> {
    if (adapterMode === 'ui-preview') {
      return {
        ok: true,
        message:
          'در حالت پیش‌نمایش UI، تغییر رمز عبور شبیه‌سازی شد. پس از اتصال Workers، توکن سمت سرور اعتبارسنجی و هش جدید در D1 ذخیره می‌شود.',
      };
    }

    const res = await callWorkersApi<{ message: string }>(
      WORKERS_ENDPOINTS.authResetPassword,
      { method: 'POST', body: { token, newPassword } }
    );

    return {
      ok: res.ok,
      message: res.ok
        ? res.data?.message ?? 'رمز عبور با موفقیت بازنشانی شد.'
        : res.error ?? 'توکن بازیابی معتبر نیست.',
    };
  }

  async function verifyEmailToken(token: string): Promise<AuthActionResult> {
    if (adapterMode === 'ui-preview') {
      return {
        ok: true,
        message: 'تأیید ایمیل در حالت پیش‌نمایش رابط کاربری شبیه‌سازی شد.',
      };
    }

    const res = await callWorkersApi<{ message: string }>(
      WORKERS_ENDPOINTS.authVerifyEmail,
      { method: 'POST', body: { token } }
    );

    return {
      ok: res.ok,
      message: res.ok
        ? res.data?.message ?? 'ایمیل شما با موفقیت تأیید شد.'
        : res.error ?? 'لینک تأیید معتبر نیست یا منقضی شده است.',
    };
  }

  function enterUiPreviewRole(role: UserRole.CUSTOMER | UserRole.ADMIN) {
    const matched =
      INITIAL_USERS.find((u) => u.role === role) ?? INITIAL_USERS[0];
    setSession({
      user: matched,
      mode: 'ui-preview-demo',
      sessionId: `preview-${role}`,
      expiresAt: 'حالت پیش‌نمایش رابط کاربری',
    });
  }

  function updateCurrentUserProfile(
    patch: Partial<
      Pick<UserAccount, 'fullName' | 'organization' | 'phone' | 'twoFactorEnabled'>
    >
  ) {
    setSession((prev) => {
      if (!prev) return null;
      return {
        ...prev,
        user: {
          ...prev.user,
          ...patch,
        },
      };
    });
  }

  async function logout() {
    if (adapterMode === 'cloudflare-worker') {
      await callWorkersApi(WORKERS_ENDPOINTS.authLogout, { method: 'POST' });
    }
    setSession(null);
  }

  return (
    <AuthContext.Provider
      value={{
        session,
        isAuthenticated: session !== null,
        isInitializing,
        user: session?.user ?? null,
        adapterMode,
        loginWithWorkers,
        registerWithWorkers,
        requestPasswordReset,
        resetPassword,
        verifyEmailToken,
        enterUiPreviewRole,
        updateCurrentUserProfile,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}

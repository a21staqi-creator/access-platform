import type { AdapterExecutionMode, ApiResponse } from '../types/domain';

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.trim() || 'https://access-platform-api.a21s-taqi.workers.dev';

export const WORKERS_ENDPOINTS = {
  // Public catalog & intake
  vpnPlans: '/api/v1/vpn/plans',
  vpnOrders: '/api/v1/vpn/orders',
  services: '/api/v1/services',
  portfolio: '/api/v1/portfolio',
  projectRequests: '/api/v1/project-requests',
  contact: '/api/v1/contact',

  // Auth & session management
  authLogin: '/api/v1/auth/login',
  authRegister: '/api/v1/auth/register',
  authLogout: '/api/v1/auth/logout',
  authMe: '/api/v1/auth/me',
  authForgotPassword: '/api/v1/auth/forgot-password',
  authResetPassword: '/api/v1/auth/reset-password',
  authVerifyEmail: '/api/v1/auth/verify-email',
  authSessions: '/api/v1/auth/sessions',

  // Customer workspace & R2 safe uploads
  customerProfile: '/api/v1/customer/profile',
  customerProjects: '/api/v1/customer/projects',
  customerMessages: '/api/v1/customer/messages',
  customerNotifications: '/api/v1/customer/notifications',
  customerInvoices: '/api/v1/customer/invoices',
  customerPayments: '/api/v1/customer/payments',
  customerTickets: '/api/v1/customer/tickets',
  customerPreferences: '/api/v1/customer/preferences',
  r2UploadPresign: '/api/v1/storage/r2/upload',

  // Admin role-enforced endpoints
  adminOverview: '/api/v1/admin/overview',
  adminUsers: '/api/v1/admin/users',
  adminProjects: '/api/v1/admin/projects',
  adminServices: '/api/v1/admin/services',
  adminPortfolio: '/api/v1/admin/portfolio',
  adminInvoices: '/api/v1/admin/invoices',
  adminSupport: '/api/v1/admin/support',
  adminNotifications: '/api/v1/admin/notifications',
  adminSettings: '/api/v1/admin/settings',
  adminInfrastructure: '/api/v1/admin/infrastructure',
  adminNodes: '/api/v1/admin/nodes',
  adminServiceDrafts: '/api/v1/admin/service-drafts',
} as const;

export const ALLOWED_UPLOAD_MIME_TYPES = [
  'application/pdf',
  'image/png',
  'image/jpeg',
  'image/webp',
  'text/plain',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
];

export const MAX_ATTACHMENT_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

export function validateSafeAttachment(file: File): string | null {
  if (file.size > MAX_ATTACHMENT_SIZE_BYTES) {
    return `حجم فایل «${file.name}» از سقف مجاز ۱۰ مگابایت بیشتر است.`;
  }
  if (!ALLOWED_UPLOAD_MIME_TYPES.includes(file.type)) {
    return `فرمت فایل «${file.name}» مجاز نیست. فرمت‌های مجاز: PDF، PNG، JPG، WEBP، TXT، DOCX.`;
  }
  return null;
}

export function getAdapterMode(): AdapterExecutionMode {
  return API_BASE_URL.length > 0 ? 'cloudflare-worker' : 'ui-preview';
}

export function getConfiguredWorkerOrigin(): string {
  return API_BASE_URL || 'تنظیم‌نشده (حالت پیش‌نمایش UI بدون سرور متصل)';
}

interface RequestOptions extends Omit<RequestInit, 'body'> {
  body?: unknown;
  bearerToken?: string;
  timeoutMs?: number;
}

export async function callWorkersApi<T>(
  endpoint: string,
  options: RequestOptions = {}
): Promise<ApiResponse<T>> {
  const mode = getAdapterMode();

  if (mode === 'ui-preview') {
    return {
      ok: false,
      mode,
      endpoint,
      error:
        'سرویس Cloudflare Workers متصل نیست؛ برنامه در حالت پیش‌نمایش رابط کاربری قرار دارد.',
    };
  }

  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), options.timeoutMs ?? 8000);

  try {
    const url = `${API_BASE_URL.replace(/\/$/, '')}${endpoint}`;
    const authHeader: Record<string, string> = options.bearerToken
      ? { Authorization: `Bearer ${options.bearerToken}` }
      : {};

    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        'X-Requested-With': 'ACCESS-Web',
        ...authHeader,
        ...(options.headers ?? {}),
      },
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
    });

    const json = (await response.json().catch(() => null)) as {
      data?: T;
      error?: string;
      reference?: string;
    } | null;

    if (!response.ok) {
      return {
        ok: false,
        mode,
        endpoint,
        error: (json?.error ?? `خطای سرور (${response.status})`) + (json?.reference ? ` کد پیگیری: ${json.reference}` : ''),
      };
    }

    return {
      ok: true,
      mode,
      endpoint,
      data: (json && Object.prototype.hasOwnProperty.call(json, 'data') ? json.data : json) as T,
    };
  } catch (error) {
    // Keep diagnostics useful without ever exposing request bodies or credentials.
    const origin = typeof window !== 'undefined' ? window.location.origin : 'unknown-origin';
    const target = API_BASE_URL.replace(/\/$/, '') + endpoint;
    const isTimeout = error instanceof Error && error.name === 'AbortError';
    const detail = error instanceof Error ? error.message : String(error);
    const message = isTimeout
      ? 'زمان انتظار پاسخ از سرور به پایان رسید. درخواست به API ارسال شد اما در مهلت تعیین‌شده پاسخی دریافت نشد.'
      : error instanceof TypeError
        ? 'مرورگر نتوانست به API وصل شود یا پاسخ را به‌دلیل CORS بخواند. مبدأ سایت: ' + origin + ' | مقصد: ' + target + ' | جزئیات مرورگر: ' + (detail || 'بدون جزئیات')
        : 'خطا هنگام ارتباط با API. مبدأ سایت: ' + origin + ' | مقصد: ' + target + ' | جزئیات: ' + detail;
    return {
      ok: false,
      mode,
      endpoint,
      error: message,
    };
  } finally {
    window.clearTimeout(timeout);
  }
}

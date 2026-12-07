export type EngineId =
  | 'xray'
  | 'sing-box'
  | 'openvpn'
  | 'wireguard'
  | 'shadowsocks'
  | 'hysteria2'
  | 'tuic'
  | 'ipsec'
  | 'openconnect';

export type EngineLifecycle = 'planned' | 'adapter-development' | 'supported';

export interface EngineDescriptor {
  id: EngineId;
  name: string;
  kind: string;
  lifecycle: EngineLifecycle;
  description: string;
  managementMode: 'provider-adapter';
}

/**
 * Product capability catalog, not a live inventory of installed server software.
 * A provider is not available on a node until a real agent reports its version and
 * the adapter passes lifecycle, security, accounting and recovery tests.
 */
export const engineCatalog: readonly EngineDescriptor[] = [
  { id: 'xray', name: 'Xray', kind: 'موتور چندپروتکلی', lifecycle: 'adapter-development', description: 'موتور مستقل ACCESS؛ آداپتور بومی باید کشف نسخه، اعتبارسنجی، مدیریت سرویس و چرخه کاربر را پیاده‌سازی کند.', managementMode: 'provider-adapter' },
  { id: 'sing-box', name: 'sing-box', kind: 'پلتفرم چندپروتکلی', lifecycle: 'planned', description: 'آداپتور مستقل با قابلیت‌های واقعی و نسخه‌بندی‌شده؛ خروجی کلاینت به‌تنهایی نشانه اجرای سرور نیست.', managementMode: 'provider-adapter' },
  { id: 'openvpn', name: 'OpenVPN', kind: 'VPN مستقل', lifecycle: 'planned', description: 'مدیریت اختصاصی حساب‌ها، گواهی‌ها و وضعیت سرویس از طریق رابط پشتیبانی‌شده پیاده‌سازی.', managementMode: 'provider-adapter' },
  { id: 'wireguard', name: 'WireGuard', kind: 'VPN مستقل مبتنی بر Peer', lifecycle: 'planned', description: 'مدیریت اختصاصی Peerها و وضعیت تونل؛ کلیدهای خصوصی فقط در مخزن اسرار سمت سرور نگهداری می‌شوند.', managementMode: 'provider-adapter' },
  { id: 'shadowsocks', name: 'Shadowsocks', kind: 'پروتکل پراکسی', lifecycle: 'planned', description: 'اتصال به پیاده‌سازی مشخص و نسخه‌دار؛ قابلیت‌ها وابسته به نرم‌افزار ارائه‌دهنده هستند.', managementMode: 'provider-adapter' },
  { id: 'hysteria2', name: 'Hysteria 2', kind: 'پروتکل مبتنی بر QUIC', lifecycle: 'planned', description: 'آداپتور مستقل پس از اعتبارسنجی پیاده‌سازی سرور، کلاینت و اندازه‌گیری مصرف.', managementMode: 'provider-adapter' },
  { id: 'tuic', name: 'TUIC', kind: 'پروتکل مبتنی بر QUIC', lifecycle: 'planned', description: 'آداپتور مستقل پس از اعتبارسنجی پیاده‌سازی سرور و سازگاری کلاینت.', managementMode: 'provider-adapter' },
  { id: 'ipsec', name: 'strongSwan / IPsec', kind: 'VPN مبتنی بر IPsec', lifecycle: 'planned', description: 'اتصال از طریق رابط مدیریتی پشتیبانی‌شده و کنترل مستقل سیاست‌ها و وضعیت تونل.', managementMode: 'provider-adapter' },
  { id: 'openconnect', name: 'OpenConnect / ocserv', kind: 'VPN مستقل', lifecycle: 'planned', description: 'آداپتور جداگانه برای مدیریت کاربران و وضعیت سرور با رعایت قابلیت‌های نسخه نصب‌شده.', managementMode: 'provider-adapter' },
] as const;

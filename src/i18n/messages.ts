export const supportedLocales = ['fa', 'en', 'ar', 'tr', 'de'] as const;

export type Locale = (typeof supportedLocales)[number];

export const localeMetadata: Record<Locale, { label: string; nativeLabel: string; direction: 'rtl' | 'ltr' }> = {
  fa: { label: 'Persian', nativeLabel: 'فارسی', direction: 'rtl' },
  en: { label: 'English', nativeLabel: 'English', direction: 'ltr' },
  ar: { label: 'Arabic', nativeLabel: 'العربية', direction: 'rtl' },
  tr: { label: 'Turkish', nativeLabel: 'Türkçe', direction: 'ltr' },
  de: { label: 'German', nativeLabel: 'Deutsch', direction: 'ltr' },
};

export const messages = {
  fa: {
    brand: 'ACCESS',
    tagline: 'اتصال • ساخت • فراتر',
    navigation: { overview: 'نمای کلی', customers: 'مشتریان', products: 'محصولات و پلن‌ها', orders: 'سفارش‌ها', subscriptions: 'اشتراک‌ها', payments: 'پرداخت‌ها', infrastructure: 'زیرساخت', support: 'پشتیبانی', settings: 'تنظیمات' },
    common: { search: 'جست‌وجو', save: 'ذخیره', cancel: 'لغو', loading: 'در حال بارگذاری', status: 'وضعیت', actions: 'عملیات' },
  },
  en: {
    brand: 'ACCESS',
    tagline: 'CONNECT • BUILD • BEYOND',
    navigation: { overview: 'Overview', customers: 'Customers', products: 'Products & plans', orders: 'Orders', subscriptions: 'Subscriptions', payments: 'Payments', infrastructure: 'Infrastructure', support: 'Support', settings: 'Settings' },
    common: { search: 'Search', save: 'Save', cancel: 'Cancel', loading: 'Loading', status: 'Status', actions: 'Actions' },
  },
  ar: {
    brand: 'ACCESS',
    tagline: 'اتصل • ابنِ • تجاوز الحدود',
    navigation: { overview: 'نظرة عامة', customers: 'العملاء', products: 'المنتجات والخطط', orders: 'الطلبات', subscriptions: 'الاشتراكات', payments: 'المدفوعات', infrastructure: 'البنية التحتية', support: 'الدعم', settings: 'الإعدادات' },
    common: { search: 'بحث', save: 'حفظ', cancel: 'إلغاء', loading: 'جارٍ التحميل', status: 'الحالة', actions: 'الإجراءات' },
  },
  tr: {
    brand: 'ACCESS',
    tagline: 'BAĞLAN • İNŞA ET • ÖTESİ',
    navigation: { overview: 'Genel Bakış', customers: 'Müşteriler', products: 'Ürünler ve planlar', orders: 'Siparişler', subscriptions: 'Abonelikler', payments: 'Ödemeler', infrastructure: 'Altyapı', support: 'Destek', settings: 'Ayarlar' },
    common: { search: 'Ara', save: 'Kaydet', cancel: 'İptal', loading: 'Yükleniyor', status: 'Durum', actions: 'İşlemler' },
  },
  de: {
    brand: 'ACCESS',
    tagline: 'VERBINDEN • GESTALTEN • WEITERDENKEN',
    navigation: { overview: 'Übersicht', customers: 'Kunden', products: 'Produkte & Tarife', orders: 'Bestellungen', subscriptions: 'Abonnements', payments: 'Zahlungen', infrastructure: 'Infrastruktur', support: 'Support', settings: 'Einstellungen' },
    common: { search: 'Suchen', save: 'Speichern', cancel: 'Abbrechen', loading: 'Wird geladen', status: 'Status', actions: 'Aktionen' },
  },
} as const;

export type TranslationKey = keyof typeof messages.fa;

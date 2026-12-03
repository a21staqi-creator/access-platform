export type ExplorationEquipmentId = 'scanner' | 'beacon' | 'shield';

export interface ExplorationEquipment {
  id: ExplorationEquipmentId;
  name: string;
  category: 'recon' | 'navigation' | 'defense';
  description: string;
  accent: string;
  charge: number;
  visual: 'visor' | 'beacon' | 'wrist-module';
}

export const EXPLORATION_EQUIPMENT: ExplorationEquipment[] = [
  {
    id: 'scanner', name: 'طیف‌نگار', category: 'recon',
    description: 'نمایش رد سیگنال‌ها و سرنخ‌های محیطی در محدوده نزدیک.',
    accent: '#7DE7F2', charge: 100, visual: 'visor',
  },
  {
    id: 'beacon', name: 'نشانگر سیگنال', category: 'navigation',
    description: 'ثبت نقاط کشف‌شده و ساخت مسیر بازگشت روی نقشه.',
    accent: '#C6F432', charge: 3, visual: 'beacon',
  },
  {
    id: 'shield', name: 'پالس محافظ', category: 'defense',
    description: 'ایجاد پوشش انرژی کوتاه‌مدت در رویدادهای خیالی بازی.',
    accent: '#B6A1FF', charge: 2, visual: 'wrist-module',
  },
];

export type ZeroSignalWeaponId = 'vanta' | 'nova' | 'aegis';

export interface ZeroSignalWeapon {
  id: ZeroSignalWeaponId;
  name: string;
  callsign: string;
  category: 'precision' | 'compact' | 'heavy';
  role: string;
  description: string;
  accent: string;
  energyCost: number;
  silhouette: 'long' | 'compact' | 'wide';
}

export const ZERO_SIGNAL_WEAPONS: ZeroSignalWeapon[] = [
  {
    id: 'vanta',
    name: 'VANTA',
    callsign: 'ZS-07 / LONGFRAME',
    category: 'precision',
    role: 'پالس دقیق',
    description: 'ابزار انرژی دوربرد با قاب کشیده، نشانگر نوری و طراحی پایدار برای هدف‌گیری در محیط بازی.',
    accent: '#8DEBFF',
    energyCost: 6,
    silhouette: 'long',
  },
  {
    id: 'nova',
    name: 'NOVA',
    callsign: 'ZS-03 / COMPACT',
    category: 'compact',
    role: 'پالس سبک',
    description: 'مدل جمع‌وجور و سریع با هسته درخشان؛ انتخاب متعادل برای گشت‌وگذار و رویارویی‌های بازی.',
    accent: '#C6F432',
    energyCost: 4,
    silhouette: 'compact',
  },
  {
    id: 'aegis',
    name: 'AEGIS',
    callsign: 'ZS-11 / HEAVY',
    category: 'heavy',
    role: 'پالس سنگین',
    description: 'سامانه حجیم انرژی با قاب چندلایه و نور بنفش؛ ظاهر قدرتمند با مصرف انرژی بیشتر در بازی.',
    accent: '#B6A1FF',
    energyCost: 9,
    silhouette: 'wide',
  },
];

export const getZeroSignalWeapon = (id: ZeroSignalWeaponId) =>
  ZERO_SIGNAL_WEAPONS.find((weapon) => weapon.id === id) ?? ZERO_SIGNAL_WEAPONS[1];

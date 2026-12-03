export type OperatorId = 'ranger' | 'sentinel' | 'echo';

export interface OperatorProfile {
  id: OperatorId;
  callsign: string;
  name: string;
  role: string;
  description: string;
  colors: {
    body: number;
    trim: number;
    pants: number;
    boots: number;
    accent: number;
  };
}

export const OPERATOR_PROFILES: Record<OperatorId, OperatorProfile> = {
  ranger: {
    id: 'ranger',
    callsign: 'R-01',
    name: 'RANGER',
    role: 'FIELD SCOUT',
    description: 'لباس میدانی خاکستری با جزئیات سبز؛ مناسب گشت‌وگذار در محله‌های متروک.',
    colors: { body: 0x343b3c, trim: 0x737b68, pants: 0x282e2b, boots: 0x171b18, accent: 0xc6f432 },
  },
  sentinel: {
    id: 'sentinel',
    callsign: 'S-02',
    name: 'SENTINEL',
    role: 'SIGNAL GUARD',
    description: 'پوشش تیره با قطعات زرهی نقره‌ای و نشان آبی؛ ظاهر سنگین و محافظتی.',
    colors: { body: 0x202a38, trim: 0x8493a3, pants: 0x171e29, boots: 0x0d121a, accent: 0x58e9ef },
  },
  echo: {
    id: 'echo',
    callsign: 'E-03',
    name: 'ECHO',
    role: 'SIGNAL ANALYST',
    description: 'لباس تاکتیکی بنفش‌ـ‌ذغالی با نشان‌های روشن؛ متخصص ردیابی سیگنال‌ها.',
    colors: { body: 0x302b3d, trim: 0x8b7da8, pants: 0x211e2c, boots: 0x121019, accent: 0xb6a1ff },
  },
};

export const OPERATOR_LIST = Object.values(OPERATOR_PROFILES);

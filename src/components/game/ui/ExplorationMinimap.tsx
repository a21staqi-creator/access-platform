import { Compass, Radio } from 'lucide-react';

interface Props {
  x: number;
  z: number;
  district: string;
}

export function ExplorationMinimap({ x, z, district }: Props) {
  const px = 50 + Math.max(-42, Math.min(42, x)) * 0.62;
  const py = 50 + Math.max(-42, Math.min(42, z)) * 0.62;

  return (
    <section aria-label="نقشه کوچک محیط" className="access-hud w-[138px] overflow-hidden rounded-xl p-2.5 sm:w-[164px]">
      <div className="mb-2 flex items-center justify-between text-[9px] font-semibold tracking-[.18em] text-[#c6f432]">
        <span className="flex items-center gap-1.5"><Radio size={11}/> FIELD MAP</span>
        <Compass size={12}/>
      </div>
      <svg viewBox="0 0 100 100" className="block w-full rounded-lg border border-white/10 bg-[#111b1b]" role="img" aria-label="نقشه شماتیک محله">
        <defs>
          <pattern id="map-grid" width="10" height="10" patternUnits="userSpaceOnUse">
            <path d="M 10 0 L 0 0 0 10" fill="none" stroke="#a9c1a0" strokeOpacity=".12" strokeWidth=".45"/>
          </pattern>
        </defs>
        <rect width="100" height="100" fill="url(#map-grid)"/>
        <path d="M8 50 H92 M50 7 V93 M18 18 L39 39 M82 18 L62 39 M18 82 L39 61 M82 82 L62 61" stroke="#8c9a83" strokeOpacity=".45" strokeWidth="5" fill="none"/>
        <path d="M8 50 H92 M50 7 V93" stroke="#d7d1ad" strokeOpacity=".55" strokeWidth="1.2" strokeDasharray="3 2" fill="none"/>
        <g fill="#b9a58a" fillOpacity=".72">
          <rect x="12" y="12" width="15" height="10" rx="1"/><rect x="72" y="12" width="16" height="12" rx="1"/>
          <rect x="12" y="76" width="18" height="11" rx="1"/><rect x="73" y="74" width="14" height="13" rx="1"/>
          <rect x="35" y="9" width="9" height="12" rx="1"/><rect x="58" y="78" width="10" height="12" rx="1"/>
        </g>
        <circle cx="50" cy="50" r="13" fill="#c6f432" fillOpacity=".08" stroke="#c6f432" strokeOpacity=".3" strokeDasharray="2 2"/>
        <circle cx={px} cy={py} r="3.6" fill="#c6f432" stroke="#f4ffd0" strokeWidth="1.2"/>
        <path d={`M ${px} ${py-8} L ${px-3} ${py-2} L ${px+3} ${py-2} Z`} fill="#c6f432"/>
      </svg>
      <div className="mt-2 flex items-center justify-between gap-2 text-[9px]">
        <span className="truncate text-white/55">{district}</span>
        <span className="shrink-0 font-mono text-[#c6f432]">N ↑</span>
      </div>
    </section>
  );
}

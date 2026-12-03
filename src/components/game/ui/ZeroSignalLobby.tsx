import { useState } from 'react';
import { ArrowUpRight, Compass, ScanLine, Shield, Signal, Sparkles, Crosshair, Zap } from 'lucide-react';
import { EXPLORATION_EQUIPMENT, type ExplorationEquipmentId } from './EquipmentCatalog';
import { ZERO_SIGNAL_WEAPONS, type ZeroSignalWeaponId } from './WeaponCatalog';
import { OPERATOR_LIST, type OperatorId } from '../character/CharacterCatalog';

interface Props {
  onStart: (mode: 'story' | 'open') => void;
  onExit: () => void;
  onSelectEquipment: (id: ExplorationEquipmentId) => void;
  onSelectOperator: (id: OperatorId) => void;
  onSelectWeapon: (id: ZeroSignalWeaponId) => void;
}

export function ZeroSignalLobby({ onStart, onExit, onSelectEquipment, onSelectOperator, onSelectWeapon }: Props) {
  const [selected, setSelected] = useState<ExplorationEquipmentId>('scanner');
  const [selectedOperator, setSelectedOperator] = useState<OperatorId>('ranger');
  const [selectedWeapon, setSelectedWeapon] = useState<ZeroSignalWeaponId>('nova');
  const equipment = EXPLORATION_EQUIPMENT.find((item) => item.id === selected)!;
  const weapon = ZERO_SIGNAL_WEAPONS.find((item) => item.id === selectedWeapon)!;

  return (
    <main className="relative min-h-full overflow-y-auto bg-[#080b0d] text-white selection:bg-[#c6f432]/30">
      <div className="pointer-events-none absolute inset-0 opacity-30" style={{
        backgroundImage: 'linear-gradient(rgba(198,244,50,.045) 1px,transparent 1px),linear-gradient(90deg,rgba(198,244,50,.045) 1px,transparent 1px)',
        backgroundSize: '54px 54px',
        maskImage: 'linear-gradient(to bottom,black,transparent 92%)',
      }} />
      <div className="relative mx-auto flex min-h-full max-w-[1440px] flex-col px-5 py-5 sm:px-10 sm:py-8">
        <header className="flex items-center justify-between border-b border-white/10 pb-5">
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center border border-[#c6f432]/50 bg-[#c6f432]/10 text-[#c6f432]"><Signal size={19}/></div>
            <div><p className="font-mono text-[10px] tracking-[.34em] text-[#c6f432]">ACCESS ORIGINAL EXPERIENCE</p><p className="text-sm font-bold tracking-[.24em]">ZERO SIGNAL</p></div>
          </div>
          <button onClick={onExit} className="border border-white/15 px-4 py-2 text-xs text-white/70 transition hover:border-[#c6f432]/60 hover:text-white">بازگشت به ACCESS</button>
        </header>

        <section className="grid flex-1 items-center gap-8 py-9 lg:grid-cols-[1.05fr_.95fr]">
          <div className="max-w-3xl">
            <div className="mb-5 inline-flex items-center gap-2 border border-[#c6f432]/25 bg-[#c6f432]/5 px-3 py-2 font-mono text-[10px] tracking-[.2em] text-[#c6f432]"><Sparkles size={13}/> CHAPTER 01 / BAGHESTAN</div>
            <h1 className="text-5xl font-black leading-[.95] tracking-[-.06em] sm:text-7xl xl:text-8xl">THE SILENT<br/><span className="text-[#c6f432]">DISTRICT.</span></h1>
            <p className="mt-7 max-w-xl text-sm leading-7 text-white/55 sm:text-base">باغستان خاموش؛ محله‌ای فراموش‌شده میان کوچه‌های خاک‌گرفته، خانه‌های متروک و باغ‌هایی که هنوز نشانه‌هایی از آخرین روزهای شهر را در خود نگه داشته‌اند.</p>
            <div className="mt-9 grid gap-3 sm:grid-cols-2">
              <button onClick={() => onStart('story')} className="group flex min-h-28 flex-col justify-between border border-[#c6f432]/45 bg-[#c6f432]/10 p-5 text-left transition hover:bg-[#c6f432]/15">
                <span className="font-mono text-[10px] tracking-[.24em] text-[#c6f432]">01 / STORY MODE</span>
                <span className="flex items-center justify-between text-lg font-black">شروع فصل اول <ArrowUpRight className="transition group-hover:-translate-y-1 group-hover:translate-x-1"/></span>
              </button>
              <button onClick={() => onStart('open')} className="group flex min-h-28 flex-col justify-between border border-white/15 bg-white/[.035] p-5 text-left transition hover:border-white/35 hover:bg-white/[.07]">
                <span className="font-mono text-[10px] tracking-[.24em] text-white/45">02 / FREE EXPLORATION</span>
                <span className="flex items-center justify-between text-lg font-black">گشت آزاد <Compass className="transition group-hover:rotate-45"/></span>
              </button>
            </div>
          </div>

          <aside className="border border-white/10 bg-[#111719]/90 p-5 shadow-[0_30px_100px_rgba(0,0,0,.4)] sm:p-7">
            <div className="mb-5 border-b border-white/10 pb-5">
              <div className="mb-3 flex items-center justify-between">
                <div><p className="font-mono text-[10px] tracking-[.25em] text-[#c6f432]">OPERATOR SELECT</p><h2 className="mt-1 text-xl font-black">انتخاب شخصیت</h2></div>
                <span className="font-mono text-[9px] text-white/30">01 — 03</span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {OPERATOR_LIST.map((operator) => {
                  const active = selectedOperator === operator.id;
                  return <button key={operator.id} onClick={() => { setSelectedOperator(operator.id); onSelectOperator(operator.id); }} className={`min-w-0 border p-2 text-left transition ${active ? 'border-[#c6f432]/60 bg-[#c6f432]/10' : 'border-white/10 bg-white/[.02] hover:bg-white/[.05]'}`}>
                    <span className="mb-2 block h-8 w-full border border-white/10" style={{background:`linear-gradient(135deg, #${operator.colors.body.toString(16).padStart(6,'0')}, #${operator.colors.trim.toString(16).padStart(6,'0')})`}}>
                      <span className="ml-1 mt-1 block h-1 w-5" style={{background:`#${operator.colors.accent.toString(16).padStart(6,'0')}`}}/>
                    </span>
                    <span className="block truncate font-mono text-[9px] tracking-wider text-white/45">{operator.callsign}</span>
                    <span className="mt-1 block truncate text-[11px] font-black">{operator.name}</span>
                    <span className="mt-1 block h-1 w-full rounded-full bg-white/10"><span className="block h-1 rounded-full" style={{width:active?'100%':'0%',background:'#c6f432'}}/></span>
                  </button>;
                })}
              </div>
              <p className="mt-3 text-[11px] leading-5 text-white/45">{OPERATOR_LIST.find((item) => item.id === selectedOperator)?.description}</p>
            </div>

            <div className="mb-5 border-b border-white/10 pb-5">
              <div className="mb-3 flex items-center justify-between">
                <div><p className="font-mono text-[10px] tracking-[.25em] text-cyan-300">ARMORY / ZERO SIGNAL</p><h2 className="mt-1 text-xl font-black">انتخاب ابزار پالس</h2></div>
                <Crosshair className="text-cyan-300" size={22}/>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {ZERO_SIGNAL_WEAPONS.map((item) => {
                  const active = selectedWeapon === item.id;
                  return <button key={item.id} onClick={() => { setSelectedWeapon(item.id); onSelectWeapon(item.id); }} className={`group border p-2 text-left transition ${active ? 'border-cyan-300/60 bg-cyan-300/10' : 'border-white/10 bg-white/[.02] hover:bg-white/[.05]'}`}>
                    <span className="relative mb-2 flex h-16 items-center justify-center overflow-hidden bg-[#080e14]" style={{borderBottom:`1px solid ${item.accent}44`}}>
                      <span className={`relative block rounded-sm border ${item.silhouette==='long'?'h-2 w-[88%]':item.silhouette==='wide'?'h-5 w-[70%]':'h-3 w-[62%]'}`} style={{borderColor:item.accent,background:`linear-gradient(90deg,#1b2631,${item.accent}55,#17212b)`,boxShadow:`0 0 18px ${item.accent}33`}}>
                        <span className="absolute -top-2 left-[28%] h-2 w-5 border border-white/20 bg-[#26313b]"/>
                        <span className="absolute -bottom-2 left-[42%] h-3 w-2 border border-white/20 bg-[#26313b]"/>
                        <span className="absolute right-2 top-0 h-full w-1" style={{background:item.accent}}/>
                      </span>
                      <span className="absolute bottom-1 right-1 font-mono text-[7px] text-white/35">3D LOADOUT</span>
                    </span>
                    <span className="block font-mono text-[11px] font-black tracking-widest" style={{color:item.accent}}>{item.name}</span>
                    <span className="mt-1 block truncate text-[9px] text-white/45">{item.role}</span>
                    <span className="mt-2 block h-1 rounded-full bg-white/10"><span className="block h-1 rounded-full" style={{width:active?'100%':'0%',background:item.accent}}/></span>
                  </button>;
                })}
              </div>
              <div className="mt-3 flex items-center justify-between gap-3 rounded-lg border border-white/10 bg-black/20 p-3">
                <div className="min-w-0"><p className="font-mono text-[9px] tracking-widest" style={{color:weapon.accent}}>{weapon.callsign}</p><p className="mt-1 text-xs font-bold">{weapon.name} <span className="font-normal text-white/45">/ {weapon.role}</span></p><p className="mt-1 text-[10px] leading-5 text-white/45">{weapon.description}</p></div>
                <div className="shrink-0 text-center"><Zap size={17} style={{color:weapon.accent}}/><p className="mt-1 font-mono text-sm font-bold">{weapon.energyCost}</p><p className="text-[8px] text-white/35">ENERGY</p></div>
              </div>
            </div>

            <div className="flex items-center justify-between border-b border-white/10 pb-4"><div><p className="font-mono text-[10px] tracking-[.25em] text-[#c6f432]">FIELD CONFIGURATION</p><h2 className="mt-1 text-xl font-black">تجهیزات اکتشاف</h2></div><ScanLine className="text-[#c6f432]" size={22}/></div>
            <div className="mt-5 grid gap-2">
              {EXPLORATION_EQUIPMENT.map((item) => {
                const active = selected === item.id;
                const Icon = item.category === 'recon' ? ScanLine : item.category === 'navigation' ? Compass : Shield;
                return <button key={item.id} onClick={() => { setSelected(item.id); onSelectEquipment(item.id); }} className={`flex items-center gap-3 border p-3 text-left transition ${active ? 'border-[#c6f432]/55 bg-[#c6f432]/10' : 'border-white/10 bg-white/[.02] hover:bg-white/[.05]'}`}>
                  <span className="grid h-10 w-10 shrink-0 place-items-center" style={{background: item.accent+'18',color:item.accent}}><Icon size={18}/></span>
                  <span className="min-w-0 flex-1"><span className="block text-sm font-bold">{item.name}</span><span className="mt-1 block text-[11px] leading-5 text-white/45">{item.description}</span></span>
                  <span className="h-2 w-2 rounded-full" style={{background:active?item.accent:'#465057'}}/>
                </button>;
              })}
            </div>
            <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4 text-xs"><span className="text-white/45">تجهیز فعال</span><span style={{color:equipment.accent}}>{equipment.name}</span></div>
            <div className="mt-6 grid grid-cols-3 gap-2 text-center">
              <div className="bg-white/[.035] p-3"><p className="font-mono text-lg font-bold">04</p><p className="mt-1 text-[9px] tracking-wider text-white/35">DISTRICTS</p></div>
              <div className="bg-white/[.035] p-3"><p className="font-mono text-lg font-bold">∞</p><p className="mt-1 text-[9px] tracking-wider text-white/35">DISCOVER</p></div>
              <div className="bg-white/[.035] p-3"><p className="font-mono text-lg font-bold">01</p><p className="mt-1 text-[9px] tracking-wider text-white/35">CHAPTER</p></div>
            </div>
          </aside>
        </section>

        <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4 font-mono text-[9px] tracking-[.18em] text-white/30"><span>ACCESS / ZERO SIGNAL</span><span>LANDSCAPE · THIRD-PERSON · MOBILE WEB</span><span>LOADOUT // {weapon.id.toUpperCase()} · {equipment.id.toUpperCase()}</span></footer>
      </div>
    </main>
  );
}

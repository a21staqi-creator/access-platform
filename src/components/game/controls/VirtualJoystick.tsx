import { useRef, useState, type PointerEvent } from 'react';

export interface JoystickVector { x: number; y: number; }

interface Props {
  onChange: (value: JoystickVector) => void;
  size?: number;
}

export function VirtualJoystick({ onChange, size = 132 }: Props) {
  const pad = useRef<HTMLDivElement>(null);
  const pointer = useRef<number | null>(null);
  const [value, setValue] = useState<JoystickVector>({ x: 0, y: 0 });

  const update = (event: PointerEvent<HTMLDivElement>) => {
    const rect = pad.current?.getBoundingClientRect();
    if (!rect) return;
    const radius = Math.min(rect.width, rect.height) * 0.34;
    const dx = event.clientX - (rect.left + rect.width / 2);
    const dy = event.clientY - (rect.top + rect.height / 2);
    const length = Math.hypot(dx, dy);
    const scale = length > radius ? radius / length : 1;
    const rawX = (dx * scale) / radius;
    const rawY = (dy * scale) / radius;
    const magnitude = Math.hypot(rawX, rawY);
    const deadZone = 0.12;
    const next = magnitude < deadZone
      ? { x: 0, y: 0 }
      : { x: rawX, y: rawY };
    setValue(next);
    onChange(next);
  };

  const release = (event: React.PointerEvent<HTMLDivElement>) => {
    if (pointer.current !== event.pointerId) return;
    pointer.current = null;
    setValue({ x: 0, y: 0 });
    onChange({ x: 0, y: 0 });
  };

  return (
    <div
      ref={pad}
      aria-label="جوی‌استیک حرکت"
      role="application"
      className="relative grid touch-none select-none place-items-center rounded-full border border-white/25 bg-slate-950/30 shadow-[inset_0_0_28px_rgba(0,0,0,.55),0_8px_30px_rgba(0,0,0,.25)] backdrop-blur-md"
      style={{ width: size, height: size, touchAction: 'none' }}
      onPointerDown={(event) => {
        pointer.current = event.pointerId;
        event.currentTarget.setPointerCapture(event.pointerId);
        update(event);
      }}
      onPointerMove={(event) => {
        if (pointer.current === event.pointerId) update(event);
      }}
      onPointerUp={release}
      onPointerCancel={release}
      onLostPointerCapture={() => {
        pointer.current = null;
        setValue({ x: 0, y: 0 });
        onChange({ x: 0, y: 0 });
      }}
    >
      <div className="absolute inset-[18%] rounded-full border border-white/10 bg-white/[.025]"/>
      <div className="absolute inset-[37%] rounded-full border border-[#c6f432]/20"/>
      <div
        className="relative z-10 h-[42%] w-[42%] rounded-full border border-[#d9f58b]/70 bg-gradient-to-br from-[#c6f432]/55 to-[#50651b]/55 shadow-[0_0_22px_rgba(198,244,50,.22)] transition-none"
        style={{ transform: `translate(${value.x * 36}%, ${value.y * 36}%)` }}
      />
      <span className="pointer-events-none absolute bottom-[9%] font-mono text-[8px] tracking-[.2em] text-white/35">MOVE</span>
    </div>
  );
}

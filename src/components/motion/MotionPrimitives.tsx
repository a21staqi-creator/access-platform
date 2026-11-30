import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
} from 'motion/react';

/**
 * Global non-intrusive scroll progress hairline pinned to top edge.
 */
export function ScrollProgressBar() {
  const prefersReduced = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 240,
    damping: 32,
    restDelta: 0.001,
  });

  if (prefersReduced) return null;

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX, transformOrigin: 'right center' }}
      className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[2px] bg-gradient-to-l from-[#C6F432] via-[#E5FF7A] to-[#C4CCD8]/60"
    />
  );
}

/**
 * Desktop-only interactive pointer spotlight (auto-disabled on touch devices and reduced motion).
 */
export function DesktopSpotlight() {
  const prefersReduced = useReducedMotion();
  const [enabled, setEnabled] = useState(false);
  const spotRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (prefersReduced || typeof window === 'undefined') return;
    const finePointer = window.matchMedia('(pointer: fine) and (min-width: 1024px)');
    const updateMatch = () => setEnabled(finePointer.matches);
    updateMatch();
    finePointer.addEventListener('change', updateMatch);
    return () => finePointer.removeEventListener('change', updateMatch);
  }, [prefersReduced]);

  useEffect(() => {
    if (!enabled) return;
    let rafId = 0;
    let latestX = -999;
    let latestY = -999;

    const commit = () => {
      rafId = 0;
      if (spotRef.current) {
        spotRef.current.style.background = `radial-gradient(520px circle at ${latestX}px ${latestY}px, rgba(198, 244, 50, 0.055), rgba(196, 204, 216, 0.025) 35%, transparent 72%)`;
      }
    };

    const handleMove = (event: PointerEvent) => {
      latestX = event.clientX;
      latestY = event.clientY;
      if (!rafId) {
        rafId = window.requestAnimationFrame(commit);
      }
    };

    window.addEventListener('pointermove', handleMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', handleMove);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div
      ref={spotRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-10 transition-opacity duration-300"
    />
  );
}

/**
 * Subtle magnetic attraction wrapper for desktop primary CTA triggers.
 * Falls back to static container on touch devices and reduced motion.
 */
export function MagneticWrapper({
  children,
  strength = 0.18,
  className = '',
}: {
  children: ReactNode;
  strength?: number;
  className?: string;
}) {
  const prefersReduced = useReducedMotion();
  const [canMagnetize, setCanMagnetize] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 260, damping: 20 });
  const springY = useSpring(y, { stiffness: 260, damping: 20 });

  useEffect(() => {
    if (prefersReduced || typeof window === 'undefined') return;
    const mq = window.matchMedia('(pointer: fine)');
    setCanMagnetize(mq.matches);
  }, [prefersReduced]);

  function handlePointerMove(event: React.PointerEvent<HTMLDivElement>) {
    if (!canMagnetize || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const dx = event.clientX - (rect.left + rect.width / 2);
    const dy = event.clientY - (rect.top + rect.height / 2);
    x.set(dx * strength);
    y.set(dy * strength);
  }

  function handlePointerLeave() {
    x.set(0);
    y.set(0);
  }

  if (!canMagnetize) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      ref={ref}
      style={{ x: springX, y: springY }}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={`inline-block ${className}`}
    >
      {children}
    </motion.div>
  );
}

/**
 * Editorial scroll-triggered reveal with compositor-only transform + opacity.
 * Content remains accessible and renders cleanly if reduced-motion is enabled.
 */
export function EditorialReveal({
  children,
  delay = 0,
  yOffset = 22,
  className = '',
}: {
  children: ReactNode;
  delay?: number;
  yOffset?: number;
  className?: string;
}) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: yOffset }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.16 }}
      transition={{
        duration: 0.55,
        delay,
        ease: [0.16, 1, 0.3, 1],
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

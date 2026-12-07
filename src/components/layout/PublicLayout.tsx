import { useEffect, useState, type ReactNode } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { House, Layers3, BriefcaseBusiness, CircleUserRound, Orbit } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { Navbar } from './Navbar';
import { Footer } from './Footer';
import { CommandPalette } from '../common/CommandPalette';
import { DesktopSpotlight, ScrollProgressBar } from '../motion/MotionPrimitives';
import { LimoovpnOrderBanner } from './LimoovpnOrderBanner';

interface PublicLayoutProps {
  children: ReactNode;
}

export function PublicLayout({ children }: PublicLayoutProps) {
  const [commandOpen, setCommandOpen] = useState(false);
  const [showPortalTransition, setShowPortalTransition] = useState(false);
  const location = useLocation();
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    if (prefersReduced) return;
    setShowPortalTransition(true);
    const transitionTimer = window.setTimeout(() => setShowPortalTransition(false), 760);
    return () => window.clearTimeout(transitionTimer);
  }, [location.pathname, prefersReduced]);

  useEffect(() => {
    function handleShortcut(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setCommandOpen((prev) => !prev);
      }
    }
    window.addEventListener('keydown', handleShortcut);
    return () => window.removeEventListener('keydown', handleShortcut);
  }, []);

  return (
    <div className="relative min-h-screen flex flex-col bg-[#05070B] text-[#E6EBF2] access-ambient-canvas overflow-x-clip">
      <ScrollProgressBar />
      <DesktopSpotlight />
      {showPortalTransition && !prefersReduced && (
        <motion.div
          key={location.pathname}
          aria-hidden="true"
          initial={{ scaleY: 0 }}
          animate={{ scaleY: [0, 1, 0] }}
          transition={{ duration: 0.72, times: [0, 0.46, 1], ease: [0.76, 0, 0.24, 1] }}
          style={{ transformOrigin: 'top center' }}
          className="pointer-events-none fixed inset-0 z-[80] flex items-center justify-center bg-[#C6F432] text-[#05070B]"
        >
          <div className="flex flex-col items-center gap-3">
            <span className="font-display-latin text-4xl font-black tracking-[0.24em]">ACCESS<span className="opacity-40">/</span></span>
            <span className="font-mono text-[9px] tracking-[0.34em]">CONNECT • BUILD • BEYOND</span>
          </div>
        </motion.div>
      )}
      <LimoovpnOrderBanner />
      <Navbar onOpenCommand={() => setCommandOpen(true)} />
      <motion.main
        key={location.pathname}
        initial={prefersReduced ? false : { opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-20 flex-1 pb-20 md:pb-0"
      >
        {children}
      </motion.main>
      <Footer onOpenCommand={() => setCommandOpen(true)} />
      <nav aria-label="ناوبری سریع موبایل" className="fixed inset-x-0 bottom-0 z-50 border-t border-white/[0.09] bg-[#070B13]/95 px-3 pt-2 backdrop-blur-2xl md:hidden" style={{ paddingBottom: 'calc(env(safe-area-inset-bottom) + 0.5rem)' }}>
        <div className="mx-auto grid max-w-lg grid-cols-5 gap-1">
          <NavLink to="/" end className={({ isActive }) => isActive ? 'flex min-h-[3.4rem] flex-col items-center justify-center gap-1 rounded-xl bg-[#C6F432]/[0.09] text-[10px] font-medium text-[#C6F432]' : 'flex min-h-[3.4rem] flex-col items-center justify-center gap-1 rounded-xl text-[10px] font-medium text-[#8993A5]'}>
            <House className="h-[18px] w-[18px]" aria-hidden="true" /><span>خانه</span>
          </NavLink>
          <NavLink to="/services" className={({ isActive }) => isActive ? 'flex min-h-[3.4rem] flex-col items-center justify-center gap-1 rounded-xl bg-[#C6F432]/[0.09] text-[10px] font-medium text-[#C6F432]' : 'flex min-h-[3.4rem] flex-col items-center justify-center gap-1 rounded-xl text-[10px] font-medium text-[#8993A5]'}>
            <Layers3 className="h-[18px] w-[18px]" aria-hidden="true" /><span>خدمات</span>
          </NavLink>
          <NavLink to="/universe" className={({ isActive }) => isActive ? 'flex min-h-[3.4rem] flex-col items-center justify-center gap-1 rounded-xl bg-[#C6F432]/[0.09] text-[10px] font-medium text-[#C6F432]' : 'flex min-h-[3.4rem] flex-col items-center justify-center gap-1 rounded-xl text-[10px] font-medium text-[#8993A5]'}>
            <Orbit className="h-[18px] w-[18px]" aria-hidden="true" /><span>جهان</span>
          </NavLink>
          <NavLink to="/portfolio" className={({ isActive }) => isActive ? 'flex min-h-[3.4rem] flex-col items-center justify-center gap-1 rounded-xl bg-[#C6F432]/[0.09] text-[10px] font-medium text-[#C6F432]' : 'flex min-h-[3.4rem] flex-col items-center justify-center gap-1 rounded-xl text-[10px] font-medium text-[#8993A5]'}>
            <BriefcaseBusiness className="h-[18px] w-[18px]" aria-hidden="true" /><span>نمونه‌کار</span>
          </NavLink>
          <NavLink to="/login" className={({ isActive }) => isActive ? 'flex min-h-[3.4rem] flex-col items-center justify-center gap-1 rounded-xl bg-[#C6F432]/[0.09] text-[10px] font-medium text-[#C6F432]' : 'flex min-h-[3.4rem] flex-col items-center justify-center gap-1 rounded-xl text-[10px] font-medium text-[#8993A5]'}>
            <CircleUserRound className="h-[18px] w-[18px]" aria-hidden="true" /><span>حساب من</span>
          </NavLink>
        </div>
      </nav>
      <CommandPalette open={commandOpen} onClose={() => setCommandOpen(false)} />
    </div>
  );
}

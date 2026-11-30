import { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { HeroSection } from '../components/home/HeroSection';
import { AccessUniverseSection } from '../components/home/AccessUniverseSection';
import { ServicesExplorerSection } from '../components/home/ServicesExplorerSection';
import { DigitalArchitectureSection } from '../components/home/DigitalArchitectureSection';
import { PortalScrollStorySection } from '../components/home/PortalScrollStorySection';
import { ProjectShowcaseSection } from '../components/home/ProjectShowcaseSection';
import { HowAccessWorksSection } from '../components/home/HowAccessWorksSection';
import { PlatformPreviewSection } from '../components/home/PlatformPreviewSection';
import { FinalExperienceSection } from '../components/home/FinalExperienceSection';

const HOME_CHAPTERS = [
  { id: 'hero', label: 'معرفی', index: '۰۰' },
  { id: 'universe', label: 'اکوسیستم', index: '۰۱' },
  { id: 'services-explorer', label: 'خدمات', index: '۰۲' },
  { id: 'architecture', label: 'معماری', index: '۰۳' },
  { id: 'portal-story', label: 'مسیر ساخت', index: '۰۴' },
  { id: 'showcase', label: 'پروژه‌ها', index: '۰۵' },
  { id: 'workflow', label: 'فرآیند', index: '۰۶' },
  { id: 'platform-preview', label: 'پورتال', index: '۰۷' },
  { id: 'cta-final', label: 'شروع', index: '۰۸' },
];

export function HomePage() {
  const [activeId, setActiveId] = useState('hero');
  const prefersReduced = useReducedMotion();
  const activeChapter = HOME_CHAPTERS.findIndex((chapter) => chapter.id === activeId);
  const activeIndex = Math.max(0, activeChapter);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
          }
        }
      },
      { rootMargin: '-40% 0px -45% 0px', threshold: 0.05 }
    );

    for (const chapter of HOME_CHAPTERS) {
      const el = document.getElementById(chapter.id);
      if (el) observer.observe(el);
    }

    return () => observer.disconnect();
  }, []);

  function jumpTo(id: string) {
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  return (
    <div className="relative">
      {/* Chapter navigator: a quiet scroll companion, not a second menu */}
      <nav
        aria-label="فهرست فصل‌های صفحه اصلی"
        className="hidden xl:flex fixed right-5 top-1/2 z-40 -translate-y-1/2 flex-col items-end gap-2 rounded-[1.4rem] border border-white/[0.07] bg-[#080C14]/70 p-2.5 shadow-2xl shadow-black/30 backdrop-blur-xl"
      >
        <div className="mb-1 flex w-full items-center justify-between gap-3 px-2">
          <span className="font-mono text-[9px] tracking-[0.2em] text-[#667085]">CHAPTERS</span>
          <span className="font-mono text-[10px] tabular-nums text-[#C6F432]">{String(activeIndex).padStart(2, '0')} / 08</span>
        </div>
        <div className="absolute right-[1.34rem] top-12 bottom-3 w-px bg-white/10" />
        {HOME_CHAPTERS.map((chap, index) => {
          const active = activeId === chap.id;
          return (
            <button
              key={chap.id}
              type="button"
              onClick={() => jumpTo(chap.id)}
              aria-current={active ? 'step' : undefined}
              aria-label={`رفتن به بخش ${chap.label}`}
              className={`group relative z-10 flex min-h-9 items-center gap-3 rounded-full px-2.5 text-[11px] transition-all duration-300 ${
                active
                  ? 'bg-[#C6F432]/10 pr-3 text-[#F1F5F9]'
                  : 'text-[#8892A4] hover:bg-white/[0.04] hover:text-[#F1F5F9]'
              }`}
            >
              <span className={`relative flex h-5 w-5 shrink-0 items-center justify-center rounded-full border font-mono text-[9px] tabular-nums transition-all duration-300 ${
                active ? 'border-[#C6F432] bg-[#C6F432] text-[#05070B]' : 'border-white/15 bg-[#080C14] text-[#667085] group-hover:border-white/40'
              }`}>
                {active && !prefersReduced && (
                  <motion.span
                    layoutId="access-chapter-pulse"
                    className="absolute inset-[-4px] rounded-full border border-[#C6F432]/45"
                    transition={{ duration: 0.35 }}
                  />
                )}
                {String(index).padStart(2, '0')}
              </span>
              <span className={`overflow-hidden whitespace-nowrap transition-all duration-300 ${
                active ? 'max-w-24 opacity-100' : 'max-w-0 opacity-0 group-hover:max-w-24 group-hover:opacity-100'
              }`}>{chap.label}</span>
            </button>
          );
        })}
        <div className="mt-1 h-1 w-full overflow-hidden rounded-full bg-white/10">
          <motion.div
            className="h-full origin-right rounded-full bg-gradient-to-l from-[#C6F432] to-[#E5FF7A]"
            animate={{ scaleX: (activeIndex + 1) / HOME_CHAPTERS.length }}
            transition={{ duration: prefersReduced ? 0 : 0.45, ease: [0.16, 1, 0.3, 1] }}
          />
        </div>
      </nav>

      <div id="hero">
        <HeroSection />
      </div>
      <AccessUniverseSection />
      <ServicesExplorerSection />
      <DigitalArchitectureSection />
      <PortalScrollStorySection />
      <ProjectShowcaseSection />
      <HowAccessWorksSection />
      <PlatformPreviewSection />
      <FinalExperienceSection />
    </div>
  );
}

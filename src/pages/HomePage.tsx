import { useEffect, useState } from 'react';
import { HeroSection } from '../components/home/HeroSection';
import { AccessUniverseSection } from '../components/home/AccessUniverseSection';
import { ServicesExplorerSection } from '../components/home/ServicesExplorerSection';
import { DigitalArchitectureSection } from '../components/home/DigitalArchitectureSection';
import { ProjectShowcaseSection } from '../components/home/ProjectShowcaseSection';
import { HowAccessWorksSection } from '../components/home/HowAccessWorksSection';
import { PlatformPreviewSection } from '../components/home/PlatformPreviewSection';
import { FinalExperienceSection } from '../components/home/FinalExperienceSection';

const HOME_CHAPTERS = [
  { id: 'hero', label: 'معرفی', index: '۰۰' },
  { id: 'universe', label: 'اکوسیستم', index: '۰۱' },
  { id: 'services-explorer', label: 'خدمات', index: '۰۲' },
  { id: 'architecture', label: 'معماری', index: '۰۳' },
  { id: 'showcase', label: 'پروژه‌ها', index: '۰۴' },
  { id: 'workflow', label: 'فرآیند', index: '۰۵' },
  { id: 'platform-preview', label: 'پورتال', index: '۰۶' },
  { id: 'cta-final', label: 'شروع', index: '۰۷' },
];

export function HomePage() {
  const [activeId, setActiveId] = useState('hero');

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
      {/* Subtle Desktop-Only Chapter Navigation Rail */}
      <nav
        aria-label="فهرست فصل‌های صفحه اصلی"
        className="hidden 2xl:flex fixed left-6 top-1/2 -translate-y-1/2 z-30 flex-col gap-1.5 rounded-2xl glass-smoked p-2"
      >
        {HOME_CHAPTERS.map((chap) => {
          const active = activeId === chap.id;
          return (
            <button
              key={chap.id}
              type="button"
              onClick={() => jumpTo(chap.id)}
              className={`flex items-center justify-between gap-3 rounded-xl px-3 py-1.5 text-[11px] transition-colors cursor-pointer ${
                active
                  ? 'bg-[#C6F432]/15 text-[#C6F432] font-semibold'
                  : 'text-[#8892A4] hover:text-[#F1F5F9]'
              }`}
            >
              <span className="font-mono tabular-nums">{chap.index}</span>
              <span>{chap.label}</span>
            </button>
          );
        })}
      </nav>

      <div id="hero">
        <HeroSection />
      </div>
      <AccessUniverseSection />
      <ServicesExplorerSection />
      <DigitalArchitectureSection />
      <ProjectShowcaseSection />
      <HowAccessWorksSection />
      <PlatformPreviewSection />
      <FinalExperienceSection />
    </div>
  );
}

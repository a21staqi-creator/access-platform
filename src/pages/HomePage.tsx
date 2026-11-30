import { HeroSection } from '../components/home/HeroSection';
import { QuickServicesSection } from '../components/home/QuickServicesSection';
import { ProjectShowcaseSection } from '../components/home/ProjectShowcaseSection';
import { FinalExperienceSection } from '../components/home/FinalExperienceSection';

export function HomePage() {
  return (
    <div className="relative">
      <HeroSection />
      <QuickServicesSection />
      <ProjectShowcaseSection />
      <FinalExperienceSection />
    </div>
  );
}

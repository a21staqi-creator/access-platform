import { HeroSection } from '../components/home/HeroSection';
import { AccessWorldSection } from '../components/home/AccessWorldSection';
import { QuickServicesSection } from '../components/home/QuickServicesSection';
import { ProjectShowcaseSection } from '../components/home/ProjectShowcaseSection';
import { FinalExperienceSection } from '../components/home/FinalExperienceSection';

export function HomePage() {
  return (
    <div className="relative">
      <HeroSection />
      <AccessWorldSection />
      <QuickServicesSection />
      <ProjectShowcaseSection />
      <FinalExperienceSection />
    </div>
  );
}

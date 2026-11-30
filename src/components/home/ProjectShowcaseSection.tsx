import { Link } from 'react-router-dom';
import { ArrowUpLeft } from 'lucide-react';
import { usePlatformStore } from '../../context/PlatformStoreContext';
import { MediaFrame } from '../ui/MediaFrame';

export function ProjectShowcaseSection() {
  const { portfolio } = usePlatformStore();
  const projects = portfolio.slice(0, 3);
  if (!projects.length) return null;

  return (
    <section id="showcase" className="border-b border-white/[0.07] bg-[#05070B] py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <div className="mb-10 flex flex-col gap-4 sm:mb-12 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="mb-3 font-mono text-[10px] tracking-[0.24em] text-[#C6F432]">SELECTED WORK</p>
            <h2 className="text-3xl font-black text-white sm:text-4xl">چیزهایی که ساخته‌ایم.</h2>
            <p className="mt-3 max-w-xl text-sm leading-7 text-[#929EAF]">نگاهی کوتاه به چند پروژه و محصول از دنیای ACCESS.</p>
          </div>
          <Link to="/portfolio" className="inline-flex items-center gap-2 text-sm text-[#A7B1C0] transition-colors hover:text-[#C6F432]">همه نمونه‌کارها <ArrowUpLeft className="h-4 w-4" /></Link>
        </div>
        <div className="grid gap-5 lg:grid-cols-3">
          {projects.map((project, index) => (
            <Link key={project.id} to={`/portfolio/${project.slug}`} className="group overflow-hidden rounded-[1.6rem] border border-white/[0.08] bg-[#0A0F18] transition-all hover:-translate-y-1 hover:border-[#C6F432]/35">
              <MediaFrame src={project.imageUrl} alt={project.imageAlt} title={project.title} aspectClass="aspect-[16/10]" className="border-0 border-b border-white/[0.08]" />
              <div className="p-5 sm:p-6">
                <div className="mb-3 flex items-center justify-between gap-3 text-[10px] text-[#788497]">
                  <span>{project.sector}</span><span>{project.year}</span>
                </div>
                <h3 className="text-lg font-bold leading-7 text-white transition-colors group-hover:text-[#C6F432]">{project.title}</h3>
                <p className="mt-2 line-clamp-3 text-xs leading-6 text-[#929EAF]">{project.summary}</p>
                <span className="mt-5 inline-flex items-center gap-2 text-xs font-semibold text-[#C6F432]">مشاهده پروژه <ArrowUpLeft className="h-3.5 w-3.5" /></span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

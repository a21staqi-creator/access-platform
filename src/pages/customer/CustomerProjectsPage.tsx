import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, ArrowUpLeft } from 'lucide-react';
import { CustomerShell } from './CustomerShell';
import { usePlatformStore } from '../../context/PlatformStoreContext';
import { PROJECT_STATUS_META } from '../../data/catalog';
import { ProjectStatus } from '../../types/domain';
import { ActionLink } from '../../components/ui/Button';

const STATUS_FILTERS: { id: 'all' | ProjectStatus; label: string }[] = [
  { id: 'all', label: 'همه وضعیت‌ها' },
  { id: ProjectStatus.SUBMITTED, label: PROJECT_STATUS_META[ProjectStatus.SUBMITTED].label },
  { id: ProjectStatus.UNDER_REVIEW, label: PROJECT_STATUS_META[ProjectStatus.UNDER_REVIEW].label },
  { id: ProjectStatus.APPROVED, label: PROJECT_STATUS_META[ProjectStatus.APPROVED].label },
  { id: ProjectStatus.IN_PROGRESS, label: PROJECT_STATUS_META[ProjectStatus.IN_PROGRESS].label },
  {
    id: ProjectStatus.WAITING_FOR_CUSTOMER,
    label: PROJECT_STATUS_META[ProjectStatus.WAITING_FOR_CUSTOMER].label,
  },
  { id: ProjectStatus.COMPLETED, label: PROJECT_STATUS_META[ProjectStatus.COMPLETED].label },
  { id: ProjectStatus.CANCELLED, label: PROJECT_STATUS_META[ProjectStatus.CANCELLED].label },
];

export function CustomerProjectsPage() {
  const { projects } = usePlatformStore();
  const [statusFilter, setStatusFilter] = useState<'all' | ProjectStatus>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return projects.filter((p) => {
      const matchesStatus = statusFilter === 'all' || p.status === statusFilter;
      const matchesSearch =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.code.toLowerCase().includes(q) ||
        p.serviceTitle.toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });
  }, [projects, statusFilter, searchQuery]);

  return (
    <CustomerShell breadcrumbCurrent="پروژه‌های من">
      <div className="space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="فیلتر وضعیت پروژه"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'all' | ProjectStatus)}
              className="h-10 rounded-xl border silver-hairline bg-[#090D16] px-3.5 text-xs text-[#F1F5F9] focus:border-[#C6F432] focus:outline-none"
            >
              {STATUS_FILTERS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div className="relative w-full lg:w-80">
            <Search
              className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8892A4]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="جستجو بر اساس کد یا عنوان پروژه..."
              aria-label="جستجو در پروژه‌ها"
              className="h-10 w-full rounded-xl border silver-hairline bg-[#090D16] pr-10 pl-4 text-xs text-[#F1F5F9] placeholder:text-[#8892A4] focus:border-[#C6F432] focus:outline-none"
            />
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="rounded-2xl glass-panel p-12 text-center space-y-4">
            <p className="text-base font-semibold text-[#F1F5F9]">
              پروژه‌ای با این فیلتر یافت نشد.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setStatusFilter('all');
                  setSearchQuery('');
                }}
                className="min-h-[40px] rounded-lg border silver-hairline px-4 text-xs text-[#C6F432] cursor-pointer"
              >
                نمایش همه پروژه‌ها
              </button>
              <ActionLink to="/dashboard/new-request" variant="primary" size="sm">
                ثبت پروژه جدید
              </ActionLink>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {filtered.map((prj) => {
              const meta = PROJECT_STATUS_META[prj.status];
              return (
                <article
                  key={prj.id}
                  className="rounded-2xl glass-panel p-6 flex flex-col justify-between space-y-5 hover:border-[#C4CCD8]/35 transition-colors"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-4 text-xs">
                      <span className="font-mono text-[#C6F432] tabular-nums">
                        {prj.code}
                      </span>
                      <span className={`font-medium ${meta.toneClass}`}>
                        {meta.label}
                      </span>
                    </div>

                    <h2 className="text-lg font-bold text-[#F1F5F9]">{prj.title}</h2>
                    <p className="text-xs text-[#9CA6B8]">{prj.serviceTitle}</p>

                    <div className="space-y-1.5 pt-2">
                      <div className="flex items-center justify-between text-xs text-[#8892A4]">
                        <span>پیشرفت اجرایی</span>
                        <span className="font-mono text-[#F1F5F9] tabular-nums">
                          {prj.progressPercent}%
                        </span>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#151D2E]">
                        <div
                          className="h-full bg-[#C6F432]"
                          style={{ width: `${prj.progressPercent}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="border-t silver-hairline pt-4 flex items-center justify-between text-xs">
                    <span className="text-[#8892A4]">
                      راهبر فنی: <span className="text-[#C4CCD8]">{prj.leadEngineer}</span>
                    </span>
                    <Link
                      to={`/dashboard/projects/${prj.id}`}
                      className="inline-flex items-center gap-1 font-semibold text-[#C6F432] hover:underline"
                    >
                      <span>جزئیات و مایلستون‌ها</span>
                      <ArrowUpLeft className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </CustomerShell>
  );
}

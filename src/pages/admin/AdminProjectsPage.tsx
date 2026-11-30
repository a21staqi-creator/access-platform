import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { AdminShell } from './AdminShell';
import { usePlatformStore } from '../../context/PlatformStoreContext';
import { PROJECT_STATUS_META } from '../../data/catalog';
import { ProjectStatus } from '../../types/domain';

const ENGINEER_OPTIONS = [
  'در انتظار تخصیص',
  'آرش کاظمی',
  'سهراب فرهادی',
  'نیلوفر رادمنش',
  'پارسا شریفی',
];

export function AdminProjectsPage() {
  const { projects, updateProjectStatus, assignLeadEngineer } = usePlatformStore();
  const [statusFilter, setStatusFilter] = useState<'all' | ProjectStatus>('all');
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return projects.filter((p) => {
      const matchesStatus = statusFilter === 'all' || p.status === statusFilter;
      const matchesQuery =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.organization.toLowerCase().includes(q) ||
        p.code.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [projects, statusFilter, search]);

  return (
    <AdminShell breadcrumbCurrent="مدیریت پروژه‌ها">
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <select
            aria-label="فیلتر وضعیت پروژه‌ها"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'all' | ProjectStatus)}
            className="h-10 rounded-xl border silver-hairline bg-[#090D16] px-3.5 text-xs text-[#F1F5F9]"
          >
            <option value="all">همه وضعیت‌ها</option>
            {Object.values(ProjectStatus).map((st) => (
              <option key={st} value={st}>
                {PROJECT_STATUS_META[st].label}
              </option>
            ))}
          </select>

          <div className="relative w-full md:w-80">
            <Search
              className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8892A4]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="جستجو بر اساس کد، عنوان یا سازمان..."
              aria-label="جستجوی پروژه"
              className="h-10 w-full rounded-xl border silver-hairline bg-[#090D16] pr-9 pl-3 text-xs text-[#F1F5F9]"
            />
          </div>
        </div>

        <div className="overflow-x-auto rounded-2xl glass-panel">
          <table className="w-full text-right border-collapse">
            <thead>
              <tr className="border-b silver-hairline text-xs text-[#8892A4]">
                <th className="py-3.5 px-5 font-medium">کد</th>
                <th className="py-3.5 px-5 font-medium">عنوان و سازمان</th>
                <th className="py-3.5 px-5 font-medium">بودجه</th>
                <th className="py-3.5 px-5 font-medium">راهبر فنی</th>
                <th className="py-3.5 px-5 font-medium">پیشرفت</th>
                <th className="py-3.5 px-5 font-medium">وضعیت پروژه</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[rgba(196,204,216,0.08)] text-sm">
              {filtered.map((prj) => (
                <tr key={prj.id} className="hover:bg-[#151D2E]/40">
                  <td className="py-4 px-5 font-mono text-xs text-[#C6F432] tabular-nums whitespace-nowrap">
                    {prj.code}
                  </td>
                  <td className="py-4 px-5">
                    <p className="font-semibold text-[#F1F5F9]">{prj.title}</p>
                    <p className="text-xs text-[#8892A4] mt-0.5">
                      {prj.organization} · {prj.ownerName}
                    </p>
                  </td>
                  <td className="py-4 px-5 text-xs text-[#C4CCD8] tabular-nums whitespace-nowrap">
                    {prj.budgetTier}
                  </td>
                  <td className="py-4 px-5 whitespace-nowrap">
                    <select
                      aria-label={`راهبر فنی ${prj.code}`}
                      value={prj.leadEngineer}
                      onChange={(e) => assignLeadEngineer(prj.id, e.target.value)}
                      className="h-9 rounded-lg border silver-hairline bg-[#05070B] px-2.5 text-xs text-[#F1F5F9]"
                    >
                      {ENGINEER_OPTIONS.map((eng) => (
                        <option key={eng} value={eng}>
                          {eng}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="py-4 px-5 font-mono text-xs text-[#F1F5F9] tabular-nums whitespace-nowrap">
                    {prj.progressPercent}%
                  </td>
                  <td className="py-4 px-5 whitespace-nowrap">
                    <select
                      aria-label={`تغییر وضعیت ${prj.code}`}
                      value={prj.status}
                      onChange={(e) =>
                        updateProjectStatus(prj.id, e.target.value as ProjectStatus)
                      }
                      className="h-9 rounded-lg border silver-hairline bg-[#05070B] px-2.5 text-xs text-[#F1F5F9]"
                    >
                      {Object.values(ProjectStatus).map((st) => (
                        <option key={st} value={st}>
                          {PROJECT_STATUS_META[st].label}
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AdminShell>
  );
}

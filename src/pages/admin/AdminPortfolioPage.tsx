import { Link } from 'react-router-dom';
import { ArrowUpLeft } from 'lucide-react';
import { AdminShell } from './AdminShell';
import { usePlatformStore } from '../../context/PlatformStoreContext';

export function AdminPortfolioPage() {
  const { portfolio, togglePortfolioFeatured } = usePlatformStore();

  return (
    <AdminShell breadcrumbCurrent="مدیریت نمونه‌کارها">
      <div className="overflow-x-auto rounded-2xl glass-panel">
        <table className="w-full text-right border-collapse">
          <thead>
            <tr className="border-b silver-hairline text-xs text-[#8892A4]">
              <th className="py-3.5 px-5 font-medium">عنوان پروژه</th>
              <th className="py-3.5 px-5 font-medium">کارفرما و صنعت</th>
              <th className="py-3.5 px-5 font-medium">نتیجه کلیدی</th>
              <th className="py-3.5 px-5 font-medium">نمایش در صفحه اصلی</th>
              <th className="py-3.5 px-5 font-medium">مشاهده عمومی</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[rgba(196,204,216,0.08)] text-sm">
            {portfolio.map((prj) => (
              <tr key={prj.id} className="hover:bg-[#151D2E]/40">
                <td className="py-4 px-5 font-semibold text-[#F1F5F9]">{prj.title}</td>
                <td className="py-4 px-5 text-xs text-[#9CA6B8]">
                  {prj.clientName} · {prj.sector}
                </td>
                <td className="py-4 px-5 text-xs text-[#C6F432]">{prj.outcomeMetric}</td>
                <td className="py-4 px-5 whitespace-nowrap">
                  <button
                    type="button"
                    onClick={() => togglePortfolioFeatured(prj.id)}
                    className={`min-h-[34px] rounded-lg px-3 text-xs font-medium cursor-pointer border ${
                      prj.isFeatured
                        ? 'border-[#C6F432]/50 text-[#C6F432]'
                        : 'silver-hairline text-[#9CA6B8]'
                    }`}
                  >
                    {prj.isFeatured ? 'برجسته‌شده' : 'معمولی'}
                  </button>
                </td>
                <td className="py-4 px-5 whitespace-nowrap">
                  <Link
                    to={`/portfolio/${prj.slug}`}
                    className="inline-flex items-center gap-1 text-xs text-[#C4CCD8] hover:text-[#C6F432]"
                  >
                    <span>باز کردن صفحه</span>
                    <ArrowUpLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AdminShell>
  );
}

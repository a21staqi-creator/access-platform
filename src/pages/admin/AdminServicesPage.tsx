import { useState, type FormEvent } from 'react';
import { AdminShell } from './AdminShell';
import { usePlatformStore } from '../../context/PlatformStoreContext';
import { ServiceCategory } from '../../types/domain';
import { ActionButton } from '../../components/ui/Button';

export function AdminServicesPage() {
  const { services, toggleServiceActive, addServiceOffering } = usePlatformStore();

  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [timeline, setTimeline] = useState('۴ تا ۶ هفته');
  const [budget, setBudget] = useState('از ۳۰۰ میلیون تومان');

  function handleAdd(event: FormEvent) {
    event.preventDefault();
    if (title.trim().length < 4) return;
    const slug = `custom-service-${Date.now()}`;
    addServiceOffering({
      id: `srv-${Date.now()}`,
      indexLabel: `۰${services.length + 1}`,
      slug,
      title: title.trim(),
      subtitle: subtitle.trim() || 'سرویس تخصصی مهندسی ACCESS',
      category: ServiceCategory.CLOUD_EDGE,
      categoryLabel: 'معماری ابری و لبه',
      description:
        subtitle.trim() || 'پکیج تخصصی مهندسی برای استقرار در زیرساخت سازمان.',
      architectureOverview: 'طراحی ماژولار آماده اتصال به Cloudflare Workers و D1.',
      deliverables: ['طراحی معماری', 'پیاده‌سازی کامل', 'مستندات استقرار'],
      typicalTimeline: timeline,
      startingBudget: budget,
      slaSummary: 'پشتیبانی استاندارد سه‌ماهه',
      architectureStack: ['TypeScript', 'Cloudflare Workers', 'D1'],
      faqs: [],
      isFeatured: false,
      isActive: true,
    });
    setTitle('');
    setSubtitle('');
  }

  return (
    <AdminShell breadcrumbCurrent="مدیریت خدمات">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-8 overflow-x-auto rounded-2xl glass-panel">
          <table className="w-full text-right border-collapse">
            <thead>
              <tr className="border-b silver-hairline text-xs text-[#8892A4]">
                <th className="py-3.5 px-5 font-medium">ردیف</th>
                <th className="py-3.5 px-5 font-medium">عنوان سرویس</th>
                <th className="py-3.5 px-5 font-medium">زمان‌بندی</th>
                <th className="py-3.5 px-5 font-medium">شروع بودجه</th>
                <th className="py-3.5 px-5 font-medium">وضعیت انتشار</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[rgba(196,204,216,0.08)] text-sm">
              {services.map((srv) => (
                <tr key={srv.id} className="hover:bg-[#151D2E]/40">
                  <td className="py-4 px-5 font-mono text-xs text-[#C6F432] tabular-nums">
                    {srv.indexLabel}
                  </td>
                  <td className="py-4 px-5">
                    <p className="font-semibold text-[#F1F5F9]">{srv.title}</p>
                    <p className="text-xs text-[#8892A4] mt-0.5">{srv.categoryLabel}</p>
                  </td>
                  <td className="py-4 px-5 text-xs text-[#C4CCD8] tabular-nums whitespace-nowrap">
                    {srv.typicalTimeline}
                  </td>
                  <td className="py-4 px-5 text-xs text-[#C4CCD8] tabular-nums whitespace-nowrap">
                    {srv.startingBudget}
                  </td>
                  <td className="py-4 px-5 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => toggleServiceActive(srv.id)}
                      className={`min-h-[34px] rounded-lg px-3 text-xs font-medium cursor-pointer border ${
                        srv.isActive
                          ? 'border-emerald-500/40 text-emerald-400'
                          : 'border-amber-500/40 text-amber-300'
                      }`}
                    >
                      {srv.isActive ? 'فعال در کاتالوگ' : 'غیرفعال'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <form
          onSubmit={handleAdd}
          className="lg:col-span-4 rounded-2xl glass-panel p-6 space-y-4 h-fit"
        >
          <h1 className="text-base font-bold text-[#F1F5F9]">افزودن سرویس جدید</h1>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="عنوان سرویس مهندسی..."
            aria-label="عنوان سرویس"
            className="h-11 w-full rounded-xl border silver-hairline bg-[#05070B]/80 px-4 text-sm text-[#F1F5F9]"
          />
          <input
            type="text"
            value={subtitle}
            onChange={(e) => setSubtitle(e.target.value)}
            placeholder="توضیح کوتاه..."
            aria-label="توضیح کوتاه سرویس"
            className="h-11 w-full rounded-xl border silver-hairline bg-[#05070B]/80 px-4 text-sm text-[#F1F5F9]"
          />
          <input
            type="text"
            value={timeline}
            onChange={(e) => setTimeline(e.target.value)}
            placeholder="زمان تخمینی"
            aria-label="زمان تخمینی"
            className="h-11 w-full rounded-xl border silver-hairline bg-[#05070B]/80 px-4 text-sm text-[#F1F5F9]"
          />
          <input
            type="text"
            value={budget}
            onChange={(e) => setBudget(e.target.value)}
            placeholder="شروع بودجه"
            aria-label="شروع بودجه"
            className="h-11 w-full rounded-xl border silver-hairline bg-[#05070B]/80 px-4 text-sm text-[#F1F5F9]"
          />
          <ActionButton
            type="submit"
            variant="primary"
            size="md"
            className="w-full"
            disabled={title.trim().length < 4}
          >
            افزودن به فهرست خدمات
          </ActionButton>
        </form>
      </div>
    </AdminShell>
  );
}

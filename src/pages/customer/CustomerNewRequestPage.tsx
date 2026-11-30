import { useState, type ChangeEvent, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Paperclip, Trash2 } from 'lucide-react';
import { CustomerShell } from './CustomerShell';
import { usePlatformStore } from '../../context/PlatformStoreContext';
import { useAuth } from '../../context/AuthContext';
import { platformService } from '../../services/platformService';
import { validateSafeAttachment } from '../../services/apiClient';
import { ActionButton } from '../../components/ui/Button';

export function CustomerNewRequestPage() {
  const { services, addProject } = usePlatformStore();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [title, setTitle] = useState('');
  const [serviceSlug, setServiceSlug] = useState(services[0]?.slug ?? '');
  const [budgetTier, setBudgetTier] = useState('۳۰۰ تا ۵۰۰ میلیون تومان');
  const [timeline, setTimeline] = useState('۱ تا ۲ ماه');
  const [requiresNda, setRequiresNda] = useState(true);
  const [requirements, setRequirements] = useState('');
  const [attachments, setAttachments] = useState<
    { fileName: string; mimeType: string; sizeBytes: number; r2ObjectKey: string }[]
  >([]);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    setError(null);
    const files = event.target.files;
    if (!files) return;
    for (let i = 0; i < files.length; i += 1) {
      const file = files[i];
      const err = validateSafeAttachment(file);
      if (err) {
        setError(err);
        return;
      }
      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
      setAttachments((prev) => [
        ...prev,
        {
          fileName: file.name,
          mimeType: file.type,
          sizeBytes: file.size,
          r2ObjectKey: `customer-uploads/${Date.now()}-${safeName}`,
        },
      ]);
    }
    event.target.value = '';
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    if (title.trim().length < 4) {
      setError('عنوان پروژه حداقل باید ۴ کاراکتر باشد.');
      return;
    }
    if (requirements.trim().length < 20) {
      setError('شرح نیازمندی‌ها حداقل باید ۲۰ کاراکتر باشد.');
      return;
    }

    setSubmitting(true);
    const res = await platformService.submitProjectRequest(
      {
        fullName: user?.fullName ?? 'کارفرما',
        organization: user?.organization ?? 'سازمان',
        email: user?.email ?? 'client@organization.ir',
        phone: user?.phone ?? '09120000000',
        title: title.trim(),
        serviceSlug,
        budgetTier,
        timeline,
        requiresNda,
        requirements: requirements.trim(),
        attachments,
      },
      user?.id
    );
    setSubmitting(false);

    if (!res.ok || !res.data) {
      setError(res.error ?? 'ثبت درخواست انجام نشد.');
      return;
    }

    addProject(res.data);
    navigate(`/dashboard/projects/${res.data.id}`);
  }

  return (
    <CustomerShell breadcrumbCurrent="درخواست پروژه جدید">
      <div className="max-w-3xl">
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl glass-panel p-7 sm:p-9 space-y-6"
        >
          <div className="border-b silver-hairline pb-4">
            <h1 className="text-xl font-bold text-[#F1F5F9]">ثبت درخواست پروژه جدید</h1>
            <p className="mt-1 text-xs text-[#9CA6B8]">
              مشخصات و فایل‌های مرجع را وارد کنید تا بلافاصله در فهرست پروژه‌های شما ثبت شود.
            </p>
          </div>

          <div>
            <label htmlFor="cust-req-title" className="block text-xs text-[#C4CCD8] mb-2">
              عنوان پروژه *
            </label>
            <input
              id="cust-req-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="مثلاً: پیاده‌سازی موتور گزارش‌گیری و اتصال R2"
              className="h-11 w-full rounded-xl border silver-hairline bg-[#05070B]/80 px-4 text-sm text-[#F1F5F9] focus:border-[#C6F432] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="cust-req-srv" className="block text-xs text-[#C4CCD8] mb-2">
                سرویس مرتبط
              </label>
              <select
                id="cust-req-srv"
                value={serviceSlug}
                onChange={(e) => setServiceSlug(e.target.value)}
                className="h-11 w-full rounded-xl border silver-hairline bg-[#05070B]/80 px-3 text-xs text-[#F1F5F9] focus:border-[#C6F432] focus:outline-none"
              >
                {services.map((s) => (
                  <option key={s.slug} value={s.slug}>
                    {s.title}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="cust-req-budget" className="block text-xs text-[#C4CCD8] mb-2">
                بازه بودجه
              </label>
              <select
                id="cust-req-budget"
                value={budgetTier}
                onChange={(e) => setBudgetTier(e.target.value)}
                className="h-11 w-full rounded-xl border silver-hairline bg-[#05070B]/80 px-3 text-xs text-[#F1F5F9] focus:border-[#C6F432] focus:outline-none"
              >
                <option value="۱۵۰ تا ۳۰۰ میلیون تومان">۱۵۰ تا ۳۰۰ میلیون تومان</option>
                <option value="۳۰۰ تا ۵۰۰ میلیون تومان">۳۰۰ تا ۵۰۰ میلیون تومان</option>
                <option value="۵۰۰ تا ۹۰۰ میلیون تومان">۵۰۰ تا ۹۰۰ میلیون تومان</option>
                <option value="بیش از ۹۰۰ میلیون تومان">بیش از ۹۰۰ میلیون تومان</option>
              </select>
            </div>

            <div>
              <label htmlFor="cust-req-time" className="block text-xs text-[#C4CCD8] mb-2">
                زمان‌بندی
              </label>
              <select
                id="cust-req-time"
                value={timeline}
                onChange={(e) => setTimeline(e.target.value)}
                className="h-11 w-full rounded-xl border silver-hairline bg-[#05070B]/80 px-3 text-xs text-[#F1F5F9] focus:border-[#C6F432] focus:outline-none"
              >
                <option value="کمتر از ۱ ماه">کمتر از ۱ ماه</option>
                <option value="۱ تا ۲ ماه">۱ تا ۲ ماه</option>
                <option value="۲ تا ۴ ماه">۲ تا ۴ ماه</option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="cust-req-desc" className="block text-xs text-[#C4CCD8] mb-2">
              نیازمندی‌های فنی و اهداف *
            </label>
            <textarea
              id="cust-req-desc"
              rows={5}
              value={requirements}
              onChange={(e) => setRequirements(e.target.value)}
              placeholder="شرح دقیق نیاز، سیستم‌های متصل و معیار پذیرش..."
              className="w-full rounded-xl border silver-hairline bg-[#05070B]/80 p-4 text-sm text-[#F1F5F9] focus:border-[#C6F432] focus:outline-none leading-7"
            />
          </div>

          <div className="rounded-xl border silver-hairline bg-[#05070B]/50 p-4 space-y-3">
            <div className="flex items-center justify-between gap-4">
              <span className="text-xs text-[#C4CCD8]">
                پیوست فایل مرجع (PDF، تصویر، TXT، DOCX · حداکثر ۱۰ مگابایت)
              </span>
              <label className="inline-flex min-h-[38px] cursor-pointer items-center gap-2 rounded-lg border silver-hairline bg-[#0F1522] px-3 text-xs text-[#C6F432]">
                <Paperclip className="h-3.5 w-3.5" aria-hidden="true" />
                <span>انتخاب فایل</span>
                <input
                  type="file"
                  multiple
                  accept=".pdf,.png,.jpg,.jpeg,.webp,.txt,.docx"
                  onChange={handleFileChange}
                  className="sr-only"
                />
              </label>
            </div>

            {attachments.length > 0 && (
              <ul className="divide-y divide-[rgba(196,204,216,0.08)]">
                {attachments.map((att, idx) => (
                  <li
                    key={att.r2ObjectKey}
                    className="flex items-center justify-between py-2 text-xs"
                  >
                    <span dir="ltr" className="text-[#E6EBF2]">
                      {att.fileName}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setAttachments((prev) => prev.filter((_, i) => i !== idx))
                      }
                      className="text-[#8892A4] hover:text-rose-400 cursor-pointer"
                      aria-label={`حذف ${att.fileName}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="flex items-center gap-2.5">
            <input
              id="cust-req-nda"
              type="checkbox"
              checked={requiresNda}
              onChange={(e) => setRequiresNda(e.target.checked)}
              className="h-4 w-4 accent-[#C6F432]"
            />
            <label htmlFor="cust-req-nda" className="text-xs text-[#C4CCD8]">
              اعمال توافق‌نامه محرمانگی (NDA) برای این پروژه
            </label>
          </div>

          {error && (
            <p className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-xs text-rose-300">
              {error}
            </p>
          )}

          <ActionButton type="submit" variant="primary" size="lg" disabled={submitting}>
            {submitting ? 'در حال ثبت...' : 'ثبت نهایی درخواست پروژه'}
          </ActionButton>
        </form>
      </div>
    </CustomerShell>
  );
}

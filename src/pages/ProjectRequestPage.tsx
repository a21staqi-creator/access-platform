import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CheckCircle2, Paperclip, Trash2 } from 'lucide-react';
import { usePlatformStore } from '../context/PlatformStoreContext';
import { useAuth } from '../context/AuthContext';
import { platformService } from '../services/platformService';
import { validateSafeAttachment } from '../services/apiClient';
import type { PlatformProject } from '../types/domain';
import { SectionHeader } from '../components/ui/SectionHeader';
import { ActionButton, ActionLink } from '../components/ui/Button';

const BUDGET_TIERS = [
  '۱۵۰ تا ۳۰۰ میلیون تومان',
  '۳۰۰ تا ۵۰۰ میلیون تومان',
  '۵۰۰ تا ۹۰۰ میلیون تومان',
  'بیش از ۹۰۰ میلیون تومان',
  'نیازمند برآورد فنی پس از جلسه',
];

const TIMELINES = [
  'کمتر از ۱ ماه (فاز فوری)',
  '۱ تا ۲ ماه',
  '۲ تا ۴ ماه',
  'بیش از ۴ ماه (نقشه راه بلندمدت)',
];

interface RequestErrors {
  fullName?: string;
  organization?: string;
  email?: string;
  phone?: string;
  title?: string;
  requirements?: string;
}

interface PendingAttachment {
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  r2ObjectKey: string;
}

export function ProjectRequestPage() {
  const [searchParams] = useSearchParams();
  const initialServiceParam = searchParams.get('service');
  const { services, addProject } = usePlatformStore();
  const { user } = useAuth();

  const [fullName, setFullName] = useState(user?.fullName ?? '');
  const [organization, setOrganization] = useState(user?.organization ?? '');
  const [email, setEmail] = useState(user?.email ?? '');
  const [phone, setPhone] = useState(user?.phone ?? '');
  const [title, setTitle] = useState('');
  const [serviceSlug, setServiceSlug] = useState(services[0]?.slug ?? '');
  const [budgetTier, setBudgetTier] = useState(BUDGET_TIERS[1]);
  const [timeline, setTimeline] = useState(TIMELINES[1]);
  const [requiresNda, setRequiresNda] = useState(false);
  const [requirements, setRequirements] = useState('');
  const [attachments, setAttachments] = useState<PendingAttachment[]>([]);
  const [attachmentError, setAttachmentError] = useState<string | null>(null);

  const [errors, setErrors] = useState<RequestErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submittedRecord, setSubmittedRecord] = useState<{
    record: PlatformProject;
    mode: string;
  } | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    if (!initialServiceParam) return;
    const matched = services.find(
      (s) => s.slug === initialServiceParam || s.category === initialServiceParam
    );
    if (matched) {
      setServiceSlug(matched.slug);
    }
  }, [initialServiceParam, services]);

  const selectedService =
    services.find((s) => s.slug === serviceSlug) ?? services[0];

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    setAttachmentError(null);
    const files = event.target.files;
    if (!files) return;

    const accepted: PendingAttachment[] = [];
    for (let i = 0; i < files.length; i += 1) {
      const file = files[i];
      const validationError = validateSafeAttachment(file);
      if (validationError) {
        setAttachmentError(validationError);
        return;
      }
      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
      accepted.push({
        fileName: file.name,
        mimeType: file.type,
        sizeBytes: file.size,
        r2ObjectKey: `pending-uploads/${Date.now()}-${safeName}`,
      });
    }
    setAttachments((prev) => [...prev, ...accepted]);
    event.target.value = '';
  }

  function validate(): boolean {
    const next: RequestErrors = {};
    if (fullName.trim().length < 2) next.fullName = 'نام متقاضی الزامی است.';
    if (organization.trim().length < 2) next.organization = 'نام سازمان یا شرکت الزامی است.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      next.email = 'ایمیل سازمانی یا کاری معتبر وارد کنید.';
    }
    if (phone.trim().length < 8) next.phone = 'شماره تماس معتبر وارد کنید.';
    if (title.trim().length < 4) next.title = 'عنوان پروژه حداقل باید ۴ کاراکتر باشد.';
    if (requirements.trim().length < 20) {
      next.requirements = 'لطفاً شرح نیاز فنی را با حداقل ۲۰ کاراکتر بنویسید.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setSubmitError(null);
    if (!validate()) return;

    setSubmitting(true);
    const result = await platformService.submitProjectRequest(
      {
        fullName: fullName.trim(),
        organization: organization.trim(),
        email: email.trim(),
        phone: phone.trim(),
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

    if (!result.ok || !result.data) {
      setSubmitError(result.error ?? 'ثبت درخواست با خطا مواجه شد.');
      return;
    }

    addProject(result.data);
    setSubmittedRecord({
      record: result.data,
      mode: result.mode,
    });
  }

  return (
    <div className="py-16 lg:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12">
        <SectionHeader
          index="۰۱"
          kicker="ثبت درخواست پروژه"
          title="تعریف محدوده فنی، پیوست مستندات و زمان‌بندی"
          description="درخواست شما پس از ثبت، با کد پیگیری اختصاصی در پورتال کارفرما و صف بررسی فنی قرار می‌گیرد."
        />

        {submittedRecord ? (
          <div className="rounded-3xl glass-luminous p-8 sm:p-10 max-w-3xl space-y-6">
            <div className="flex items-center gap-3 text-[#C6F432]">
              <CheckCircle2 className="h-6 w-6 shrink-0" aria-hidden="true" />
              <h2 className="text-xl font-bold text-[#F1F5F9]">
                درخواست پروژه ثبت شد
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-y silver-hairline py-5 text-sm">
              <div>
                <p className="text-xs text-[#8892A4]">کد پیگیری پروژه</p>
                <p className="mt-1 font-mono text-base font-semibold text-[#C6F432] tabular-nums">
                  {submittedRecord.record.code}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#8892A4]">عنوان پروژه</p>
                <p className="mt-1 font-semibold text-[#F1F5F9]">
                  {submittedRecord.record.title}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#8892A4]">فایل‌های پیوست (R2 Metadata)</p>
                <p className="mt-1 text-[#C4CCD8] tabular-nums">
                  {submittedRecord.record.attachments.length} فایل
                </p>
              </div>
              <div>
                <p className="text-xs text-[#8892A4]">حالت ذخیره‌سازی</p>
                <p className="mt-1 text-xs text-[#9CA6B8]">
                  {submittedRecord.mode === 'cloudflare-worker'
                    ? 'ذخیره‌شده در Cloudflare D1 و R2'
                    : 'ثبت‌شده در نشست پیش‌نمایش UI (آماده ارسال به Workers)'}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <ActionLink to="/dashboard/projects" variant="primary" size="md">
                مشاهده در مرکز پروژه‌ها
              </ActionLink>
              <ActionButton
                variant="silver"
                size="md"
                onClick={() => {
                  setSubmittedRecord(null);
                  setTitle('');
                  setRequirements('');
                  setAttachments([]);
                }}
              >
                ثبت درخواست جدید
              </ActionButton>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
            <form
              onSubmit={handleSubmit}
              noValidate
              className="lg:col-span-8 rounded-3xl glass-smoked p-7 sm:p-9 space-y-6"
            >
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="req-fullname"
                    className="block text-xs font-medium text-[#C4CCD8] mb-2"
                  >
                    نام و نام خانوادگی *
                  </label>
                  <input
                    id="req-fullname"
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="نام نماینده فنی یا مدیر پروژه"
                    className="h-11 w-full rounded-xl border silver-hairline bg-[#05070B]/80 px-4 text-sm text-[#F1F5F9] placeholder:text-[#8892A4]/70 focus:border-[#C6F432] focus:outline-none"
                  />
                  {errors.fullName && (
                    <p className="mt-1.5 text-xs text-rose-400">{errors.fullName}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="req-org"
                    className="block text-xs font-medium text-[#C4CCD8] mb-2"
                  >
                    نام سازمان یا کسب‌وکار *
                  </label>
                  <input
                    id="req-org"
                    type="text"
                    value={organization}
                    onChange={(e) => setOrganization(e.target.value)}
                    placeholder="نام شرکت یا تیم"
                    className="h-11 w-full rounded-xl border silver-hairline bg-[#05070B]/80 px-4 text-sm text-[#F1F5F9] placeholder:text-[#8892A4]/70 focus:border-[#C6F432] focus:outline-none"
                  />
                  {errors.organization && (
                    <p className="mt-1.5 text-xs text-rose-400">{errors.organization}</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="req-email"
                    className="block text-xs font-medium text-[#C4CCD8] mb-2"
                  >
                    ایمیل کاری *
                  </label>
                  <input
                    id="req-email"
                    type="email"
                    dir="ltr"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="cto@organization.ir"
                    className="h-11 w-full rounded-xl border silver-hairline bg-[#05070B]/80 px-4 text-sm text-[#F1F5F9] placeholder:text-[#8892A4]/70 focus:border-[#C6F432] focus:outline-none text-left"
                  />
                  {errors.email && (
                    <p className="mt-1.5 text-xs text-rose-400">{errors.email}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="req-phone"
                    className="block text-xs font-medium text-[#C4CCD8] mb-2"
                  >
                    شماره تماس مستقیم *
                  </label>
                  <input
                    id="req-phone"
                    type="tel"
                    dir="ltr"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="09120000000"
                    className="h-11 w-full rounded-xl border silver-hairline bg-[#05070B]/80 px-4 text-sm text-[#F1F5F9] placeholder:text-[#8892A4]/70 focus:border-[#C6F432] focus:outline-none text-left tabular-nums"
                  />
                  {errors.phone && (
                    <p className="mt-1.5 text-xs text-rose-400">{errors.phone}</p>
                  )}
                </div>
              </div>

              <div>
                <label
                  htmlFor="req-title"
                  className="block text-xs font-medium text-[#C4CCD8] mb-2"
                >
                  عنوان پروژه *
                </label>
                <input
                  id="req-title"
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="مثلاً: بازطراحی سامانه تسویه و پورتال مشتریان"
                  className="h-11 w-full rounded-xl border silver-hairline bg-[#05070B]/80 px-4 text-sm text-[#F1F5F9] placeholder:text-[#8892A4]/70 focus:border-[#C6F432] focus:outline-none"
                />
                {errors.title && (
                  <p className="mt-1.5 text-xs text-rose-400">{errors.title}</p>
                )}
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
                <div>
                  <label
                    htmlFor="req-service"
                    className="block text-xs font-medium text-[#C4CCD8] mb-2"
                  >
                    حوزه اصلی خدمت
                  </label>
                  <select
                    id="req-service"
                    value={serviceSlug}
                    onChange={(e) => setServiceSlug(e.target.value)}
                    className="h-11 w-full rounded-xl border silver-hairline bg-[#05070B]/80 px-3 text-sm text-[#F1F5F9] focus:border-[#C6F432] focus:outline-none"
                  >
                    {services.map((srv) => (
                      <option key={srv.slug} value={srv.slug}>
                        {srv.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="req-budget"
                    className="block text-xs font-medium text-[#C4CCD8] mb-2"
                  >
                    بازه بودجه تخمینی
                  </label>
                  <select
                    id="req-budget"
                    value={budgetTier}
                    onChange={(e) => setBudgetTier(e.target.value)}
                    className="h-11 w-full rounded-xl border silver-hairline bg-[#05070B]/80 px-3 text-sm text-[#F1F5F9] focus:border-[#C6F432] focus:outline-none"
                  >
                    {BUDGET_TIERS.map((tier) => (
                      <option key={tier} value={tier}>
                        {tier}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="req-timeline"
                    className="block text-xs font-medium text-[#C4CCD8] mb-2"
                  >
                    افق زمانی مطلوب
                  </label>
                  <select
                    id="req-timeline"
                    value={timeline}
                    onChange={(e) => setTimeline(e.target.value)}
                    className="h-11 w-full rounded-xl border silver-hairline bg-[#05070B]/80 px-3 text-sm text-[#F1F5F9] focus:border-[#C6F432] focus:outline-none"
                  >
                    {TIMELINES.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="req-summary"
                  className="block text-xs font-medium text-[#C4CCD8] mb-2"
                >
                  شرح فنی پروژه، اهداف و نیازمندی‌های کلیدی *
                </label>
                <textarea
                  id="req-summary"
                  rows={5}
                  value={requirements}
                  onChange={(e) => setRequirements(e.target.value)}
                  placeholder="توضیح دهید سیستم فعلی شما چیست، چه گلوگاهی دارید و خروجی نهایی چه مشخصاتی باید داشته باشد..."
                  className="w-full rounded-xl border silver-hairline bg-[#05070B]/80 p-4 text-sm text-[#F1F5F9] placeholder:text-[#8892A4]/70 focus:border-[#C6F432] focus:outline-none leading-7"
                />
                {errors.requirements && (
                  <p className="mt-1.5 text-xs text-rose-400">{errors.requirements}</p>
                )}
              </div>

              {/* Safe R2 File Attachment Input */}
              <div className="space-y-3 rounded-xl border silver-hairline bg-[#05070B]/50 p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold text-[#F1F5F9]">
                      فایل‌های مرجع فنی (آماده ذخیره در Cloudflare R2)
                    </p>
                    <p className="text-[11px] text-[#8892A4] mt-0.5">
                      فرمت‌های مجاز: PDF، PNG، JPG، WEBP، TXT، DOCX · حداکثر ۱۰ مگابایت
                    </p>
                  </div>

                  <label className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-lg border silver-hairline-strong bg-[#0F1522] px-3.5 text-xs font-medium text-[#E6EBF2] hover:border-[#C6F432] transition-colors">
                    <Paperclip className="h-3.5 w-3.5 text-[#C6F432]" aria-hidden="true" />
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

                {attachmentError && (
                  <p className="text-xs text-rose-400">{attachmentError}</p>
                )}

                {attachments.length > 0 && (
                  <ul className="divide-y divide-[rgba(196,204,216,0.08)] pt-2">
                    {attachments.map((att, idx) => (
                      <li
                        key={att.r2ObjectKey}
                        className="flex items-center justify-between gap-3 py-2 text-xs"
                      >
                        <div className="min-w-0">
                          <p className="text-[#E6EBF2] truncate" dir="ltr">
                            {att.fileName}
                          </p>
                          <p className="font-mono text-[11px] text-[#8892A4] tabular-nums">
                            {(att.sizeBytes / 1024).toFixed(0)} KB
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            setAttachments((prev) => prev.filter((_, i) => i !== idx))
                          }
                          aria-label={`حذف ${att.fileName}`}
                          className="p-1.5 text-[#8892A4] hover:text-rose-400 cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="flex items-center gap-3 pt-1">
                <input
                  id="req-nda"
                  type="checkbox"
                  checked={requiresNda}
                  onChange={(e) => setRequiresNda(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-600 bg-[#05070B] accent-[#C6F432]"
                />
                <label htmlFor="req-nda" className="text-xs sm:text-sm text-[#C4CCD8]">
                  پیش از تبادل مستندات معماری، امضای توافق‌نامه محرمانگی (NDA) مورد نیاز است.
                </label>
              </div>

              {submitError && (
                <p className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-xs text-rose-300">
                  {submitError}
                </p>
              )}

              <div className="pt-2">
                <ActionButton
                  type="submit"
                  variant="primary"
                  size="lg"
                  disabled={submitting}
                >
                  {submitting ? 'در حال ثبت درخواست...' : 'ارسال درخواست ارزیابی فنی'}
                </ActionButton>
              </div>
            </form>

            {/* Live Scope Summary Sidebar */}
            <aside className="lg:col-span-4 lg:sticky lg:top-24 rounded-3xl glass-metallic p-7 space-y-6">
              <div className="space-y-1.5 border-b silver-hairline pb-4">
                <p className="text-xs text-[#C6F432]">خلاصه محدوده انتخابی</p>
                <h2 className="text-lg font-bold text-[#F1F5F9]">
                  {selectedService?.title}
                </h2>
              </div>

              <div className="space-y-4 text-sm">
                <div>
                  <p className="text-xs text-[#8892A4]">زمان تخمینی استاندارد</p>
                  <p className="mt-1 font-semibold text-[#E6EBF2] tabular-nums">
                    {selectedService?.typicalTimeline}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-[#8892A4]">بازه بودجه انتخاب‌شده</p>
                  <p className="mt-1 text-[#C4CCD8] tabular-nums">{budgetTier}</p>
                </div>

                <div>
                  <p className="text-xs text-[#8892A4]">افق زمانی مطلوب</p>
                  <p className="mt-1 text-[#C4CCD8] tabular-nums">{timeline}</p>
                </div>

                {selectedService && (
                  <div className="border-t silver-hairline pt-4">
                    <p className="text-xs font-semibold text-[#F1F5F9] mb-2">
                      اقلام استاندارد این حوزه:
                    </p>
                    <ul className="space-y-2">
                      {selectedService.deliverables.map((item) => (
                        <li key={item} className="text-xs text-[#9CA6B8] leading-6">
                          • {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
}

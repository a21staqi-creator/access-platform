import { useState, type FormEvent } from 'react';
import { CheckCircle2, Mail, Phone, MapPin } from 'lucide-react';
import { BRAND_IDENTITY } from '../data/catalog';
import { platformService } from '../services/platformService';
import { SectionHeader } from '../components/ui/SectionHeader';
import { ActionButton } from '../components/ui/Button';

interface ContactErrors {
  fullName?: string;
  email?: string;
  subject?: string;
  message?: string;
}

export function ContactPage() {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<ContactErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submittedNote, setSubmittedNote] = useState<{
    modeLabel: string;
    timestamp: string;
  } | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  function validate(): boolean {
    const next: ContactErrors = {};
    if (fullName.trim().length < 2) {
      next.fullName = 'لطفاً نام و نام خانوادگی معتبر وارد کنید.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      next.email = 'نشانی ایمیل واردشده معتبر نیست.';
    }
    if (subject.trim().length < 3) {
      next.subject = 'موضوع پیام حداقل باید ۳ کاراکتر باشد.';
    }
    if (message.trim().length < 10) {
      next.message = 'متن پیام حداقل باید ۱۰ کاراکتر باشد.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setSubmitError(null);
    if (!validate()) return;

    setSubmitting(true);
    const result = await platformService.submitContactMessage({
      fullName: fullName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      subject: subject.trim(),
      message: message.trim(),
    });
    setSubmitting(false);

    if (!result.ok) {
      setSubmitError(result.error ?? 'ارسال پیام با خطا مواجه شد.');
      return;
    }

    setSubmittedNote({
      modeLabel:
        result.mode === 'cloudflare-worker'
          ? 'ثبت‌شده در پایگاه‌داده D1 از طریق Cloudflare Workers'
          : 'ثبت آزمایشی در حالت پیش‌نمایش رابط کاربری (آماده اتصال به Workers)',
      timestamp: new Date().toLocaleTimeString('fa-IR', {
        hour: '2-digit',
        minute: '2-digit',
      }),
    });
    setFullName('');
    setEmail('');
    setPhone('');
    setSubject('');
    setMessage('');
  }

  return (
    <div className="py-16 lg:py-22">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12">
        <SectionHeader
          index="۰۱"
          kicker="تماس با ACCESS"
          title="گفتگوی مستقیم با تیم مهندسی و مشاوره فنی"
          description="برای پرسش‌های عمومی، همکاری‌های سازمانی یا هماهنگی جلسه فنی، پیام خود را ثبت کنید."
        />

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Contact Info — Metallic Glass */}
          <div className="lg:col-span-5 space-y-6">
            <div className="rounded-3xl glass-metallic p-7 sm:p-8 space-y-6">
              <div className="space-y-2">
                <p className="font-display-latin text-xs tracking-[0.18em] text-[#C6F432]">
                  DIRECT CHANNELS
                </p>
                <h2 className="text-lg font-bold text-[#F1F5F9]">کانال‌های رسمی ارتباط</h2>
                <p className="text-sm text-[#9CA6B8] leading-7">
                  پاسخ‌گویی به پیام‌های فنی در روزهای کاری طی کمتر از ۲۴ ساعت انجام می‌شود.
                </p>
              </div>

              <div className="space-y-5 border-t silver-hairline pt-6">
                <div className="flex items-start gap-3.5">
                  <Mail className="h-5 w-5 shrink-0 text-[#C6F432] mt-0.5" aria-hidden="true" />
                  <div>
                    <p className="text-xs text-[#8892A4]">پست الکترونیک</p>
                    <p className="mt-1 font-mono text-sm text-[#F1F5F9]" dir="ltr">
                      {BRAND_IDENTITY.email}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <Phone className="h-5 w-5 shrink-0 text-[#C6F432] mt-0.5" aria-hidden="true" />
                  <div>
                    <p className="text-xs text-[#8892A4]">تلفن تماس استودیو</p>
                    <p className="mt-1 font-mono text-sm text-[#F1F5F9] tabular-nums" dir="ltr">
                      {BRAND_IDENTITY.phone}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <MapPin className="h-5 w-5 shrink-0 text-[#C6F432] mt-0.5" aria-hidden="true" />
                  <div>
                    <p className="text-xs text-[#8892A4]">نشانی دفتر فنی</p>
                    <p className="mt-1 text-sm text-[#C4CCD8] leading-7">
                      {BRAND_IDENTITY.location}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Contact Form — Frosted Glass */}
          <div className="lg:col-span-7">
            <div className="rounded-3xl glass-frosted p-7 sm:p-10">
              {submittedNote ? (
                <div className="space-y-5 py-6">
                  <div className="flex items-center gap-3 text-[#C6F432]">
                    <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
                    <h2 className="text-xl font-bold text-[#F1F5F9]">
                      پیام شما با موفقیت ثبت شد
                    </h2>
                  </div>
                  <p className="text-sm leading-7 text-[#9CA6B8]">
                    {submittedNote.modeLabel} · ساعت ثبت:{' '}
                    <span className="tabular-nums text-[#E6EBF2]">
                      {submittedNote.timestamp}
                    </span>
                  </p>
                  <ActionButton
                    variant="silver"
                    size="md"
                    onClick={() => setSubmittedNote(null)}
                  >
                    ارسال پیام جدید
                  </ActionButton>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-5">
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="contact-fullname"
                        className="block text-xs font-medium text-[#C4CCD8] mb-2"
                      >
                        نام و نام خانوادگی *
                      </label>
                      <input
                        id="contact-fullname"
                        type="text"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="مثلاً: آرمان حسینی"
                        className="h-11 w-full rounded-xl border silver-hairline bg-[#05070B]/80 px-4 text-sm text-[#F1F5F9] placeholder:text-[#8892A4]/70 focus:border-[#C6F432] focus:outline-none"
                      />
                      {errors.fullName && (
                        <p className="mt-1.5 text-xs text-rose-400">{errors.fullName}</p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="contact-email"
                        className="block text-xs font-medium text-[#C4CCD8] mb-2"
                      >
                        ایمیل *
                      </label>
                      <input
                        id="contact-email"
                        type="email"
                        dir="ltr"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="name@company.ir"
                        className="h-11 w-full rounded-xl border silver-hairline bg-[#05070B]/80 px-4 text-sm text-[#F1F5F9] placeholder:text-[#8892A4]/70 focus:border-[#C6F432] focus:outline-none text-left"
                      />
                      {errors.email && (
                        <p className="mt-1.5 text-xs text-rose-400">{errors.email}</p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="contact-phone"
                        className="block text-xs font-medium text-[#C4CCD8] mb-2"
                      >
                        شماره تماس (اختیاری)
                      </label>
                      <input
                        id="contact-phone"
                        type="tel"
                        dir="ltr"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="09120000000"
                        className="h-11 w-full rounded-xl border silver-hairline bg-[#05070B]/80 px-4 text-sm text-[#F1F5F9] placeholder:text-[#8892A4]/70 focus:border-[#C6F432] focus:outline-none text-left tabular-nums"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="contact-subject"
                        className="block text-xs font-medium text-[#C4CCD8] mb-2"
                      >
                        موضوع *
                      </label>
                      <input
                        id="contact-subject"
                        type="text"
                        value={subject}
                        onChange={(e) => setSubject(e.target.value)}
                        placeholder="مشاوره معماری یا همکاری فنی"
                        className="h-11 w-full rounded-xl border silver-hairline bg-[#05070B]/80 px-4 text-sm text-[#F1F5F9] placeholder:text-[#8892A4]/70 focus:border-[#C6F432] focus:outline-none"
                      />
                      {errors.subject && (
                        <p className="mt-1.5 text-xs text-rose-400">{errors.subject}</p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="contact-message"
                      className="block text-xs font-medium text-[#C4CCD8] mb-2"
                    >
                      متن پیام *
                    </label>
                    <textarea
                      id="contact-message"
                      rows={5}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="شرح مختصری از نیاز یا پرسش خود بنویسید..."
                      className="w-full rounded-xl border silver-hairline bg-[#05070B]/80 p-4 text-sm text-[#F1F5F9] placeholder:text-[#8892A4]/70 focus:border-[#C6F432] focus:outline-none leading-7"
                    />
                    {errors.message && (
                      <p className="mt-1.5 text-xs text-rose-400">{errors.message}</p>
                    )}
                  </div>

                  {submitError && (
                    <p className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-xs text-rose-300">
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
                      {submitting ? 'در حال ارسال...' : 'ارسال پیام'}
                    </ActionButton>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

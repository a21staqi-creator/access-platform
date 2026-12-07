import { Activity, Boxes, CircleHelp, Cpu, LockKeyhole, Network, Server, ShieldCheck } from 'lucide-react';
import { AdminShell } from './AdminShell';
import { engineCatalog, type EngineLifecycle } from '../../infrastructure/engineCatalog';

const lifecycleMeta: Record<EngineLifecycle, { label: string; tone: string; description: string }> = {
  planned: { label: 'در برنامه توسعه', tone: 'border-slate-500/30 bg-slate-500/10 text-slate-300', description: 'هنوز آداپتور اجرایی و آزمون‌شده ندارد.' },
  'adapter-development': { label: 'در حال آماده‌سازی آداپتور', tone: 'border-amber-400/30 bg-amber-400/10 text-amber-300', description: 'اتصال فنی در دست بررسی است؛ برای ساخت سرویس قابل استفاده نیست.' },
  supported: { label: 'آداپتور پیاده‌سازی‌شده', tone: 'border-emerald-400/30 bg-emerald-400/10 text-emerald-300', description: 'پیاده‌سازی شده؛ تأیید هر نود همچنان به آزمون مستقل نیاز دارد.' },
};

const categories = [
  { title: 'موتورهای چندپروتکلی', ids: ['xray', 'sing-box'] },
  { title: 'VPNهای مستقل و تونل‌ها', ids: ['openvpn', 'wireguard', 'ipsec', 'openconnect'] },
  { title: 'پروتکل‌ها و پیاده‌سازی‌های تکمیلی', ids: ['shadowsocks', 'hysteria2', 'tuic'] },
];

export function AdminInfrastructurePage() {
  const planned = engineCatalog.filter((engine) => engine.lifecycle === 'planned').length;
  const developing = engineCatalog.filter((engine) => engine.lifecycle === 'adapter-development').length;
  const verified = engineCatalog.filter((engine) => engine.lifecycle === 'supported').length;

  return (
    <AdminShell breadcrumbCurrent="زیرساخت و هسته‌ها">
      <div className="space-y-7">
        <section className="rounded-2xl glass-panel p-6 sm:p-8 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-2">
              <p className="font-mono text-[10px] tracking-[0.2em] text-[#C6F432]">ACCESS / INFRASTRUCTURE</p>
              <h1 className="text-xl sm:text-2xl font-bold text-[#F1F5F9]">مرکز زیرساخت و مدیریت هسته‌ها</h1>
              <p className="max-w-3xl text-sm leading-7 text-[#9CA6B8]">
                فهرست یکپارچه فناوری‌های هدف ACCESS. وضعیت این صفحه، وضعیت واقعی پیاده‌سازی آداپتور در خود پروژه را نشان می‌دهد؛
                نه اینکه نرم‌افزار روی VPS نصب یا آماده سرویس‌دهی باشد.
              </p>
            </div>
            <div className="rounded-xl border border-amber-400/25 bg-amber-400/5 px-3 py-2 text-xs text-amber-200">
              اتصال زنده نود هنوز پیکربندی نشده
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="rounded-xl border silver-hairline bg-[#05070B]/60 p-4">
              <p className="text-xs text-[#8892A4]">در برنامه توسعه</p>
              <p className="mt-2 text-2xl font-semibold tabular-nums text-[#F1F5F9]">{planned}</p>
            </div>
            <div className="rounded-xl border silver-hairline bg-[#05070B]/60 p-4">
              <p className="text-xs text-[#8892A4]">آداپتور در حال آماده‌سازی</p>
              <p className="mt-2 text-2xl font-semibold tabular-nums text-amber-300">{developing}</p>
            </div>
            <div className="rounded-xl border silver-hairline bg-[#05070B]/60 p-4">
              <p className="text-xs text-[#8892A4]">آداپتور پیاده‌سازی‌شده</p>
              <p className="mt-2 text-2xl font-semibold tabular-nums text-emerald-300">{verified}</p>
            </div>
          </div>
        </section>

        <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
          {[
            { icon: Server, title: 'مدیریت نودها', text: 'ثبت سرورها، سیستم‌عامل و منطقه جغرافیایی', state: 'در انتظار اتصال امن Agent' },
            { icon: Activity, title: 'سلامت سرویس', text: 'وضعیت سرویس و آخرین بررسی سلامت', state: 'هنوز داده زنده‌ای دریافت نشده' },
            { icon: ShieldCheck, title: 'امنیت و دسترسی', text: 'سطوح دسترسی، رخدادها و مدیریت اسرار', state: 'نیازمند تکمیل بک‌اند' },
            { icon: Network, title: 'ظرفیت و مصرف', text: 'منابع نود و آمار مصرف قابل اتکا', state: 'نیازمند اتصال مانیتورینگ' },
          ].map((item) => (
            <article key={item.title} className="rounded-2xl glass-panel p-4 space-y-3">
              <item.icon className="h-5 w-5 text-[#C6F432]" aria-hidden="true" />
              <div>
                <h2 className="text-sm font-semibold text-[#F1F5F9]">{item.title}</h2>
                <p className="mt-1 text-xs leading-6 text-[#8892A4]">{item.text}</p>
              </div>
              <p className="text-[11px] text-amber-200">{item.state}</p>
            </article>
          ))}
        </section>

        {categories.map((category) => (
          <section key={category.title} className="space-y-3">
            <h2 className="text-base font-bold text-[#F1F5F9]">{category.title}</h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
              {category.ids.map((id) => {
                const engine = engineCatalog.find((item) => item.id === id);
                if (!engine) return null;
                const meta = lifecycleMeta[engine.lifecycle];
                return (
                  <article key={engine.id} className="rounded-2xl glass-panel p-5 space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl border silver-hairline bg-[#C6F432]/[0.06]">
                          <Boxes className="h-5 w-5 text-[#C6F432]" aria-hidden="true" />
                        </div>
                        <div>
                          <h3 className="font-semibold text-[#F1F5F9]">{engine.name}</h3>
                          <p className="text-[11px] text-[#8892A4]">{engine.kind}</p>
                        </div>
                      </div>
                      <span className={`rounded-full border px-2.5 py-1 text-[10px] ${meta.tone}`}>{meta.label}</span>
                    </div>
                    <p className="text-xs leading-6 text-[#9CA6B8]">{engine.description}</p>
                    <div className="flex items-center gap-2 border-t silver-hairline pt-3 text-[11px] text-[#8892A4]">
                      <CircleHelp className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{meta.description}</span>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        ))}

        <section className="rounded-2xl border border-[#C6F432]/15 bg-[#C6F432]/[0.035] p-5 sm:p-6 space-y-2">
          <div className="flex items-center gap-2 text-[#C6F432]">
            <LockKeyhole className="h-4 w-4" aria-hidden="true" />
            <h2 className="text-sm font-semibold">قاعده ایمنی ACCESS</h2>
          </div>
          <p className="text-xs leading-7 text-[#AEB7C5]">
            هیچ هسته‌ای صرفاً با اضافه‌شدن به فهرست فعال نمی‌شود. فعال‌سازی نیازمند شناسایی نسخه واقعی روی نود،
            اتصال آداپتور اختصاصی، آزمون چرخه عمر سرویس، سازگاری کلاینت، حسابداری مصرف، مدیریت امن کلیدها و
            آزمون بازیابی است. عملیات تغییردهنده روی سرور نیز باید با مجوز مدیر، ثبت رویداد و امکان بازگشت انجام شود.
          </p>
        </section>
      </div>
    </AdminShell>
  );
}

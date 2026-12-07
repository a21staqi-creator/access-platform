import { Activity, Boxes, CircleHelp, Cpu, ExternalLink, LockKeyhole, Network, Server, ShieldCheck, Waves } from 'lucide-react';
import { AdminShell } from './AdminShell';
import { InfrastructureLivePanel } from './InfrastructureLivePanel';
import { engineCatalog, type EngineLifecycle } from '../../infrastructure/engineCatalog';

const lifecycleMeta: Record<EngineLifecycle, { label: string; tone: string; description: string }> = {
  planned: { label: 'در برنامه توسعه', tone: 'border-slate-500/30 bg-slate-500/10 text-slate-300', description: 'آداپتور اجرایی و آزمون‌شده هنوز آماده نیست.' },
  'adapter-development': { label: 'در حال آماده‌سازی', tone: 'border-amber-400/30 bg-amber-400/10 text-amber-300', description: 'اتصال فنی در دست بررسی است؛ هنوز برای ساخت سرویس قابل استفاده نیست.' },
  supported: { label: 'پیاده‌سازی‌شده', tone: 'border-emerald-400/30 bg-emerald-400/10 text-emerald-300', description: 'آداپتور آماده است؛ سلامت هر نود باید جداگانه تأیید شود.' },
};

const categories = [
  { title: 'موتورهای چندپروتکلی', subtitle: 'Multi-protocol engines', ids: ['xray', 'sing-box'], icon: Cpu },
  { title: 'VPNهای مستقل و تونل‌ها', subtitle: 'Standalone VPN systems', ids: ['openvpn', 'wireguard', 'ipsec', 'openconnect'], icon: ShieldCheck },
  { title: 'پروتکل‌ها و پیاده‌سازی‌های تکمیلی', subtitle: 'Additional transports', ids: ['shadowsocks', 'hysteria2', 'tuic'], icon: Waves },
];

function getExternalPanelUrl(value: string | undefined): string | null {
  if (!value) return null;
  try {
    const url = new URL(value.trim());
    if (url.protocol !== 'https:' || url.username || url.password) return null;
    return url.toString();
  } catch {
    return null;
  }
}

function InfrastructureVisual() {
  return (
    <div aria-label="نمای شماتیک معماری زیرساخت" role="img" className="relative mx-auto flex aspect-square w-full max-w-[260px] items-center justify-center">
      <div className="absolute inset-2 rounded-full border border-dashed border-white/10 [animation:spin_48s_linear_infinite]" />
      <div className="absolute inset-7 rounded-full border border-[#C6F432]/20 shadow-[0_0_70px_-35px_rgba(198,244,50,.6)]" />
      <div className="absolute inset-[3.6rem] rounded-full border border-white/10" />
      <div className="absolute inset-[5.1rem] rounded-full bg-[#C6F432]/[0.045] blur-xl" />
      <div className="relative z-10 flex h-24 w-24 rotate-45 items-center justify-center rounded-[1.7rem] border border-[#C6F432]/40 bg-[#0B111B]/95 shadow-[0_0_55px_-20px_rgba(198,244,50,.6)]">
        <div className="-rotate-45 text-center">
          <span className="font-display-latin text-3xl font-black tracking-[-.12em] text-white">A<span className="text-[#C6F432]">.</span></span>
          <span className="mt-1 block font-mono text-[7px] tracking-[.2em] text-[#91A06C]">ACCESS CORE</span>
        </div>
      </div>
      {[
        { label: 'NODE', pos: 'left-0 top-[22%]' },
        { label: 'ENGINE', pos: 'right-0 top-[22%]' },
        { label: 'CLIENT', pos: 'bottom-[7%] left-1/2 -translate-x-1/2' },
      ].map((node) => (
        <div key={node.label} className={`absolute ${node.pos} rounded-lg border border-white/10 bg-[#0A101A]/95 px-3 py-2 font-mono text-[8px] tracking-[.16em] text-[#B8C2D1] shadow-xl`}>
          <span className="mr-1.5 inline-block h-1.5 w-1.5 rounded-full bg-[#C6F432] shadow-[0_0_9px_#C6F432]" />
          {node.label}
        </div>
      ))}
      <div className="absolute inset-x-[18%] top-1/2 h-px bg-gradient-to-r from-transparent via-[#C6F432]/40 to-transparent" />
      <div className="absolute left-1/2 top-[18%] h-[64%] w-px bg-gradient-to-b from-transparent via-white/15 to-transparent" />
    </div>
  );
}

export function AdminInfrastructurePage() {
  const planned = engineCatalog.filter((engine) => engine.lifecycle === 'planned').length;
  const developing = engineCatalog.filter((engine) => engine.lifecycle === 'adapter-development').length;
  const verified = engineCatalog.filter((engine) => engine.lifecycle === 'supported').length;
  const pasarguardPanelUrl = getExternalPanelUrl(import.meta.env.VITE_PASARGUARD_PANEL_URL);

  return (
    <AdminShell breadcrumbCurrent="زیرساخت و هسته‌ها">
      <div className="space-y-7">
        <section className="relative isolate overflow-hidden rounded-[1.7rem] border border-white/10 bg-[#080D16] p-5 shadow-[0_28px_90px_-42px_rgba(0,0,0,.9)] sm:p-8">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 access-grid-bg opacity-25" />
          <div aria-hidden="true" className="pointer-events-none absolute -right-20 -top-28 h-80 w-80 rounded-full bg-[#C6F432]/[0.07] blur-[100px]" />
          <div className="relative grid items-center gap-6 lg:grid-cols-[1.2fr_.8fr]">
            <div className="space-y-5">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#C6F432]/20 bg-[#C6F432]/[0.06] px-3 py-1.5 font-mono text-[9px] tracking-[.2em] text-[#C6F432]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#C6F432] shadow-[0_0_12px_#C6F432]" />
                ACCESS / INFRASTRUCTURE CONTROL
              </div>
              <div>
                <h1 className="text-2xl font-black leading-[1.5] text-white sm:text-3xl">مرکز فرمان زیرساخت</h1>
                <p className="mt-3 max-w-2xl text-sm leading-8 text-[#A2ADBD]">
                  مدیریت یکپارچه نودها، موتورهای ارتباطی و سلامت سرویس‌ها؛ با یک رابط ساده برای اپراتور و جزئیات کامل برای مدیر فنی.
                </p>
              </div>
              <div className="inline-flex items-start gap-2.5 rounded-xl border border-amber-300/20 bg-amber-300/[0.055] px-3.5 py-3 text-xs leading-6 text-amber-100/90">
                <Activity className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
                <span>اطلاعات زنده پس از ثبت نود و دریافت گزارش Agent نمایش داده می‌شود؛ وضعیت ساختگی نداریم.</span>
              </div>
            </div>
            <InfrastructureVisual />
          </div>
          <div className="relative mt-5 grid grid-cols-3 gap-2.5 border-t border-white/[0.08] pt-5 sm:gap-3">
            {[
              { label: 'در برنامه توسعه', value: planned, tone: 'text-[#D7DFEA]' },
              { label: 'در حال آماده‌سازی', value: developing, tone: 'text-amber-300' },
              { label: 'آداپتور پیاده‌شده', value: verified, tone: 'text-emerald-300' },
            ].map((item) => (
              <div key={item.label} className="rounded-xl border border-white/[0.08] bg-black/20 p-3 sm:p-4">
                <p className="text-[10px] leading-5 text-[#8793A5] sm:text-xs">{item.label}</p>
                <p className={`mt-1 text-2xl font-semibold tabular-nums ${item.tone}`}>{item.value.toString().padStart(2, '0')}</p>
              </div>
            ))}
          </div>
        </section>

        <InfrastructureLivePanel />

        <section className="flex flex-col gap-4 rounded-2xl border border-white/[0.09] bg-[#0A101A]/90 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div className="flex items-start gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-amber-300/20 bg-amber-300/[0.06] text-amber-200">
              <ExternalLink className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-white">پنل خارجی متصل به زیرساخت</h2>
              <p className="mt-1 max-w-2xl text-xs leading-6 text-[#98A4B5]">
                میان‌بُر امن برای بازکردن پنل موجود در تب جداگانه. مدیریت سرویس‌ها همچنان در پنل اصلی انجام می‌شود؛
                این پیوند به‌معنای اتصال API یا همگام‌سازی اطلاعات نیست.
              </p>
              <p className="mt-2 text-[10px] text-amber-200/90">
                {pasarguardPanelUrl ? 'نشانی HTTPS تنظیم شده است.' : 'نشانی پنل هنوز در تنظیمات انتشار وارد نشده است.'}
              </p>
            </div>
          </div>
          {pasarguardPanelUrl ? (
            <a
              href={pasarguardPanelUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-10 shrink-0 items-center justify-center gap-2 rounded-xl border border-[#C6F432]/25 bg-[#C6F432]/[0.07] px-4 py-2 text-xs font-semibold text-[#DDF69A] transition hover:bg-[#C6F432]/[0.13]"
            >
              بازکردن پنل خارجی <ExternalLink className="h-3.5 w-3.5" />
            </a>
          ) : (
            <span className="shrink-0 rounded-xl border border-white/10 px-4 py-2 text-[10px] text-[#7F8CA0]">
              نیازمند تنظیم VITE_PASARGUARD_PANEL_URL
            </span>
          )}
        </section>

        <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {[
            { icon: Server, title: 'مدیریت نودها', text: 'مشخصات سرور، منطقه و نسخه سیستم‌عامل', state: 'در انتظار Agent امن' },
            { icon: Activity, title: 'سلامت سرویس', text: 'وضعیت واقعی پردازش‌ها و آخرین بررسی', state: 'بدون داده زنده' },
            { icon: ShieldCheck, title: 'امنیت و دسترسی', text: 'مجوزها، اسرار و رویدادهای مدیریتی', state: 'نیازمند بک‌اند' },
            { icon: Network, title: 'ظرفیت و مصرف', text: 'منابع نود و آمار مصرف قابل اتکا', state: 'نیازمند مانیتورینگ' },
          ].map((item) => (
            <article key={item.title} className="group rounded-2xl border border-white/[0.09] bg-gradient-to-br from-[#111A29]/85 to-[#080C14]/90 p-4 transition-all duration-300 hover:-translate-y-1 hover:border-[#C6F432]/25 hover:shadow-[0_18px_45px_-30px_rgba(198,244,50,.25)]">
              <div className="flex items-start justify-between">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#C6F432]/15 bg-[#C6F432]/[0.055] text-[#C6F432]"><item.icon className="h-5 w-5" /></span>
                <span className="mt-1 h-1.5 w-1.5 rounded-full bg-amber-300/80" />
              </div>
              <h2 className="mt-4 text-sm font-bold text-[#F1F5F9]">{item.title}</h2>
              <p className="mt-1 min-h-10 text-[11px] leading-6 text-[#8995A7]">{item.text}</p>
              <p className="mt-3 border-t border-white/[0.07] pt-3 text-[10px] text-amber-200/90">{item.state}</p>
            </article>
          ))}
        </section>

        {categories.map((category, index) => {
          const CategoryIcon = category.icon;
          return (
            <section key={category.title} className="space-y-3">
              <div className="flex items-end justify-between gap-3">
                <div>
                  <h2 className="text-base font-bold text-[#F1F5F9]">{category.title}</h2>
                  <p className="mt-1 font-mono text-[8px] tracking-[.2em] text-[#69778B]">{category.subtitle}</p>
                </div>
                <span className="font-mono text-[10px] text-[#647187]">0{index + 1} / 03</span>
              </div>
              <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
                {category.ids.map((id) => {
                  const engine = engineCatalog.find((item) => item.id === id);
                  if (!engine) return null;
                  const meta = lifecycleMeta[engine.lifecycle];
                  return (
                    <article key={engine.id} className="group relative overflow-hidden rounded-2xl border border-white/[0.09] bg-[#0A101A]/85 p-5 transition-all duration-300 hover:border-[#C6F432]/25 hover:bg-[#0D1521]">
                      <div aria-hidden="true" className="pointer-events-none absolute -right-12 -top-16 h-36 w-36 rounded-full bg-[#C6F432]/[0.035] blur-3xl transition-colors group-hover:bg-[#C6F432]/[0.09]" />
                      <div className="relative flex items-start justify-between gap-3">
                        <div className="flex min-w-0 items-center gap-3">
                          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-gradient-to-br from-[#182333] to-[#0A0F18] text-[#C6F432] shadow-inner">
                            <CategoryIcon className="h-5 w-5" />
                          </div>
                          <div className="min-w-0">
                            <h3 className="truncate text-sm font-bold text-[#F1F5F9]">{engine.name}</h3>
                            <p className="mt-1 text-[10px] text-[#8793A5]">{engine.kind}</p>
                          </div>
                        </div>
                        <span className={`shrink-0 rounded-full border px-2.5 py-1 text-[9px] ${meta.tone}`}>{meta.label}</span>
                      </div>
                      <p className="relative mt-4 text-xs leading-7 text-[#9BA6B6]">{engine.description}</p>
                      <div className="relative mt-3 flex items-start gap-2 border-t border-white/[0.07] pt-3 text-[10px] leading-5 text-[#748196]">
                        <CircleHelp className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                        <span>{meta.description}</span>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          );
        })}

        <section className="relative overflow-hidden rounded-2xl border border-[#C6F432]/15 bg-[#C6F432]/[0.035] p-5 sm:p-6">
          <div aria-hidden="true" className="pointer-events-none absolute -left-12 -bottom-20 h-52 w-52 rounded-full bg-[#C6F432]/[0.055] blur-3xl" />
          <div className="relative flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#C6F432]/20 bg-[#C6F432]/[0.06] text-[#C6F432]"><LockKeyhole className="h-5 w-5" /></div>
            <div>
              <h2 className="text-sm font-bold text-[#DDF69A]">ایمنی قبل از فعال‌سازی</h2>
              <p className="mt-2 text-xs leading-7 text-[#AEB7C5]">
                هیچ فناوری صرفاً با اضافه‌شدن به فهرست فعال نمی‌شود. فعال‌سازی نیازمند شناسایی نسخه واقعی روی نود،
                آداپتور اختصاصی، آزمون چرخه عمر، سازگاری کلاینت، حسابداری مصرف، نگهداری امن کلیدها و آزمون بازیابی است.
                عملیات تغییردهنده نیز باید با مجوز مدیر، ثبت رویداد و امکان بازگشت انجام شود.
              </p>
            </div>
          </div>
        </section>
      </div>
    </AdminShell>
  );
}

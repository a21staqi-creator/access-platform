import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { ArrowUpLeft, CheckCircle2, Clock3, Copy, LoaderCircle, ShieldCheck, Upload, Wifi } from 'lucide-react';
import { callWorkersApi, WORKERS_ENDPOINTS } from '../services/apiClient';

type Plan = { id: string; gb: number; price: number };
type CreatedOrder = { orderId: string; customerToken: string; amount: number; planGb: number; cardNumber: string; cardHolder: string };
type OrderStatus = { orderId: string; planGb: number; amount: number; status: string; remainingSeconds: number | null };
const PLANS: Plan[] = [{id:'vpn10',gb:10,price:40000},{id:'vpn20',gb:20,price:75000},{id:'vpn30',gb:30,price:110000},{id:'vpn50',gb:50,price:180000},{id:'vpn100',gb:100,price:350000},{id:'vpn200',gb:200,price:680000},{id:'vpn300',gb:300,price:990000},{id:'vpn400',gb:400,price:1280000}];
const API = 'https://access-platform-api.a21s-taqi.workers.dev';
const money = (n: number) => new Intl.NumberFormat('fa-IR').format(n);
const statusText: Record<string,string> = { awaiting_receipt:'در انتظار بارگذاری رسید', awaiting_review:'رسید ارسال شد؛ در انتظار تأیید مدیر', rejected:'رسید رد شده؛ لطفاً رسید معتبر ارسال کنید', approved:'پرداخت تأیید شد؛ زمان تحویل در حال سپری شدن است', completed:'سفارش تکمیل شد' };

export function LimoovpnPage() {
  const [selected,setSelected] = useState('vpn50');
  const [fullName,setFullName] = useState('');
  const [username,setUsername] = useState('');
  const [phone,setPhone] = useState('');
  const [note,setNote] = useState('');
  const [created,setCreated] = useState<CreatedOrder|null>(null);
  const [receipt,setReceipt] = useState<File|null>(null);
  const [status,setStatus] = useState<OrderStatus|null>(null);
  const [submitting,setSubmitting] = useState(false);
  const [uploading,setUploading] = useState(false);
  const [error,setError] = useState('');
  const [message,setMessage] = useState('');
  const chosen = useMemo(()=>PLANS.find(p=>p.id===selected),[selected]);
  useEffect(()=>{
    if(!created) return;
    let alive = true;
    const refresh = async()=>{try{const r=await fetch(API+'/api/v1/vpn/orders/'+created.orderId+'?token='+encodeURIComponent(created.customerToken));const j=await r.json();if(alive&&r.ok&&j.data)setStatus(j.data as OrderStatus);}catch{}};
    void refresh();
    const timer=window.setInterval(()=>void refresh(),5000);
    return ()=>{alive=false;window.clearInterval(timer);};
  },[created]);
  async function createOrder(e:FormEvent<HTMLFormElement>){
    e.preventDefault(); if(!chosen||submitting)return; setSubmitting(true);setError('');setMessage('');
    const r=await callWorkersApi<CreatedOrder>(WORKERS_ENDPOINTS.vpnOrders,{method:'POST',body:{planId:chosen.id,fullName,telegramUsername:username,phone,note}});
    if(r.ok&&r.data){setCreated(r.data);setStatus({orderId:r.data.orderId,planGb:r.data.planGb,amount:r.data.amount,status:'awaiting_receipt',remainingSeconds:null});}
    else setError(r.error||'ایجاد سفارش انجام نشد.'); setSubmitting(false);
  }
  async function sendReceipt(e:FormEvent<HTMLFormElement>){
    e.preventDefault(); if(!created||!receipt||uploading)return;setUploading(true);setError('');setMessage('');
    const data=new FormData();data.set('token',created.customerToken);data.set('receipt',receipt);
    try{const r=await fetch(API+'/api/v1/vpn/orders/'+created.orderId+'/receipt',{method:'POST',body:data,credentials:'omit'});const j=await r.json();if(!r.ok)throw new Error(j.error||'ارسال رسید ناموفق بود.');setMessage(j.data?.message||'رسید ارسال شد.');setStatus(s=>s?{...s,status:'awaiting_review'}:s);setReceipt(null);}catch(e){setError(e instanceof Error?e.message:'ارسال رسید انجام نشد.');}finally{setUploading(false);}
  }
  function copyCard(){if(created)void navigator.clipboard.writeText(created.cardNumber.replace(/\s/g,''));}
  const remaining=status?.remainingSeconds??null;
  return <div dir="rtl" className="relative min-h-[80vh] overflow-hidden bg-[#05070B] text-[#E6EBF2]">
    <div className="pointer-events-none absolute inset-0 access-grid-bg opacity-30"/><div className="pointer-events-none absolute -top-32 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-[#C6F432]/[0.09] blur-[120px]"/>
    <section className="relative mx-auto max-w-6xl px-4 pb-20 pt-14 sm:px-6 lg:px-8 lg:pt-20">
      <header className="mx-auto max-w-3xl text-center"><div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl border border-[#C6F432]/30 bg-[#C6F432]/[0.08] text-[#C6F432]"><Wifi className="h-7 w-7"/></div><p className="font-mono text-[10px] tracking-[0.3em] text-[#C6F432]">LIMOO VPN / ACCESS NETWORK</p><h1 className="mt-4 text-3xl font-black tracking-tight text-white sm:text-5xl">اتصال شیرین‌تر، سریع‌تر</h1><p className="mx-auto mt-5 max-w-xl text-sm leading-8 text-[#9CA6B8]">بسته‌ات را انتخاب کن، کارت‌به‌کارت انجام بده و رسید را همین‌جا بفرست؛ تأیید پرداخت با پشتیبانی است.</p></header>
      {!created ? <div className="mt-12 grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
        <div className="rounded-[2rem] border border-white/10 bg-[#0A0F19]/85 p-5 shadow-2xl sm:p-8"><div className="mb-6 flex items-center justify-between"><div><p className="text-xs text-[#8D98AA]">مرحله ۰۱</p><h2 className="mt-1 text-lg font-bold text-white">انتخاب بسته</h2></div><span className="rounded-full border border-[#C6F432]/20 px-3 py-1 text-[10px] text-[#C6F432]">قیمت قطعی</span></div><div className="grid grid-cols-2 gap-3 sm:grid-cols-4">{PLANS.map(p=><button key={p.id} type="button" onClick={()=>setSelected(p.id)} className={'relative rounded-2xl border p-4 text-right transition-all '+(selected===p.id?'border-[#C6F432]/70 bg-[#C6F432]/[0.09]':'border-white/10 bg-white/[0.025] hover:border-white/25')}><span className="block text-2xl font-black tabular-nums text-white">{money(p.gb)}<small className="mr-1 text-xs text-[#9CA6B8]">GB</small></span><span className="mt-3 block text-xs font-semibold text-[#C6F432]">{money(p.price)} تومان</span></button>)}</div><div className="mt-7 grid gap-3 border-t border-white/10 pt-6 sm:grid-cols-3">{[{icon:ShieldCheck,title:'پرداخت کنترل‌شده',desc:'تأیید رسید توسط مدیر'},{icon:Clock3,title:'تایمر تحویل',desc:'شروع پس از تأیید پرداخت'},{icon:CheckCircle2,title:'پیگیری سفارش',desc:'وضعیت لحظه‌ای سفارش'}].map(x=><div key={x.title} className="flex gap-3"><x.icon className="mt-0.5 h-4 w-4 shrink-0 text-[#C6F432]"/><div><p className="text-xs font-semibold text-white">{x.title}</p><p className="mt-1 text-[10px] leading-5 text-[#8490A3]">{x.desc}</p></div></div>)}</div></div>
        <form onSubmit={createOrder} className="rounded-[2rem] border border-white/10 bg-[#0A0F19]/90 p-5 sm:p-8"><p className="text-xs text-[#8D98AA]">مرحله ۰۲</p><h2 className="mt-1 text-lg font-bold text-white">اطلاعات سفارش</h2><div className="mt-6 space-y-4">
          <label className="block text-xs text-[#AEB8C8]">نام و نام خانوادگی<input required minLength={2} maxLength={80} value={fullName} onChange={e=>setFullName(e.target.value)} className="mt-2 min-h-12 w-full rounded-xl border border-white/10 bg-[#05070B] px-4 text-sm text-white outline-none focus:border-[#C6F432]/60" placeholder="نام شما"/></label>
          <label className="block text-xs text-[#AEB8C8]">آیدی تلگرام<input required pattern="[A-Za-z0-9_]{5,32}" maxLength={40} value={username} onChange={e=>setUsername(e.target.value.replace(/^@/,''))} className="mt-2 min-h-12 w-full rounded-xl border border-white/10 bg-[#05070B] px-4 text-sm text-white outline-none focus:border-[#C6F432]/60" placeholder="username" dir="ltr"/></label>
          <label className="block text-xs text-[#AEB8C8]">شماره تماس <span className="text-[#687386]">(اختیاری)</span><input maxLength={32} value={phone} onChange={e=>setPhone(e.target.value)} className="mt-2 min-h-12 w-full rounded-xl border border-white/10 bg-[#05070B] px-4 text-sm text-white outline-none" placeholder="09…" dir="ltr"/></label>
          <label className="block text-xs text-[#AEB8C8]">توضیحات <span className="text-[#687386]">(اختیاری)</span><textarea rows={2} maxLength={240} value={note} onChange={e=>setNote(e.target.value)} className="mt-2 w-full rounded-xl border border-white/10 bg-[#05070B] px-4 py-3 text-sm text-white outline-none"/></label></div>
          {chosen&&<div className="mt-6 rounded-2xl border border-[#C6F432]/20 bg-[#C6F432]/[0.06] p-4"><div className="flex justify-between text-xs text-[#AEB8C8]"><span>بسته انتخابی</span><span>{money(chosen.gb)} گیگابایت</span></div><div className="mt-3 flex items-end justify-between"><span className="text-xs text-[#AEB8C8]">مبلغ قابل پرداخت</span><strong className="text-xl text-[#C6F432]">{money(chosen.price)} <small className="text-xs">تومان</small></strong></div></div>}
          {error&&<p role="alert" className="mt-4 rounded-xl border border-red-400/20 bg-red-400/5 p-3 text-xs text-red-300">{error}</p>}<button disabled={!chosen||submitting} className="mt-5 flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#C6F432] px-5 text-sm font-bold text-[#05070B] disabled:opacity-50">{submitting?<LoaderCircle className="h-4 w-4 animate-spin"/>:<>ادامه و دریافت اطلاعات پرداخت <ArrowUpLeft className="h-4 w-4"/></>}</button><p className="mt-4 text-center text-[10px] leading-6 text-[#758195]">پس از ساخت سفارش، شماره کارت و مبلغ دقیق نمایش داده می‌شود.</p></form>
      </div> : <div className="mx-auto mt-12 max-w-2xl space-y-5">
        <div className="rounded-[2rem] border border-[#C6F432]/25 bg-[#0A0F19]/90 p-6 sm:p-8"><div className="flex items-center justify-between"><div><p className="text-xs text-[#8D98AA]">کد پیگیری سفارش</p><p className="mt-2 font-mono text-2xl font-black text-[#C6F432]">#{created.orderId}</p></div><CheckCircle2 className="h-8 w-8 text-[#C6F432]"/></div><div className="mt-6 rounded-2xl border border-white/10 bg-[#05070B] p-5"><p className="text-xs text-[#9CA6B8]">مبلغ دقیق قابل پرداخت</p><p className="mt-2 text-3xl font-black text-white">{money(created.amount)} <small className="text-sm text-[#C6F432]">تومان</small></p><div className="mt-5 border-t border-white/10 pt-4"><p className="text-xs text-[#9CA6B8]">شماره کارت</p><div className="mt-2 flex items-center justify-between gap-3"><b dir="ltr" className="text-lg tracking-wider text-white">{created.cardNumber.replace(/(\d{4})(?=\d)/g,'$1 ')}</b><button type="button" onClick={copyCard} className="rounded-lg bg-white/10 p-2 text-[#C6F432]" aria-label="کپی شماره کارت"><Copy className="h-4 w-4"/></button></div><p className="mt-2 text-xs text-[#AEB8C8]">به نام: {created.cardHolder}</p></div></div><p className="mt-4 text-xs leading-6 text-[#AEB8C8]">پس از انتقال دقیق مبلغ بالا، تصویر رسید را در بخش زیر بارگذاری کن. سفارش پس از بررسی مدیر تأیید می‌شود.</p></div>
        {status?.status==='awaiting_receipt'||status?.status==='rejected' ? <form onSubmit={sendReceipt} className="rounded-[2rem] border border-white/10 bg-[#0A0F19]/90 p-6"><h2 className="font-bold text-white">ارسال رسید پرداخت</h2><label className="mt-4 flex cursor-pointer flex-col items-center gap-3 rounded-2xl border border-dashed border-[#C6F432]/40 bg-[#C6F432]/[0.04] p-7 text-center"><Upload className="h-7 w-7 text-[#C6F432]"/><span className="text-sm text-white">انتخاب تصویر رسید</span><span className="text-[10px] text-[#8D98AA]">JPG، PNG یا WEBP ـ حداکثر ۵ مگابایت</span><input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={e=>setReceipt(e.target.files?.[0]||null)}/>{receipt&&<b className="text-xs text-[#C6F432]">{receipt.name}</b>}</label><button disabled={!receipt||uploading} className="mt-4 flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#C6F432] font-bold text-[#05070B] disabled:opacity-50">{uploading?<LoaderCircle className="h-4 w-4 animate-spin"/>:'ارسال رسید برای بررسی'}</button></form> : <div className="rounded-[2rem] border border-white/10 bg-[#0A0F19]/90 p-6"><p className="font-bold text-white">وضعیت سفارش</p><p className="mt-3 text-sm text-[#C6F432]">{statusText[status?.status||'']||'در حال دریافت وضعیت…'}</p>{status?.status==='approved'&&<div className="mt-4 rounded-xl bg-[#C6F432]/10 p-4"><p className="text-xs text-[#AEB8C8]">زمان باقی‌مانده تحویل</p><p className="mt-2 text-3xl font-black tabular-nums text-[#C6F432]">{remaining===null?'۱۰:۰۰':String(Math.floor(remaining/60)).padStart(2,'0')+':'+String(remaining%60).padStart(2,'0')}</p><p className="mt-2 text-[10px] text-[#8D98AA]">تایمر از زمان تأیید پرداخت توسط مدیر محاسبه می‌شود.</p></div>}</div>}
        {message&&<p className="rounded-xl border border-[#C6F432]/20 bg-[#C6F432]/[0.06] p-4 text-sm text-[#C6F432]">{message}</p>}{error&&<p role="alert" className="rounded-xl border border-red-400/20 bg-red-400/5 p-4 text-sm text-red-300">{error}</p>}
        <p className="text-center text-[10px] text-[#687386]">این صفحه را تا پایان بررسی سفارش نگه دار؛ کد پیگیری و دسترسی خصوصی سفارش در همین نشست ذخیره است.</p>
      </div>}
    </section>
  </div>;
}
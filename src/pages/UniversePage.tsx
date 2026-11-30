import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { AccessWorldSection } from '../components/home/AccessWorldSection';

export function UniversePage() {
  return (
    <div className="min-h-screen bg-[#05070B]">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-5 sm:px-8 lg:px-10">
        <div><p className="font-mono text-[9px] tracking-[.25em] text-[#C6F432]">ACCESS / IMMERSIVE LAB</p><h1 className="mt-1 text-lg font-bold text-white sm:text-xl">دنیای تعاملی ACCESS</h1></div>
        <Link to="/" className="inline-flex items-center gap-2 text-xs text-[#AAB5C4] transition-colors hover:text-[#C6F432]">بازگشت به سایت <ArrowUpRight className="h-4 w-4" /></Link>
      </div>
      <AccessWorldSection />
      <div className="mx-auto max-w-7xl px-5 py-10 text-center sm:px-8"><p className="font-mono text-[9px] tracking-[.2em] text-[#778397]">CONNECT • BUILD • BEYOND</p><p className="mt-3 text-xs leading-7 text-[#AAB5C4]">برای مشاهده خدمات واقعی و ثبت درخواست، از بخش‌های اصلی وب‌سایت استفاده کن.</p></div>
    </div>
  );
}

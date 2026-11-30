import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { AdminShell } from './AdminShell';
import { usePlatformStore } from '../../context/PlatformStoreContext';
import { UserRole } from '../../types/domain';

export function AdminUsersPage() {
  const { users, updateUserRole, toggleUserStatus } = usePlatformStore();
  const [roleFilter, setRoleFilter] = useState<'all' | UserRole>('all');
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return users.filter((u) => {
      const matchesRole = roleFilter === 'all' || u.role === roleFilter;
      const matchesQuery =
        !q ||
        u.fullName.toLowerCase().includes(q) ||
        u.organization.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q);
      return matchesRole && matchesQuery;
    });
  }, [users, roleFilter, search]);

  return (
    <AdminShell breadcrumbCurrent="مدیریت کاربران">
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <select
            aria-label="فیلتر بر اساس نقش کاربری"
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value as 'all' | UserRole)}
            className="h-10 rounded-xl border silver-hairline bg-[#090D16] px-3.5 text-xs text-[#F1F5F9]"
          >
            <option value="all">همه نقش‌ها</option>
            <option value={UserRole.CUSTOMER}>مشتری (Customer)</option>
            <option value={UserRole.ENGINEER}>مهندس (Engineer)</option>
            <option value={UserRole.ADMIN}>مدیر (Admin)</option>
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
              placeholder="جستجو بر اساس نام، سازمان یا ایمیل..."
              aria-label="جستجوی کاربر"
              className="h-10 w-full rounded-xl border silver-hairline bg-[#090D16] pr-9 pl-3 text-xs text-[#F1F5F9]"
            />
          </div>
        </div>

        <div className="overflow-x-auto rounded-2xl glass-panel">
          <table className="w-full text-right border-collapse">
            <thead>
              <tr className="border-b silver-hairline text-xs text-[#8892A4]">
                <th className="py-3.5 px-5 font-medium">نام و سازمان</th>
                <th className="py-3.5 px-5 font-medium">ایمیل و تأیید</th>
                <th className="py-3.5 px-5 font-medium">آخرین فعالیت</th>
                <th className="py-3.5 px-5 font-medium">نقش RBAC</th>
                <th className="py-3.5 px-5 font-medium">وضعیت حساب</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[rgba(196,204,216,0.08)] text-sm">
              {filtered.map((usr) => (
                <tr key={usr.id} className="hover:bg-[#151D2E]/40">
                  <td className="py-4 px-5">
                    <p className="font-semibold text-[#F1F5F9]">{usr.fullName}</p>
                    <p className="text-xs text-[#8892A4] mt-0.5">{usr.organization}</p>
                  </td>
                  <td className="py-4 px-5 text-xs">
                    <p dir="ltr" className="text-right font-mono text-[#C4CCD8]">
                      {usr.email}
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#8892A4]">
                      {usr.emailVerified ? 'تأییدشده' : 'در انتظار تأیید'} · 2FA:{' '}
                      {usr.twoFactorEnabled ? 'فعال' : 'غیرفعال'}
                    </p>
                  </td>
                  <td className="py-4 px-5 text-xs text-[#9CA6B8] tabular-nums whitespace-nowrap">
                    {usr.lastActiveAt}
                  </td>
                  <td className="py-4 px-5 whitespace-nowrap">
                    <select
                      aria-label={`نقش کاربر ${usr.fullName}`}
                      value={usr.role}
                      onChange={(e) => updateUserRole(usr.id, e.target.value as UserRole)}
                      className="h-9 rounded-lg border silver-hairline bg-[#05070B] px-2.5 text-xs text-[#F1F5F9]"
                    >
                      <option value={UserRole.CUSTOMER}>Customer</option>
                      <option value={UserRole.ENGINEER}>Engineer</option>
                      <option value={UserRole.ADMIN}>Admin</option>
                    </select>
                  </td>
                  <td className="py-4 px-5 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => toggleUserStatus(usr.id)}
                      className={`min-h-[34px] rounded-lg px-3 text-xs font-medium cursor-pointer border ${
                        usr.status === 'active'
                          ? 'border-emerald-500/40 text-emerald-400 hover:bg-emerald-500/10'
                          : 'border-rose-500/40 text-rose-400 hover:bg-rose-500/10'
                      }`}
                    >
                      {usr.status === 'active' ? 'فعال (تعلیق)' : 'معلق (فعال‌سازی)'}
                    </button>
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

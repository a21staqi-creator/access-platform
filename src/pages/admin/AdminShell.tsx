import type { ReactNode } from 'react';
import {
  LayoutGrid,
  Users,
  FolderKanban,
  Layers,
  Briefcase,
  FileText,
  LifeBuoy,
  Bell,
  BarChart3,
  Settings,
  Network,
  WandSparkles,
} from 'lucide-react';
import {
  DashboardLayout,
  type WorkspaceNavItem,
} from '../../components/layout/DashboardLayout';
import { ActionLink } from '../../components/ui/Button';

interface AdminShellProps {
  breadcrumbCurrent: string;
  children: ReactNode;
}

const ADMIN_NAV_ITEMS: WorkspaceNavItem[] = [
  { to: '/admin', label: 'داشبورد مدیریت', icon: <LayoutGrid className="h-4 w-4" />, end: true },
  { to: '/admin/users', label: 'مدیریت کاربران', icon: <Users className="h-4 w-4" /> },
  { to: '/admin/projects', label: 'مدیریت پروژه‌ها', icon: <FolderKanban className="h-4 w-4" /> },
  { to: '/admin/services', label: 'مدیریت خدمات', icon: <Layers className="h-4 w-4" /> },
  { to: '/admin/portfolio', label: 'مدیریت نمونه‌کارها', icon: <Briefcase className="h-4 w-4" /> },
  { to: '/admin/invoices', label: 'مدیریت صورتحساب‌ها', icon: <FileText className="h-4 w-4" /> },
  { to: '/admin/support', label: 'مدیریت پشتیبانی', icon: <LifeBuoy className="h-4 w-4" /> },
  { to: '/admin/notifications', label: 'مدیریت اعلان‌ها', icon: <Bell className="h-4 w-4" /> },
  { to: '/admin/analytics', label: 'تحلیل و آمار', icon: <BarChart3 className="h-4 w-4" /> },
  { to: '/admin/easy-builder', label: 'ساخت آسان سرویس', icon: <WandSparkles className="h-4 w-4" /> },
  { to: '/admin/infrastructure', label: 'زیرساخت و هسته‌ها', icon: <Network className="h-4 w-4" /> },
  { to: '/admin/settings', label: 'تنظیمات سیستم', icon: <Settings className="h-4 w-4" /> },
];

export function AdminShell({ breadcrumbCurrent, children }: AdminShellProps) {
  return (
    <DashboardLayout
      workspaceTitle="پنل مدیریت ACCESS"
      breadcrumbCurrent={breadcrumbCurrent}
      navItems={ADMIN_NAV_ITEMS}
      topAction={
        <ActionLink to="/" variant="silver" size="sm">
          وب‌سایت عمومی
        </ActionLink>
      }
    >
      {children}
    </DashboardLayout>
  );
}

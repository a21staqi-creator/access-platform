import type { ReactNode } from 'react';
import {
  LayoutGrid,
  User,
  FolderKanban,
  PlusCircle,
  MessageSquare,
  Bell,
  FileText,
  CreditCard,
  LifeBuoy,
  Shield,
  SlidersHorizontal,
  Plus,
} from 'lucide-react';
import {
  DashboardLayout,
  type WorkspaceNavItem,
} from '../../components/layout/DashboardLayout';
import { usePlatformStore } from '../../context/PlatformStoreContext';
import { ActionLink } from '../../components/ui/Button';

interface CustomerShellProps {
  breadcrumbCurrent: string;
  children: ReactNode;
}

export function CustomerShell({ breadcrumbCurrent, children }: CustomerShellProps) {
  const { notifications } = usePlatformStore();
  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const navItems: WorkspaceNavItem[] = [
    { to: '/dashboard', label: 'نمای کلی', icon: <LayoutGrid className="h-4 w-4" />, end: true },
    { to: '/dashboard/projects', label: 'پروژه‌های من', icon: <FolderKanban className="h-4 w-4" /> },
    { to: '/dashboard/new-request', label: 'درخواست پروژه جدید', icon: <PlusCircle className="h-4 w-4" /> },
    { to: '/dashboard/messages', label: 'پیام‌ها', icon: <MessageSquare className="h-4 w-4" /> },
    {
      to: '/dashboard/notifications',
      label: 'اعلان‌ها',
      icon: <Bell className="h-4 w-4" />,
      badgeCount: unreadCount,
    },
    { to: '/dashboard/invoices', label: 'صورتحساب‌ها', icon: <FileText className="h-4 w-4" /> },
    { to: '/dashboard/payments', label: 'تاریخچه پرداخت‌ها', icon: <CreditCard className="h-4 w-4" /> },
    { to: '/dashboard/support', label: 'مرکز پشتیبانی', icon: <LifeBuoy className="h-4 w-4" /> },
    { to: '/dashboard/profile', label: 'پروفایل من', icon: <User className="h-4 w-4" /> },
    { to: '/dashboard/security', label: 'تنظیمات امنیتی', icon: <Shield className="h-4 w-4" /> },
    { to: '/dashboard/preferences', label: 'ترجیحات حساب', icon: <SlidersHorizontal className="h-4 w-4" /> },
  ];

  return (
    <DashboardLayout
      workspaceTitle="مرکز حساب کارفرما"
      breadcrumbCurrent={breadcrumbCurrent}
      navItems={navItems}
      topAction={
        <ActionLink to="/dashboard/new-request" variant="primary" size="sm">
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span className="hidden sm:inline">درخواست جدید</span>
        </ActionLink>
      }
    >
      {children}
    </DashboardLayout>
  );
}

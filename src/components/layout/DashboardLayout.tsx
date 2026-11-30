import { useEffect, useState, type ReactNode } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Menu, X, LogOut, Search, Info } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { CommandPalette } from '../common/CommandPalette';

export interface WorkspaceNavItem {
  to: string;
  label: string;
  icon: ReactNode;
  end?: boolean;
  badgeCount?: number;
}

interface DashboardLayoutProps {
  workspaceTitle: string;
  breadcrumbCurrent: string;
  navItems: WorkspaceNavItem[];
  topAction?: ReactNode;
  children: ReactNode;
}

export function DashboardLayout({
  workspaceTitle,
  breadcrumbCurrent,
  navItems,
  topAction,
  children,
}: DashboardLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const { user, session, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    function handleShortcut(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setCommandOpen((prev) => !prev);
      }
    }
    window.addEventListener('keydown', handleShortcut);
    return () => window.removeEventListener('keydown', handleShortcut);
  }, []);

  async function handleLogout() {
    await logout();
    navigate('/login');
  }

  return (
    <div className="min-h-screen flex bg-[#05070B] text-[#E6EBF2] access-ambient-canvas">
      {/* Desktop Smoked-Glass Sidebar */}
      <aside className="hidden lg:flex w-[268px] shrink-0 flex-col border-l silver-hairline glass-smoked">
        <div className="flex h-16 items-center justify-between border-b silver-hairline px-6">
          <Link
            to="/"
            className="font-display-latin text-lg font-bold tracking-[0.16em] text-[#F1F5F9] hover:text-[#C6F432] transition-colors"
          >
            ACCESS
          </Link>
          <span className="text-xs text-[#8892A4]">{workspaceTitle}</span>
        </div>

        <nav aria-label={workspaceTitle} className="flex-1 overflow-y-auto space-y-1 p-3.5">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `flex min-h-[42px] items-center justify-between gap-2 rounded-xl px-3.5 text-sm font-medium transition-colors whitespace-nowrap ${
                  isActive
                    ? 'glass-metallic text-[#C6F432]'
                    : 'text-[#9CA6B8] hover:bg-[#0F1522]/75 hover:text-[#F1F5F9] border border-transparent'
                }`
              }
            >
              <span className="flex items-center gap-3 min-w-0">
                <span className="shrink-0" aria-hidden="true">
                  {item.icon}
                </span>
                <span className="truncate">{item.label}</span>
              </span>
              {item.badgeCount && item.badgeCount > 0 ? (
                <span className="font-mono text-xs tabular-nums text-[#C6F432]">
                  {item.badgeCount}
                </span>
              ) : null}
            </NavLink>
          ))}
        </nav>

        <div className="border-t silver-hairline p-4 space-y-3">
          {user && (
            <div className="rounded-xl glass-dashboard p-3">
              <p className="text-xs font-semibold text-[#F1F5F9] truncate">
                {user.fullName}
              </p>
              <p className="text-[11px] text-[#8892A4] truncate mt-0.5">
                {user.organization}
              </p>
            </div>
          )}

          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full min-h-[40px] items-center gap-2 rounded-xl px-3 text-xs font-medium text-rose-300 hover:bg-rose-500/10 transition-colors cursor-pointer"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            <span>خروج از نشست</span>
          </button>
        </div>
      </aside>

      {/* Mobile Sidebar Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/75"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-10 flex w-72 max-w-[85vw] flex-col border-l silver-hairline bg-[#070B14]/95 backdrop-blur-2xl">
            <div className="flex h-16 items-center justify-between border-b silver-hairline px-5">
              <span className="font-display-latin text-lg font-bold tracking-[0.14em] text-[#F1F5F9]">
                ACCESS
              </span>
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                aria-label="بستن منوی کناری"
                className="flex h-10 w-10 items-center justify-center rounded-lg border silver-hairline text-[#C4CCD8]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto space-y-1 p-4">
              {navItems.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={() => setSidebarOpen(false)}
                  className={({ isActive }) =>
                    `flex min-h-[44px] items-center justify-between rounded-xl px-3.5 text-sm font-medium ${
                      isActive
                        ? 'bg-[#151D2E] text-[#C6F432]'
                        : 'text-[#9CA6B8] hover:bg-[#0F1522]'
                    }`
                  }
                >
                  <span className="flex items-center gap-3">
                    {item.icon}
                    <span>{item.label}</span>
                  </span>
                  {item.badgeCount && item.badgeCount > 0 ? (
                    <span className="font-mono text-xs text-[#C6F432]">
                      {item.badgeCount}
                    </span>
                  ) : null}
                </NavLink>
              ))}
            </nav>
            <div className="border-t silver-hairline p-4 space-y-2">
              <Link
                to="/"
                onClick={() => setSidebarOpen(false)}
                className="flex min-h-[40px] items-center rounded-lg px-3 text-xs text-[#C4CCD8]"
              >
                مشاهده وب‌سایت عمومی
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="flex w-full min-h-[40px] items-center gap-2 rounded-lg px-3 text-xs text-rose-300"
              >
                <LogOut className="h-4 w-4" />
                <span>خروج</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Viewport */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 glass-nav px-4 sm:px-8">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="باز کردن منوی پنل"
              className="lg:hidden flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border silver-hairline bg-[#090D16] text-[#E6EBF2]"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-2 text-xs sm:text-sm truncate">
              <span className="text-[#8892A4] whitespace-nowrap">{workspaceTitle}</span>
              <span className="text-[#8892A4]" aria-hidden="true">/</span>
              <span className="font-semibold text-[#F1F5F9] truncate">{breadcrumbCurrent}</span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setCommandOpen(true)}
              aria-label="جستجوی سریع"
              className="inline-flex h-10 items-center gap-2 rounded-xl border silver-hairline bg-[#090D16]/85 px-3 text-xs text-[#9CA6B8] hover:border-[#C6F432]/60 hover:text-[#F1F5F9] transition-colors cursor-pointer"
            >
              <Search className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">جستجو</span>
              <kbd className="hidden sm:inline font-mono text-[10px] text-[#8892A4]">⌘K</kbd>
            </button>
            {topAction}
          </div>
        </header>

        {session?.mode === 'ui-preview-demo' && (
          <div className="border-b silver-hairline bg-[#090D16]/85 px-4 sm:px-8 py-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#9CA6B8]">
              <div className="flex items-center gap-2">
                <Info className="h-4 w-4 shrink-0 text-[#C6F432]" aria-hidden="true" />
                <span>
                  حالت پیش‌نمایش رابط کاربری (دمو): احراز هویت واقعی سمت سرور با اتصال Cloudflare Workers و D1 فعال می‌شود.
                </span>
              </div>
              <Link to="/" className="text-[#C6F432] hover:underline whitespace-nowrap shrink-0">
                وب‌سایت عمومی
              </Link>
            </div>
          </div>
        )}

        <main className="flex-1 p-4 sm:p-8 max-w-7xl w-full mx-auto">{children}</main>
      </div>

      <CommandPalette open={commandOpen} onClose={() => setCommandOpen(false)} />
    </div>
  );
}

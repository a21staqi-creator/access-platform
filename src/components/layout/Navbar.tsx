import { useState, useRef, useEffect } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ChevronDown, Menu, X } from 'lucide-react';
import { ActionLink } from '../ui/Button';
import { usePlatformStore } from '../../context/PlatformStoreContext';
import { useAuth } from '../../context/AuthContext';

interface NavbarProps {
  onOpenCommand?: () => void;
}

export function Navbar({ onOpenCommand }: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<'services' | 'portal' | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const navRef = useRef<HTMLDivElement>(null);
  const location = useLocation();
  const prefersReduced = useReducedMotion();
  const { services } = usePlatformStore();
  const { isAuthenticated, user } = useAuth();

  useEffect(() => {
    setMobileMenuOpen(false);
    setOpenDropdown(null);
  }, [location.pathname]);

  useEffect(() => {
    function handleScroll() {
      setScrolled(window.scrollY > 24);
    }
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (navRef.current && !navRef.current.contains(event.target as Node)) {
        setOpenDropdown(null);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const isServicesActive = location.pathname.startsWith('/services');
  const isPortalActive =
    location.pathname === '/login' ||
    location.pathname === '/register' ||
    location.pathname === '/forgot-password';

  return (
    <header
      className={`sticky top-0 z-40 transition-all duration-200 ${
        scrolled ? 'glass-nav-scrolled' : 'glass-nav'
      }`}
    >
      <div
        ref={navRef}
        className="mx-auto flex max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8 h-16"
      >
        {/* Zone 1: Single-element Brand wordmark */}
        <Link
          to="/"
          onClick={() => {
            setMobileMenuOpen(false);
            setOpenDropdown(null);
          }}
          className="inline-flex items-center gap-3 font-display-latin text-xl font-bold tracking-[0.16em] text-[#F1F5F9] whitespace-nowrap shrink-0 hover:text-[#C6F432] transition-colors duration-150"
        >
          <span className="flex h-8 w-8 rotate-45 items-center justify-center rounded-lg border border-[#C6F432]/50 bg-[#C6F432]/[0.07]"><span className="-rotate-45 text-base">A</span></span>
          ACCESS
        </Link>

        {/* Zone 2: 5 concise single-line nav items */}
        <nav
          aria-label="ناوبری اصلی"
          className="hidden md:flex items-center gap-5 text-[13px] font-medium text-[#9CA6B8] xl:gap-6 xl:text-sm"
        >
          <NavLink to="/" end onClick={() => setOpenDropdown(null)} className={({ isActive }) => `relative whitespace-nowrap py-1.5 transition-colors ${isActive ? 'text-white' : 'hover:text-white'}`}>
            {({ isActive }) => <><span>خانه</span>{isActive && <motion.span layoutId="access-nav-active" className="absolute inset-x-0 -bottom-0.5 h-[2px] rounded-full bg-[#C6F432]" />}</>}
          </NavLink>
          {/* Services Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() =>
                setOpenDropdown((prev) => (prev === 'services' ? null : 'services'))
              }
              aria-expanded={openDropdown === 'services'}
              className={`relative inline-flex items-center gap-1 whitespace-nowrap shrink-0 py-1.5 transition-colors cursor-pointer ${
                isServicesActive ? 'text-[#F1F5F9]' : 'hover:text-[#F1F5F9]'
              }`}
            >
              <span>خدمات</span>
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform duration-150 ${
                  openDropdown === 'services' ? 'rotate-180 text-[#C6F432]' : ''
                }`}
                aria-hidden="true"
              />
              {isServicesActive && (
                <motion.span
                  layoutId="access-nav-active"
                  className="absolute inset-x-0 -bottom-0.5 h-[2px] rounded-full bg-[#C6F432]"
                />
              )}
            </button>

            <AnimatePresence>
              {openDropdown === 'services' && (
                <motion.div
                  initial={prefersReduced ? false : { opacity: 0, y: 8, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 6, scale: 0.98 }}
                  transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                  className="absolute right-0 top-full mt-3 w-76 rounded-2xl glass-panel-elevated p-2 space-y-1 z-50"
                >
                  <Link
                    to="/services"
                    onClick={() => setOpenDropdown(null)}
                    className="block rounded-xl px-3.5 py-2.5 text-xs font-semibold text-[#C6F432] hover:bg-[#151D2E]/85 transition-colors"
                  >
                    مشاهده همه خدمات مهندسی
                  </Link>
                  <div className="border-t silver-hairline my-1" />
                  {services.slice(0, 4).map((srv) => (
                    <Link
                      key={srv.id}
                      to={`/services/${srv.slug}`}
                      onClick={() => setOpenDropdown(null)}
                      className="flex items-center justify-between gap-3 rounded-xl px-3.5 py-2 text-xs text-[#C4CCD8] hover:bg-[#151D2E]/85 hover:text-[#F1F5F9] transition-colors"
                    >
                      <span className="truncate">{srv.title}</span>
                      <span className="font-mono text-[11px] text-[#8892A4] tabular-nums shrink-0">
                        {srv.indexLabel}
                      </span>
                    </Link>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <NavLink
            to="/universe"
            onClick={() => setOpenDropdown(null)}
            className={({ isActive }) =>
              `relative whitespace-nowrap shrink-0 py-1.5 transition-colors duration-150 ${isActive ? 'text-[#F1F5F9]' : 'hover:text-[#F1F5F9]'}`
            }
          >
            {({ isActive }) => (
              <>
                <span>دنیای ACCESS</span>
                {isActive && <motion.span layoutId="access-nav-active" className="absolute inset-x-0 -bottom-0.5 h-[2px] rounded-full bg-[#C6F432]" />}
              </>
            )}
          </NavLink>

          <NavLink
            to="/portfolio"
            onClick={() => setOpenDropdown(null)}
            className={({ isActive }) =>
              `relative whitespace-nowrap shrink-0 py-1.5 transition-colors duration-150 ${
                isActive ? 'text-[#F1F5F9]' : 'hover:text-[#F1F5F9]'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <span>نمونه‌کارها</span>
                {isActive && (
                  <motion.span
                    layoutId="access-nav-active"
                    className="absolute inset-x-0 -bottom-0.5 h-[2px] rounded-full bg-[#C6F432]"
                  />
                )}
              </>
            )}
          </NavLink>

          <NavLink
            to="/about"
            onClick={() => setOpenDropdown(null)}
            className={({ isActive }) =>
              `relative whitespace-nowrap shrink-0 py-1.5 transition-colors duration-150 ${
                isActive ? 'text-[#F1F5F9]' : 'hover:text-[#F1F5F9]'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <span>درباره ما</span>
                {isActive && (
                  <motion.span
                    layoutId="access-nav-active"
                    className="absolute inset-x-0 -bottom-0.5 h-[2px] rounded-full bg-[#C6F432]"
                  />
                )}
              </>
            )}
          </NavLink>

          <NavLink
            to="/contact"
            onClick={() => setOpenDropdown(null)}
            className={({ isActive }) =>
              `relative whitespace-nowrap shrink-0 py-1.5 transition-colors duration-150 ${
                isActive ? 'text-[#F1F5F9]' : 'hover:text-[#F1F5F9]'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <span>تماس</span>
                {isActive && (
                  <motion.span
                    layoutId="access-nav-active"
                    className="absolute inset-x-0 -bottom-0.5 h-[2px] rounded-full bg-[#C6F432]"
                  />
                )}
              </>
            )}
          </NavLink>

          {/* Portal Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() =>
                setOpenDropdown((prev) => (prev === 'portal' ? null : 'portal'))
              }
              aria-expanded={openDropdown === 'portal'}
              className={`relative inline-flex items-center gap-1 whitespace-nowrap shrink-0 py-1.5 transition-colors cursor-pointer ${
                isPortalActive ? 'text-[#F1F5F9]' : 'hover:text-[#F1F5F9]'
              }`}
            >
              <span>{isAuthenticated && user ? 'حساب کاربری' : 'پورتال'}</span>
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform duration-150 ${
                  openDropdown === 'portal' ? 'rotate-180 text-[#C6F432]' : ''
                }`}
                aria-hidden="true"
              />
              {isPortalActive && (
                <motion.span
                  layoutId="access-nav-active"
                  className="absolute inset-x-0 -bottom-0.5 h-[2px] rounded-full bg-[#C6F432]"
                />
              )}
            </button>

            <AnimatePresence>
              {openDropdown === 'portal' && (
                <motion.div
                  initial={prefersReduced ? false : { opacity: 0, y: 8, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 6, scale: 0.98 }}
                  transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                  className="absolute left-0 top-full mt-3 w-64 rounded-2xl glass-panel-elevated p-2 space-y-1 z-50"
                >
                  <Link
                    to="/login"
                    onClick={() => setOpenDropdown(null)}
                    className="block rounded-xl px-3.5 py-2 text-xs text-[#E6EBF2] hover:bg-[#151D2E]/85"
                  >
                    ورود به حساب کاربری
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setOpenDropdown(null)}
                    className="block rounded-xl px-3.5 py-2 text-xs text-[#C4CCD8] hover:bg-[#151D2E]/85"
                  >
                    ثبت‌نام سازمان جدید
                  </Link>
                  <Link
                    to="/forgot-password"
                    onClick={() => setOpenDropdown(null)}
                    className="block rounded-xl px-3.5 py-2 text-xs text-[#9CA6B8] hover:bg-[#151D2E]/85"
                  >
                    بازیابی رمز عبور
                  </Link>
                  <div className="border-t silver-hairline my-1" />
                  <Link
                    to="/dashboard"
                    onClick={() => setOpenDropdown(null)}
                    className="block rounded-xl px-3.5 py-2 text-xs font-medium text-[#C6F432] hover:bg-[#151D2E]/85"
                  >
                    مرکز حساب کارفرما
                  </Link>
                  <Link
                    to="/admin"
                    onClick={() => setOpenDropdown(null)}
                    className="block rounded-xl px-3.5 py-2 text-xs font-medium text-[#C4CCD8] hover:bg-[#151D2E]/85"
                  >
                    پنل مدیریت ACCESS
                  </Link>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </nav>

        {/* Zone 3: 1 primary action + mobile trigger */}
        <div className="flex items-center gap-3 shrink-0">
          <div className="hidden md:block">
            <ActionLink to="/request" variant="primary" size="sm">
              ثبت پروژه
            </ActionLink>
          </div>
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'بستن منو' : 'باز کردن منو'}
            aria-expanded={mobileMenuOpen}
            className="md:hidden inline-flex h-11 w-11 items-center justify-center rounded-xl border silver-hairline bg-[#090D16]/85 text-[#E6EBF2] hover:border-[#C6F432]/60 transition-colors cursor-pointer"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -8 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="md:hidden border-t silver-hairline bg-[#070B14]/95 backdrop-blur-2xl px-4 py-5"
          >
            <nav aria-label="منوی موبایل" className="flex flex-col gap-1.5">
              {[
                { to: '/', label: 'صفحه اصلی' },
                { to: '/services', label: 'خدمات مهندسی' },\n                { to: '/limoovpn', label: 'خرید اشتراک LIMOOVPN' },
                { to: '/universe', label: 'دنیای تعاملی ACCESS' },
                { to: '/portfolio', label: 'نمونه‌کارها' },
                { to: '/about', label: 'درباره ما' },
                { to: '/contact', label: 'تماس با ما' },
                { to: '/login', label: 'ورود به پورتال' },
                { to: '/register', label: 'ثبت‌نام سازمان' },
                { to: '/dashboard', label: 'مرکز حساب کارفرما' },
                { to: '/admin', label: 'پنل مدیریت' },
              ].map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileMenuOpen(false)}
                  className={({ isActive }) =>
                    `flex min-h-[44px] items-center rounded-xl px-3.5 text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-[#151D2E] text-[#C6F432]'
                        : 'text-[#C4CCD8] hover:bg-[#0F1522] hover:text-[#F1F5F9]'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}

              {onOpenCommand && (
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenCommand();
                  }}
                  className="flex min-h-[44px] items-center justify-between rounded-xl border silver-hairline bg-[#05070B] px-3.5 text-sm text-[#C4CCD8] mt-1 cursor-pointer"
                >
                  <span>جستجوی سریع در پلتفرم</span>
                  <span className="font-mono text-xs text-[#8892A4]">⌘K</span>
                </button>
              )}

              <div className="pt-3 border-t silver-hairline mt-2">
                <Link
                  to="/request"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex min-h-[44px] w-full items-center justify-center rounded-xl bg-[#C6F432] text-sm font-semibold text-[#05070B]"
                >
                  ثبت درخواست پروژه
                </Link>
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

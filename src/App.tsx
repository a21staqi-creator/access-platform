import { lazy, Suspense, useEffect } from 'react';
import {
  BrowserRouter,
  Routes,
  Route,
  useLocation,
  Link,
  Navigate,
} from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { PlatformStoreProvider } from './context/PlatformStoreContext';
import { PublicLayout } from './components/layout/PublicLayout';
import { ProtectedRoute } from './components/auth/ProtectedRoute';
import { UserRole } from './types/domain';

// Primary Public Entry (Eager)
import { HomePage } from './pages/HomePage';

// Secondary Public & Auth Routes (Code-Split)
const UniversePage = lazy(() =>
  import('./pages/UniversePage').then((m) => ({ default: m.UniversePage }))
);
const AboutPage = lazy(() =>
  import('./pages/AboutPage').then((m) => ({ default: m.AboutPage }))
);
const ServicesPage = lazy(() =>
  import('./pages/ServicesPage').then((m) => ({ default: m.ServicesPage }))
);
const ServiceDetailPage = lazy(() =>
  import('./pages/ServiceDetailPage').then((m) => ({ default: m.ServiceDetailPage }))
);
const PortfolioPage = lazy(() =>
  import('./pages/PortfolioPage').then((m) => ({ default: m.PortfolioPage }))
);
const ProjectDetailPage = lazy(() =>
  import('./pages/ProjectDetailPage').then((m) => ({ default: m.ProjectDetailPage }))
);
const ContactPage = lazy(() =>
  import('./pages/ContactPage').then((m) => ({ default: m.ContactPage }))
);
const LimoovpnPage = lazy(() =>\n  import('./pages/LimoovpnPage').then((m) => ({ default: m.LimoovpnPage }))\n);\nconst ProjectRequestPage = lazy(() =>
  import('./pages/ProjectRequestPage').then((m) => ({ default: m.ProjectRequestPage }))
);
const LoginPage = lazy(() =>
  import('./pages/LoginPage').then((m) => ({ default: m.LoginPage }))
);
const RegisterPage = lazy(() =>
  import('./pages/RegisterPage').then((m) => ({ default: m.RegisterPage }))
);
const ForgotPasswordPage = lazy(() =>
  import('./pages/ForgotPasswordPage').then((m) => ({ default: m.ForgotPasswordPage }))
);

// Customer Account Center Pages (Code-Split)
const CustomerOverviewPage = lazy(() =>
  import('./pages/customer/CustomerOverviewPage').then((m) => ({
    default: m.CustomerOverviewPage,
  }))
);
const CustomerProfilePage = lazy(() =>
  import('./pages/customer/CustomerProfilePage').then((m) => ({
    default: m.CustomerProfilePage,
  }))
);
const CustomerProjectsPage = lazy(() =>
  import('./pages/customer/CustomerProjectsPage').then((m) => ({
    default: m.CustomerProjectsPage,
  }))
);
const CustomerProjectDetailPage = lazy(() =>
  import('./pages/customer/CustomerProjectDetailPage').then((m) => ({
    default: m.CustomerProjectDetailPage,
  }))
);
const CustomerNewRequestPage = lazy(() =>
  import('./pages/customer/CustomerNewRequestPage').then((m) => ({
    default: m.CustomerNewRequestPage,
  }))
);
const CustomerMessagesPage = lazy(() =>
  import('./pages/customer/CustomerMessagesPage').then((m) => ({
    default: m.CustomerMessagesPage,
  }))
);
const CustomerNotificationsPage = lazy(() =>
  import('./pages/customer/CustomerNotificationsPage').then((m) => ({
    default: m.CustomerNotificationsPage,
  }))
);
const CustomerInvoicesPage = lazy(() =>
  import('./pages/customer/CustomerInvoicesPage').then((m) => ({
    default: m.CustomerInvoicesPage,
  }))
);
const CustomerPaymentsPage = lazy(() =>
  import('./pages/customer/CustomerPaymentsPage').then((m) => ({
    default: m.CustomerPaymentsPage,
  }))
);
const CustomerSupportPage = lazy(() =>
  import('./pages/customer/CustomerSupportPage').then((m) => ({
    default: m.CustomerSupportPage,
  }))
);
const CustomerSecurityPage = lazy(() =>
  import('./pages/customer/CustomerSecurityPage').then((m) => ({
    default: m.CustomerSecurityPage,
  }))
);
const CustomerPreferencesPage = lazy(() =>
  import('./pages/customer/CustomerPreferencesPage').then((m) => ({
    default: m.CustomerPreferencesPage,
  }))
);

// Administration Pages (Code-Split)
const AdminEasyBuilderPage = lazy(() =>
  import('./pages/admin/AdminEasyBuilderPage').then((m) => ({ default: m.AdminEasyBuilderPage }))
);
const AdminInfrastructurePage = lazy(() =>
  import('./pages/admin/AdminInfrastructurePage').then((m) => ({ default: m.AdminInfrastructurePage }))
);
const AdminOverviewPage = lazy(() =>
  import('./pages/admin/AdminOverviewPage').then((m) => ({
    default: m.AdminOverviewPage,
  }))
);
const AdminUsersPage = lazy(() =>
  import('./pages/admin/AdminUsersPage').then((m) => ({ default: m.AdminUsersPage }))
);
const AdminProjectsPage = lazy(() =>
  import('./pages/admin/AdminProjectsPage').then((m) => ({
    default: m.AdminProjectsPage,
  }))
);
const AdminServicesPage = lazy(() =>
  import('./pages/admin/AdminServicesPage').then((m) => ({
    default: m.AdminServicesPage,
  }))
);
const AdminPortfolioPage = lazy(() =>
  import('./pages/admin/AdminPortfolioPage').then((m) => ({
    default: m.AdminPortfolioPage,
  }))
);
const AdminInvoicesPage = lazy(() =>
  import('./pages/admin/AdminInvoicesPage').then((m) => ({
    default: m.AdminInvoicesPage,
  }))
);
const AdminSupportPage = lazy(() =>
  import('./pages/admin/AdminSupportPage').then((m) => ({
    default: m.AdminSupportPage,
  }))
);
const AdminNotificationsPage = lazy(() =>
  import('./pages/admin/AdminNotificationsPage').then((m) => ({
    default: m.AdminNotificationsPage,
  }))
);
const AdminAnalyticsPage = lazy(() =>
  import('./pages/admin/AdminAnalyticsPage').then((m) => ({
    default: m.AdminAnalyticsPage,
  }))
);
const AdminSettingsPage = lazy(() =>
  import('./pages/admin/AdminSettingsPage').then((m) => ({
    default: m.AdminSettingsPage,
  }))
);

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [pathname]);
  return null;
}

function RouteLoadingFallback() {
  return (
    <div role="status" aria-live="polite" className="relative flex min-h-[72vh] items-center justify-center overflow-hidden bg-[#05070B] px-5">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 access-grid-bg opacity-40" />
      <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#C6F432]/[0.07] blur-[100px]" />
      <div className="relative flex w-full max-w-sm flex-col items-center rounded-[2rem] glass-luminous px-8 py-10 text-center">
        <div className="relative mb-7 flex h-20 w-20 items-center justify-center rounded-[1.6rem] border border-[#C6F432]/30 bg-[#C6F432]/[0.07]">
          <span className="font-display-latin text-2xl font-extrabold tracking-[0.12em] text-[#F1F5F9]">A<span className="text-[#C6F432]">.</span></span>
          <span className="absolute inset-[-7px] rounded-[1.9rem] border border-[#C6F432]/20 animate-ping [animation-duration:2.2s]" />
        </div>
        <p className="font-display-latin text-[11px] tracking-[0.28em] text-[#C6F432]">ACCESS / SYSTEM</p>
        <h2 className="mt-3 text-lg font-bold text-[#F1F5F9]">در حال آماده‌سازی تجربه</h2>
        <p className="mt-2 text-xs leading-6 text-[#9CA6B8]">ماژول موردنظر در حال بارگذاری است؛ چند لحظه صبر کنید.</p>
        <div className="mt-7 h-1 w-full overflow-hidden rounded-full bg-[#151D2E]">
          <div className="h-full w-1/3 rounded-full bg-[#C6F432] animate-[access-loading_1.25s_ease-in-out_infinite]" />
        </div>
        <span className="mt-3 font-mono text-[10px] tracking-[0.18em] text-[#667085]">CONNECT • BUILD • BEYOND</span>
      </div>
    </div>
  );
}

function NotFoundPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-24 text-center space-y-5">
      <p className="font-mono text-sm text-[#C6F432] tabular-nums">404</p>
      <h1 className="text-2xl sm:text-3xl font-bold text-[#F1F5F9]">
        صفحه مورد نظر یافت نشد
      </h1>
      <p className="text-sm text-[#9CA6B8]">
        مسیر واردشده در ساختار فعلی پلتفرم ACCESS وجود ندارد.
      </p>
      <div className="pt-2">
        <Link
          to="/"
          className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[#C6F432] px-5 text-sm font-semibold text-[#05070B]"
        >
          بازگشت به صفحه اصلی
        </Link>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <PlatformStoreProvider>
        <BrowserRouter>
          <ScrollToTop />
          <Suspense fallback={<RouteLoadingFallback />}>
            <Routes>
              {/* Public Website Routes */}
              <Route path="/" element={<PublicLayout><HomePage /></PublicLayout>} />
              <Route path="/universe" element={<UniversePage />} />
              <Route path="/about" element={<PublicLayout><AboutPage /></PublicLayout>} />
              <Route path="/services" element={<PublicLayout><ServicesPage /></PublicLayout>} />
              <Route path="/services/:slug" element={<PublicLayout><ServiceDetailPage /></PublicLayout>} />
              <Route path="/portfolio" element={<PublicLayout><PortfolioPage /></PublicLayout>} />
              <Route path="/portfolio/:slug" element={<PublicLayout><ProjectDetailPage /></PublicLayout>} />
              <Route path="/contact" element={<PublicLayout><ContactPage /></PublicLayout>} />
              <Route path="/request" element={<PublicLayout><ProjectRequestPage /></PublicLayout>} />\n              <Route path="/limoovpn" element={<PublicLayout><LimoovpnPage /></PublicLayout>} />

              {/* Authentication Routes */}
              <Route path="/login" element={<PublicLayout><LoginPage /></PublicLayout>} />
              <Route path="/register" element={<PublicLayout><RegisterPage /></PublicLayout>} />
              <Route path="/forgot-password" element={<PublicLayout><ForgotPasswordPage /></PublicLayout>} />
              <Route path="/reset-password" element={<PublicLayout><ForgotPasswordPage /></PublicLayout>} />
              <Route path="/verify-email" element={<PublicLayout><ForgotPasswordPage /></PublicLayout>} />
              <Route path="/auth" element={<Navigate to="/login" replace />} />

              {/* Customer Account Center (Protected) */}
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute allowedRoles={[UserRole.CUSTOMER, UserRole.ENGINEER, UserRole.ADMIN]}>
                    <CustomerOverviewPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/dashboard/profile"
                element={
                  <ProtectedRoute allowedRoles={[UserRole.CUSTOMER, UserRole.ENGINEER, UserRole.ADMIN]}>
                    <CustomerProfilePage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/dashboard/projects"
                element={
                  <ProtectedRoute allowedRoles={[UserRole.CUSTOMER, UserRole.ENGINEER, UserRole.ADMIN]}>
                    <CustomerProjectsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/dashboard/projects/:id"
                element={
                  <ProtectedRoute allowedRoles={[UserRole.CUSTOMER, UserRole.ENGINEER, UserRole.ADMIN]}>
                    <CustomerProjectDetailPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/dashboard/new-request"
                element={
                  <ProtectedRoute allowedRoles={[UserRole.CUSTOMER, UserRole.ENGINEER, UserRole.ADMIN]}>
                    <CustomerNewRequestPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/dashboard/messages"
                element={
                  <ProtectedRoute allowedRoles={[UserRole.CUSTOMER, UserRole.ENGINEER, UserRole.ADMIN]}>
                    <CustomerMessagesPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/dashboard/notifications"
                element={
                  <ProtectedRoute allowedRoles={[UserRole.CUSTOMER, UserRole.ENGINEER, UserRole.ADMIN]}>
                    <CustomerNotificationsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/dashboard/invoices"
                element={
                  <ProtectedRoute allowedRoles={[UserRole.CUSTOMER, UserRole.ENGINEER, UserRole.ADMIN]}>
                    <CustomerInvoicesPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/dashboard/payments"
                element={
                  <ProtectedRoute allowedRoles={[UserRole.CUSTOMER, UserRole.ENGINEER, UserRole.ADMIN]}>
                    <CustomerPaymentsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/dashboard/support"
                element={
                  <ProtectedRoute allowedRoles={[UserRole.CUSTOMER, UserRole.ENGINEER, UserRole.ADMIN]}>
                    <CustomerSupportPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/dashboard/security"
                element={
                  <ProtectedRoute allowedRoles={[UserRole.CUSTOMER, UserRole.ENGINEER, UserRole.ADMIN]}>
                    <CustomerSecurityPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/dashboard/preferences"
                element={
                  <ProtectedRoute allowedRoles={[UserRole.CUSTOMER, UserRole.ENGINEER, UserRole.ADMIN]}>
                    <CustomerPreferencesPage />
                  </ProtectedRoute>
                }
              />

              {/* Administration Panel (Protected: Admin Only) */}
              <Route
                path="/admin"
                element={
                  <ProtectedRoute allowedRoles={[UserRole.ADMIN]}>
                    <AdminOverviewPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/easy-builder"
                element={
                  <ProtectedRoute allowedRoles={[UserRole.ADMIN]}>
                    <AdminEasyBuilderPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/infrastructure"
                element={
                  <ProtectedRoute allowedRoles={[UserRole.ADMIN]}>
                    <AdminInfrastructurePage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/users"
                element={
                  <ProtectedRoute allowedRoles={[UserRole.ADMIN]}>
                    <AdminUsersPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/projects"
                element={
                  <ProtectedRoute allowedRoles={[UserRole.ADMIN]}>
                    <AdminProjectsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/services"
                element={
                  <ProtectedRoute allowedRoles={[UserRole.ADMIN]}>
                    <AdminServicesPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/portfolio"
                element={
                  <ProtectedRoute allowedRoles={[UserRole.ADMIN]}>
                    <AdminPortfolioPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/invoices"
                element={
                  <ProtectedRoute allowedRoles={[UserRole.ADMIN]}>
                    <AdminInvoicesPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/support"
                element={
                  <ProtectedRoute allowedRoles={[UserRole.ADMIN]}>
                    <AdminSupportPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/notifications"
                element={
                  <ProtectedRoute allowedRoles={[UserRole.ADMIN]}>
                    <AdminNotificationsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/analytics"
                element={
                  <ProtectedRoute allowedRoles={[UserRole.ADMIN]}>
                    <AdminAnalyticsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/settings"
                element={
                  <ProtectedRoute allowedRoles={[UserRole.ADMIN]}>
                    <AdminSettingsPage />
                  </ProtectedRoute>
                }
              />

              {/* Fallback */}
              <Route path="*" element={<PublicLayout><NotFoundPage /></PublicLayout>} />
            </Routes>
          </Suspense>
        </BrowserRouter>
      </PlatformStoreProvider>
    </AuthProvider>
  );
}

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
const ProjectRequestPage = lazy(() =>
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
    <div className="min-h-[60vh] flex items-center justify-center bg-[#05070B]">
      <div className="rounded-2xl glass-smoked px-6 py-4 text-xs text-[#9CA6B8]">
        در حال بارگذاری بخش...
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
              <Route path="/about" element={<PublicLayout><AboutPage /></PublicLayout>} />
              <Route path="/services" element={<PublicLayout><ServicesPage /></PublicLayout>} />
              <Route path="/services/:slug" element={<PublicLayout><ServiceDetailPage /></PublicLayout>} />
              <Route path="/portfolio" element={<PublicLayout><PortfolioPage /></PublicLayout>} />
              <Route path="/portfolio/:slug" element={<PublicLayout><ProjectDetailPage /></PublicLayout>} />
              <Route path="/contact" element={<PublicLayout><ContactPage /></PublicLayout>} />
              <Route path="/request" element={<PublicLayout><ProjectRequestPage /></PublicLayout>} />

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

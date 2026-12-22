import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AdminLayout } from './components/AdminLayout';
import { ProtectedRoute } from './components/ProtectedRoute';
import { AuthProvider } from './lib/auth';
import { I18N_KEYS, PERMISSIONS } from './shared';
import { RequirePermission } from './components/RequirePermission';
import { AccessPage } from './pages/AccessPage';
import { AlertsPage } from './pages/AlertsPage';
import { MobileShell } from './pages/mobile/MobileShell';
import { MobileHomePage } from './pages/mobile/MobileHomePage';
import { MobileLoginPage } from './pages/mobile/MobileLoginPage';
import { MobileReviewPage } from './pages/mobile/MobileReviewPage';
import { MobileTeamPage } from './pages/mobile/MobileTeamPage';
import { MobileTeamMemberPage } from './pages/mobile/MobileTeamMemberPage';
import { DialerPage } from './pages/DialerPage';
import { LoanFormsPage } from './pages/LoanFormsPage';
import { OfferLettersPage } from './pages/OfferLettersPage';
import { CompanyCategoriesPage } from './pages/CompanyCategoriesPage';
import { GoogleReviewsPage } from './pages/GoogleReviewsPage';
import { AttendancePage } from './pages/AttendancePage';
import { DashboardPage } from './pages/DashboardPage';
import { EmployeesPage } from './pages/EmployeesPage';
import { LeadDetailPage } from './pages/LeadDetailPage';
import { LeadImportPage } from './pages/LeadImportPage';
import { LeadsPage } from './pages/LeadsPage';
import { LeavesPage } from './pages/LeavesPage';
import { LocationsPage } from './pages/LocationsPage';
import { LoginPage } from './pages/LoginPage';
import { ModulePlaceholderPage } from './pages/ModulePlaceholderPage';
import { C2cDashboardPage } from './pages/C2cDashboardPage';
import { PayrollPage } from './pages/PayrollPage';
import { PayslipPage } from './pages/PayslipPage';
import { PayslipDetailPage } from './pages/PayslipDetailPage';
import { BanksPage } from './pages/BanksPage';
import { EnquiriesPage } from './pages/EnquiriesPage';
import { AnnouncementsPage } from './pages/AnnouncementsPage';
import { RegisterPage } from './pages/RegisterPage';
import { RemindersPage } from './pages/RemindersPage';
import { RolesPage } from './pages/RolesPage';
import { SettingsPage } from './pages/SettingsPage';
import { WorkInfoPage } from './pages/WorkInfoPage';
import { WorkInfoDetailPage } from './pages/WorkInfoDetailPage';
import { WebsiteShell } from './website/WebsiteShell';
import WebsiteHome from './website/pages/Home';
import WebsiteLoanDetails from './website/pages/LoanDetails';

const queryClient = new QueryClient();

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            {/* Public MoneyZone website */}
            <Route element={<WebsiteShell />}>
              <Route path="/" element={<WebsiteHome />} />
              <Route path="/loan/:loanId" element={<WebsiteLoanDetails />} />
            </Route>

            {/* Admin / staff auth */}
            {/* Employee mobile app (phone-sized, app login, module list from /api/app/bootstrap) */}
            <Route path="/m/login" element={<MobileLoginPage />} />
            <Route path="/m" element={<MobileShell />}>
              <Route index element={<MobileHomePage />} />
              <Route path="team" element={<RequirePermission permission={PERMISSIONS.TEAM_VIEW}><MobileTeamPage /></RequirePermission>} />`r`n              <Route path="team/:id" element={<RequirePermission permission={PERMISSIONS.TEAM_VIEW}><MobileTeamMemberPage /></RequirePermission>} />`r`n              <Route path="leads" element={<RequirePermission permission={PERMISSIONS.APP_MODULE_LEADS}><LeadsPage /></RequirePermission>} />
              <Route path="leads/:id" element={<RequirePermission permission={PERMISSIONS.APP_MODULE_LEADS}><LeadDetailPage /></RequirePermission>} />
              <Route path="reminders" element={<RequirePermission permission={PERMISSIONS.APP_MODULE_LEADS}><RemindersPage /></RequirePermission>} />
              <Route path="dialer" element={<RequirePermission permission={PERMISSIONS.APP_MODULE_DIALER}><DialerPage /></RequirePermission>} />
              <Route path="attendance" element={<RequirePermission permission={PERMISSIONS.APP_MODULE_ATTENDANCE}><AttendancePage /></RequirePermission>} />
              <Route path="leaves" element={<RequirePermission permission={PERMISSIONS.APP_MODULE_HRM}><LeavesPage /></RequirePermission>} />
              <Route path="loan-forms" element={<RequirePermission permission={PERMISSIONS.APP_MODULE_LOAN_FORM}><LoanFormsPage /></RequirePermission>} />
              <Route path="company-categories" element={<RequirePermission permission={PERMISSIONS.APP_MODULE_COMPANY}><CompanyCategoriesPage /></RequirePermission>} />
              <Route path="alerts" element={<RequirePermission permission={PERMISSIONS.APP_MODULE_ALERTS}><AlertsPage /></RequirePermission>} />
              <Route path="review" element={<RequirePermission permission={PERMISSIONS.APP_MODULE_REVIEW}><MobileReviewPage /></RequirePermission>} />
            </Route>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route
              path="/app"
              element={
                <ProtectedRoute>
                  <AdminLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<DashboardPage />} />
            </Route>
            <Route
              path="/admin"
              element={
                <ProtectedRoute>
                  <AdminLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<DashboardPage />} />
              <Route path="locations" element={<LocationsPage />} />
              <Route path="branches" element={<LocationsPage />} />
              <Route path="employees" element={<EmployeesPage />} />
              <Route path="roles" element={<RolesPage />} />
              <Route path="attendance" element={<AttendancePage />} />
              <Route path="leaves" element={<LeavesPage />} />
              <Route path="payroll" element={<PayrollPage />} />
              <Route path="payslip" element={<PayslipPage />} />
              <Route path="payslip/:id" element={<PayslipDetailPage />} />
              <Route path="work-info" element={<WorkInfoPage />} />
              <Route path="work-info/:id" element={<WorkInfoDetailPage />} />
              <Route path="leads" element={<LeadsPage />} />
              <Route path="c2c" element={<C2cDashboardPage />} />
              <Route path="reminders" element={<RemindersPage />} />
              <Route path="leads/import" element={<LeadImportPage />} />
              <Route path="leads/:id" element={<LeadDetailPage />} />
              <Route path="website/basic" element={
                  <ModulePlaceholderPage
                    titleKey={I18N_KEYS.NAV_WEBSITE_BASIC}
                    groupLabel="Website"
                    description="Public website company profile, contact blocks, and hero content will be managed here."
                  />
                }
              />
              <Route
                path="company-categories"
                element={
                  <RequirePermission permission={PERMISSIONS.COMPANY_VIEW}>
                    <CompanyCategoriesPage />
                  </RequirePermission>
                }
              />
              <Route
                path="dialer"
                element={
                  <RequirePermission permission={PERMISSIONS.DIALER_QUEUE_VIEW}>
                    <DialerPage />
                  </RequirePermission>
                }
              />
              <Route
                path="loan-forms"
                element={
                  <RequirePermission permission={PERMISSIONS.LOAN_FORM_VIEW}>
                    <LoanFormsPage />
                  </RequirePermission>
                }
              />
              <Route
                path="alerts"
                element={
                  <RequirePermission permission={PERMISSIONS.ALERT_VIEW}>
                    <AlertsPage />
                  </RequirePermission>
                }
              />
              <Route
                path="offer-letters"
                element={
                  <RequirePermission permission={PERMISSIONS.HRM_OFFER_LETTER_VIEW}>
                    <OfferLettersPage />
                  </RequirePermission>
                }
              />
              <Route
                path="access"
                element={
                  <RequirePermission permission={PERMISSIONS.ROLE_ASSIGN}>
                    <AccessPage />
                  </RequirePermission>
                }
              />
              <Route
                path="website/reviews"
                element={
                  <RequirePermission permission={PERMISSIONS.REVIEW_VIEW}>
                    <GoogleReviewsPage />
                  </RequirePermission>
                }
              />
              <Route path="website/banks" element={<BanksPage />} />
              <Route path="website/enquiries" element={<EnquiriesPage />} />
              <Route path="website/announcements" element={<AnnouncementsPage />} />
              <Route
                path="website/loan-types"
                element={
                  <ModulePlaceholderPage
                    titleKey={I18N_KEYS.NAV_LOAN_TYPES}
                    groupLabel="Website"
                    description="Loan products shown on the MoneyZone website will be managed here. Supported codes: PL, BL, CC, HL, GL, LAP, INS (Insurance)."
                  />
                }
              />
              <Route
                path="website/pages"
                element={
                  <ModulePlaceholderPage
                    titleKey={I18N_KEYS.NAV_WEBSITE_PAGES}
                    groupLabel="Website"
                    description="CMS-style website pages (About, Services, Contact) will be managed here."
                  />
                }
              />
              <Route path="settings" element={<SettingsPage />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </QueryClientProvider>
  );
}

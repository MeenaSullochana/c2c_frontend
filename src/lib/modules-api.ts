import { API_ROUTES } from '../shared';
import { request } from './api';

export type NamedRef = { id: string; name: string; code?: string };

export type LocationCity = {
  id: string;
  name: string;
  status: string;
  branches: Array<{ id: string; name: string; code: string; address?: string; status: string }>;
};
export type LocationState = {
  id: string;
  name: string;
  code: string;
  status: string;
  cities: LocationCity[];
};
export type LocationCountry = {
  id: string;
  name: string;
  code: string;
  status: string;
  states: LocationState[];
};

export type Branch = {
  id: string;
  name: string;
  code: string;
  address: string;
  status: string;
  city: NamedRef | null;
  state: NamedRef | null;
  country: NamedRef | null;
};

export type Employee = {
  id: string;
  employeeCode: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  orgRole: string;
  employmentType?: 'INTERNAL' | 'CONTRACT' | string;
  status: string;
  joiningDate: string;
  dateOfBirth?: string | null;
  gender?: string;
  address?: string;
  photoUrl?: string;
  workFromHome?: boolean;
  role?: { id: string; name: string; minAge: number; orgRole: string } | null;
  branch: NamedRef | null;
  department: NamedRef | null;
  designation: NamedRef | null;
  manager: { id: string; name: string } | null;
  supervisor: { id: string; name: string } | null;
};

export type Lead = {
  id: string;
  name: string;
  email: string;
  phone: string;
  source: string;
  campaignName?: string;
  loanType?: string;
  loanAmount?: number;
  bankId?: string | null;
  bank?: { id: string; name: string; code?: string } | null;
  rsm?: string;
  team?: string;
  bdoCode?: string;
  called?: boolean;
  connected?: boolean;
  calledAt?: string | null;
  status: string;
  notes: string;
  loginRemarks?: string;
  nextFollowUpAt: string | null;
  reminderAt?: string | null;
  reminderDone?: boolean;
  country: NamedRef | null;
  state: NamedRef | null;
  city: NamedRef | null;
  branch: NamedRef | null;
  assignedEmployee: { id: string; name: string } | null;
  history?: Array<{
    id: string;
    note: string;
    nextFollowUpAt: string | null;
    statusAfter: string | null;
    createdAt: string | null;
  }>;
};

export type C2cDashboard = {
  scope: string;
  kpis: {
    leads: number;
    called: number;
    percentCalled: number;
    connected: number;
    percentConnected: number;
  };
  campaigns: Array<{
    campaignName: string;
    leads: number;
    called: number;
    connected: number;
    percentCalled: number;
    percentConnected: number;
    statuses: Record<string, number>;
  }>;
  locations?: Array<{ location: string; leads: number; statuses: Record<string, number> }>;
  teams?: Array<{ team: string; leads: number; statuses: Record<string, number> }>;
  outcome: Array<{ status: string; label: string; count: number; percent: number }>;
  hourly: Array<{ hour: number; called: number }>;
  recent: Array<{
    id: string;
    name: string;
    phone: string;
    campaignName: string;
    called: boolean;
    connected: boolean;
    status: string;
    statusLabel: string;
    team: string;
    rsm: string;
  }>;
  filters: {
    campaigns: string[];
    rsms: string[];
    teams: string[];
    bdoCodes: string[];
    loanTypes: string[];
    statuses: string[];
    regionalLeads: Array<{
      id: string;
      name: string;
      orgRole: string;
      branchId: string;
      cityId: string;
      stateId: string;
      countryId: string;
    }>;
    salesManagers: Array<{
      id: string;
      name: string;
      orgRole: string;
      branchId: string;
      cityId: string;
      stateId: string;
      countryId: string;
    }>;
  };
};

export type LeaveRow = {
  id: string;
  status: string;
  reason: string;
  startDate: string;
  endDate: string;
  employee: { id: string; name: string; employeeCode: string } | null;
  leaveType: { id: string; name: string } | null;
};

export type AttendanceRow = {
  id: string;
  dateKey: string;
  clockInAt: string;
  clockOutAt: string | null;
  employee: { id: string; name: string; employeeCode: string } | null;
};

export function fetchSummary() {
  return request<{
    employees: number;
    leads: number;
    pendingLeaves: number;
    branches: number;
    dueReminders: number;
    accessScope?: string;
  }>(API_ROUTES.DASHBOARD_SUMMARY);
}

export function fetchC2cDashboard(params: Record<string, string> = {}) {
  const query = new URLSearchParams(params).toString();
  return request<C2cDashboard>(`${API_ROUTES.C2C_DASHBOARD}${query ? `?${query}` : ''}`);
}

export function fetchLocationTree() {
  return request<LocationCountry[]>(API_ROUTES.LOCATIONS_TREE);
}

export function createCountry(input: { name: string; code: string }) {
  return request(API_ROUTES.LOCATIONS_COUNTRIES, { method: 'POST', body: JSON.stringify(input) });
}

export function createState(input: { countryId: string; name: string; code: string }) {
  return request(API_ROUTES.LOCATIONS_STATES, { method: 'POST', body: JSON.stringify(input) });
}

export function createCity(input: { stateId: string; name: string }) {
  return request(API_ROUTES.LOCATIONS_CITIES, { method: 'POST', body: JSON.stringify(input) });
}

export function fetchBranches() {
  return request<Branch[]>(API_ROUTES.BRANCHES);
}

export function createBranch(input: { cityId: string; name: string; code: string; address?: string }) {
  return request(API_ROUTES.BRANCHES, { method: 'POST', body: JSON.stringify(input) });
}

export function fetchDepartments() {
  return request<NamedRef[]>(API_ROUTES.HRM_DEPARTMENTS);
}

export function createDepartment(input: { name: string; code: string }) {
  return request(API_ROUTES.HRM_DEPARTMENTS, { method: 'POST', body: JSON.stringify(input) });
}

export function fetchDesignations() {
  return request<NamedRef[]>(API_ROUTES.HRM_DESIGNATIONS);
}

export function createDesignation(input: { name: string; code: string }) {
  return request(API_ROUTES.HRM_DESIGNATIONS, { method: 'POST', body: JSON.stringify(input) });
}

export function fetchEmployees(params: Record<string, string> = {}) {
  const query = new URLSearchParams(params).toString();
  return request<Employee[]>(`${API_ROUTES.HRM_EMPLOYEES}${query ? `?${query}` : ''}`);
}

export function createEmployee(input: Record<string, unknown>) {
  return request(API_ROUTES.HRM_EMPLOYEES, { method: 'POST', body: JSON.stringify(input) });
}

export function deactivateEmployee(id: string) {
  return request(`${API_ROUTES.HRM_EMPLOYEES}/${id}/deactivate`, { method: 'POST' });
}

export function fetchLeaveTypes() {
  return request<Array<{ id: string; name: string; daysAllowed: number }>>(API_ROUTES.HRM_LEAVE_TYPES);
}

export function createLeaveType(input: { name: string; daysAllowed: number }) {
  return request(API_ROUTES.HRM_LEAVE_TYPES, { method: 'POST', body: JSON.stringify(input) });
}

export function fetchLeaves(params: Record<string, string> = {}) {
  const query = new URLSearchParams(params).toString();
  return request<LeaveRow[]>(`${API_ROUTES.HRM_LEAVES}${query ? `?${query}` : ''}`);
}

export function createLeave(input: Record<string, unknown>) {
  return request(API_ROUTES.HRM_LEAVES, { method: 'POST', body: JSON.stringify(input) });
}

export function decideLeave(id: string, action: 'approve' | 'reject') {
  return request(`${API_ROUTES.HRM_LEAVES}/${id}/${action}`, { method: 'POST' });
}

export function fetchAttendance() {
  return request<AttendanceRow[]>(API_ROUTES.HRM_ATTENDANCE);
}

export function clockAttendance(employeeId: string, action: 'clock-in' | 'clock-out') {
  return request(`${API_ROUTES.HRM_ATTENDANCE}/${action}`, {
    method: 'POST',
    body: JSON.stringify({ employeeId }),
  });
}

export type WorkInfoRow = {
  id: string;
  employeeCode: string;
  name: string;
  email: string;
  phone: string;
  orgRole: string;
  branch: NamedRef | null;
  joiningDate?: string | null;
  basicSalary: number;
  hra: number;
  allowances: number;
  deductions: number;
  grossSalary: number;
  netSalary: number;
  leaveRequests: number;
};

export type WorkInfoDetail = {
  id: string;
  employeeCode: string;
  name: string;
  email: string;
  phone: string;
  gender: string;
  address: string;
  orgRole: string;
  status: string;
  joiningDate?: string | null;
  dateOfBirth?: string | null;
  branch: NamedRef | null;
  department: NamedRef | null;
  designation: NamedRef | null;
  manager: { id: string; name: string } | null;
  supervisor: { id: string; name: string } | null;
  basicSalary: number;
  hra: number;
  allowances: number;
  deductions: number;
  grossSalary: number;
  netSalary: number;
  workHistory: Array<{
    id: string;
    eventType: string;
    title: string;
    detail: string;
    fromDate: string;
    toDate: string | null;
    orgRole: string;
    branch: NamedRef | null;
    designation: NamedRef | null;
  }>;
  payslips: Array<{
    id: string;
    periodKey: string;
    status: string;
    basicSalary: number;
    hra: number;
    allowances: number;
    deductions: number;
    netPay: number;
    paidAt: string | null;
  }>;
  leaves: Array<{
    id: string;
    leaveType: string;
    startDate: string;
    endDate: string;
    reason: string;
    status: string;
  }>;
  attendance: Array<{
    id: string;
    dateKey: string;
    clockInAt: string;
    clockOutAt: string | null;
  }>;
};

export type PayslipRow = {
  id: string;
  periodKey: string;
  status: string;
  basicSalary: number;
  hra: number;
  allowances: number;
  deductions: number;
  netPay: number;
  paidAt: string | null;
  employee: {
    id: string;
    name: string;
    employeeCode: string;
    branch: NamedRef | null;
    orgRole?: string;
  } | null;
};

export type PayslipDetail = {
  id: string;
  periodKey: string;
  status: string;
  basicSalary: number;
  hra: number;
  allowances: number;
  deductions: number;
  netPay: number;
  paidAt: string | null;
  createdAt: string | null;
  employee: {
    id: string;
    name: string;
    employeeCode: string;
    email: string;
    phone: string;
    orgRole?: string;
    branch: NamedRef | null;
    joiningDate?: string | null;
  };
};

export type PayrollSummary = {
  totals: { employees: number; monthlySalary: number; payslips: number };
  byBranch: Array<{ branch: string; employees: number; monthlySalary: number; payslipCount: number }>;
  employees: WorkInfoRow[];
};

export function fetchWorkInfo() {
  return request<WorkInfoRow[]>(API_ROUTES.HRM_WORK_INFO);
}

export function fetchWorkInfoDetail(id: string) {
  return request<WorkInfoDetail>(`${API_ROUTES.HRM_WORK_INFO}/${id}`);
}

export function fetchPayroll() {
  return request<PayrollSummary>(API_ROUTES.HRM_PAYROLL);
}

export function fetchPayslips(params: Record<string, string> = {}) {
  const query = new URLSearchParams(params).toString();
  return request<PayslipRow[]>(`${API_ROUTES.HRM_PAYSLIPS}${query ? `?${query}` : ''}`);
}

export function fetchPayslip(id: string) {
  return request<PayslipDetail>(`${API_ROUTES.HRM_PAYSLIPS}/${id}`);
}

export function fetchLeads(params: Record<string, string> = {}) {
  const query = new URLSearchParams(params).toString();
  return request<Lead[]>(`${API_ROUTES.LEADS}${query ? `?${query}` : ''}`);
}

export function createLead(input: Record<string, unknown>) {
  return request(API_ROUTES.LEADS, { method: 'POST', body: JSON.stringify(input) });
}

export function fetchLead(id: string) {
  return request<Lead>(`${API_ROUTES.LEADS}/${id}`);
}

export type RoleRecord = {
  id: string;
  name: string;
  key: string;
  description: string;
  minAge: number;
  orgRole: string;
  permissions: string[];
  employmentType: 'ANY' | 'INTERNAL' | 'CONTRACT';
  branchIds: string[];
  employeeCount: number;
};

export function fetchRoles() {
  return request<RoleRecord[]>(API_ROUTES.HRM_ROLES);
}

export function createRole(input: Record<string, unknown>) {
  return request(API_ROUTES.HRM_ROLES, { method: 'POST', body: JSON.stringify(input) });
}

export function updateRole(id: string, input: Record<string, unknown>) {
  return request<RoleRecord>(`${API_ROUTES.HRM_ROLES}/${id}`, { method: 'PATCH', body: JSON.stringify(input) });
}

export function deleteRole(id: string) {
  return request(`${API_ROUTES.HRM_ROLES}/${id}`, { method: 'DELETE' });
}

export function fetchReminders() {
  return request<Lead[]>(API_ROUTES.LEAD_REMINDERS);
}

export function completeReminder(id: string) {
  return request(`${API_ROUTES.LEADS}/${id}/reminders/complete`, { method: 'POST' });
}

export function updateBranding(input: Record<string, unknown>) {
  return request(API_ROUTES.TENANT_CURRENT, { method: 'PATCH', body: JSON.stringify(input) });
}

export function createFollowUp(
  id: string,
  input: { note: string; nextFollowUpAt?: string; reminderAt?: string; status?: string; remarks?: string },
) {
  return request(`${API_ROUTES.LEADS}/${id}/follow-ups`, { method: 'POST', body: JSON.stringify(input) });
}

export function importLeads(files: Array<{ name: string; csvText: string }>, branchId: string) {
  return request<{
    batchId: string;
    files: Array<{
      fileName: string;
      created: number;
      skipped: number;
      errors: Array<{ row: number; message: string }>;
    }>;
  }>(`${API_ROUTES.LEADS}/import`, {
    method: 'POST',
    body: JSON.stringify({ branchId, files }),
  });
}

export async function uploadImage(file: File) {
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error ?? new Error('upload.read_failed'));
    reader.readAsDataURL(file);
  });
  return request<{ url: string; fileName: string; size: number; mimeType: string }>(API_ROUTES.UPLOADS_IMAGE, {
    method: 'POST',
    body: JSON.stringify({ dataUrl, fileName: file.name }),
  });
}

export type BankRow = { id: string; name: string; code: string; logoUrl: string; status: string };

export function fetchBanks(params: Record<string, string> = {}) {
  const query = new URLSearchParams(params).toString();
  return request<BankRow[]>(`${API_ROUTES.WEBSITE_BANKS}${query ? `?${query}` : ''}`);
}

export function fetchPublicBanks(tenantSlug = 'acme-hr') {
  return request<BankRow[]>(`${API_ROUTES.WEBSITE_BANKS_PUBLIC}?tenantSlug=${encodeURIComponent(tenantSlug)}`);
}

export function createBank(input: { name: string; code: string; logoUrl?: string; status?: string }) {
  return request<BankRow>(API_ROUTES.WEBSITE_BANKS, { method: 'POST', body: JSON.stringify(input) });
}

export function updateBank(id: string, input: Partial<{ name: string; code: string; logoUrl: string; status: string }>) {
  return request<BankRow>(`${API_ROUTES.WEBSITE_BANKS}/${id}`, { method: 'PATCH', body: JSON.stringify(input) });
}

export function deleteBank(id: string) {
  return request(`${API_ROUTES.WEBSITE_BANKS}/${id}`, { method: 'DELETE' });
}

export function fetchEnquiries() {
  return request<
    Array<{
      id: string;
      name: string;
      email: string;
      phone: string;
      loanType: string;
      loanAmount: number;
      bank: NamedRef | null;
      message: string;
      status: string;
      createdAt: string | null;
    }>
  >(API_ROUTES.WEBSITE_ENQUIRIES);
}

export function createEnquiry(input: Record<string, unknown>) {
  return request(API_ROUTES.WEBSITE_ENQUIRIES, { method: 'POST', body: JSON.stringify(input) });
}

export function createPublicEnquiry(input: Record<string, unknown>) {
  return request(API_ROUTES.WEBSITE_ENQUIRIES_PUBLIC, { method: 'POST', body: JSON.stringify(input) });
}

export function fetchAnnouncements() {
  return request<
    Array<{
      id: string;
      title: string;
      body: string;
      kind: string;
      imageUrl: string;
      scope: string;
      status: string;
      createdAt: string | null;
    }>
  >(API_ROUTES.WEBSITE_ANNOUNCEMENTS);
}

export function createAnnouncement(input: Record<string, unknown>) {
  return request(API_ROUTES.WEBSITE_ANNOUNCEMENTS, { method: 'POST', body: JSON.stringify(input) });
}

export function fetchBirthdaysToday() {
  return request<{
    date: string;
    birthdays: Array<{
      id: string;
      name: string;
      employeeCode: string;
      photoUrl: string;
      wishCard: { title: string; body: string };
    }>;
  }>(API_ROUTES.WEBSITE_BIRTHDAYS);
}

// --- Company categories (Excel upload; the app reads the same endpoints) ---

export type CompanyCategory = {
  id: string;
  bankName: string;
  companyName: string;
  companyCategory: string;
  status: 'ACTIVE' | 'INACTIVE';
  updatedAt: string | null;
};

export type CompanyListResponse = {
  items: CompanyCategory[];
  total: number;
  page: number;
  pageSize: number;
};

export type CompanyImportResult = {
  received: number;
  created: number;
  updated: number;
  unchanged: number;
  duplicatesInFile: number;
  errors: Array<{ row: number; message: string }>;
  errorCount: number;
};

export function fetchCompanies(params: {
  search?: string;
  bank?: string;
  category?: string;
  page?: number;
  pageSize?: number;
}) {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== '') query.set(key, String(value));
  });
  return request<CompanyListResponse>(`${API_ROUTES.COMPANY_CATEGORIES}?${query.toString()}`);
}

export function fetchCompanyMeta() {
  return request<{ banks: string[]; categories: string[]; total: number }>(
    `${API_ROUTES.COMPANY_CATEGORIES}/meta`,
  );
}

export function createCompany(input: { bankName: string; companyName: string; companyCategory: string }) {
  return request<CompanyCategory>(API_ROUTES.COMPANY_CATEGORIES, {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export function updateCompany(
  id: string,
  input: Partial<{ bankName: string; companyName: string; companyCategory: string; status: string }>,
) {
  return request<CompanyCategory>(`${API_ROUTES.COMPANY_CATEGORIES}/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(input),
  });
}

export function deleteCompany(id: string) {
  return request(`${API_ROUTES.COMPANY_CATEGORIES}/${id}`, { method: 'DELETE' });
}

export function importCompanies(rows: Array<Record<string, unknown>>) {
  return request<CompanyImportResult>(`${API_ROUTES.COMPANY_CATEGORIES}/import`, {
    method: 'POST',
    body: JSON.stringify({ rows }),
  });
}

// --- Google reviews (submitted in the app, approved here, shown on the website) ---

export type GoogleReview = {
  id: string;
  reviewerName: string;
  rating: number;
  comment: string;
  city: string;
  loanType: string;
  reviewUrl: string;
  source: 'APP' | 'ADMIN';
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  submittedByName: string;
  createdAt: string | null;
  decidedAt: string | null;
};

export function fetchReviews(params: { status?: string; search?: string } = {}) {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value) query.set(key, value);
  });
  return request<{ items: GoogleReview[]; summary: Record<string, number> }>(
    `${API_ROUTES.REVIEWS}?${query.toString()}`,
  );
}

export function createReviewAsAdmin(input: Record<string, unknown>) {
  return request<GoogleReview>(`${API_ROUTES.REVIEWS}/admin`, {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export function updateReview(id: string, input: Record<string, unknown>) {
  return request<GoogleReview>(`${API_ROUTES.REVIEWS}/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(input),
  });
}

export function deleteReview(id: string) {
  return request(`${API_ROUTES.REVIEWS}/${id}`, { method: 'DELETE' });
}

export type PublicReview = {
  id: string;
  name: string;
  city: string;
  loan: string;
  rating: number;
  text: string;
};

/** Public website feed (no login). Approved reviews only. */
export function fetchPublicReviews(tenantSlug: string) {
  return request<{ googleReviewUrl: string; reviews: PublicReview[] }>(
    `${API_ROUTES.WEBSITE_REVIEWS_PUBLIC}?tenantSlug=${encodeURIComponent(tenantSlug)}`,
    {},
    false,
  );
}

// --- Access: Superadmin delegates permissions ---

export type AccessUser = {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  status: string;
  isSuperAdmin: boolean;
  employeeCode: string;
  orgRole: string;
  employmentType: string;
  lastLoginAt: string | null;
  permissions: string[];
  adminPanelAccess: boolean;
};

export type AccessPreview = {
  user: AccessUser;
  scope: string;
  orgRole: string;
  branch: { id: string; name: string } | null;
  appAccess: boolean;
  appModules: string[];
  adminPanelAccess: boolean;
  visibleEmployees: number;
  visibleLeads: number;
  ownLeads: number;
  capabilities: {
    changeLeadStatus: boolean;
    assignLeads: boolean;
    approveLeave: boolean;
    viewPayslips: boolean;
    manageCompanies: boolean;
  };
};

export function fetchAccessPreview(userId: string) {
  return request<AccessPreview>(`${API_ROUTES.ACCESS}/users/${userId}/preview`);
}

export function resetUserPassword(userId: string, password: string) {
  return request(`${API_ROUTES.ACCESS}/users/${userId}/reset-password`, {
    method: 'POST',
    body: JSON.stringify({ password }),
  });
}

export function setUserStatus(userId: string, status: 'ACTIVE' | 'DEACTIVATED') {
  return request<AccessUser>(`${API_ROUTES.ACCESS}/users/${userId}/status`, {
    method: 'POST',
    body: JSON.stringify({ status }),
  });
}

export type AccessOverview = {
  users: AccessUser[];
  employeesWithoutLogin: Array<{
    id: string;
    employeeCode: string;
    name: string;
    email: string;
    orgRole: string;
  }>;
  grantable: string[];
};

export function fetchAccess() {
  return request<AccessOverview>(API_ROUTES.ACCESS);
}

export function updateUserPermissions(userId: string, permissions: string[]) {
  return request<AccessUser>(`${API_ROUTES.ACCESS}/users/${userId}`, {
    method: 'PATCH',
    body: JSON.stringify({ permissions }),
  });
}

export function createEmployeeLogin(input: { employeeId: string; password: string; permissions?: string[] }) {
  return request<AccessUser>(`${API_ROUTES.ACCESS}/users`, {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

// ------------------------------------------------------------- alerts
export type AlertItem = {
  id: string;
  title: string;
  message: string;
  severity: 'INFO' | 'WARNING' | 'CRITICAL';
  createdByName: string;
  createdAt: string | null;
  expiresAt: string | null;
  read: boolean;
  audienceType?: string;
  audienceLabel?: string;
  recipientCount?: number;
  readCount?: number;
};

export function fetchMyAlerts() {
  return request<{ unread: number; items: AlertItem[] }>(API_ROUTES.ALERTS);
}

export function fetchSentAlerts() {
  return request<AlertItem[]>(`${API_ROUTES.ALERTS}/sent`);
}

export function createAlert(input: Record<string, unknown>) {
  return request<AlertItem>(API_ROUTES.ALERTS, { method: 'POST', body: JSON.stringify(input) });
}

export function markAlertRead(id: string) {
  return request(`${API_ROUTES.ALERTS}/${id}/read`, { method: 'POST' });
}

export function deleteAlert(id: string) {
  return request(`${API_ROUTES.ALERTS}/${id}`, { method: 'DELETE' });
}

// --------------------------------------------------------- loan forms
export type LoanFormRecord = {
  id: string;
  formNo: string;
  leadId: string | null;
  ownerName: string;
  ownerCode: string;
  applicantName: string;
  phone: string;
  email: string;
  city: string;
  companyName: string;
  companyCategory: string;
  monthlyIncome: number;
  loanType: string;
  bankName: string;
  amount: number;
  tenureMonths: number;
  notes: string;
  status: 'DRAFT' | 'SUBMITTED' | 'APPROVED' | 'REJECTED';
  submittedAt: string | null;
  decidedAt: string | null;
  decisionRemarks: string;
  createdAt: string | null;
};

export function fetchLoanForms(status = '') {
  return request<LoanFormRecord[]>(`${API_ROUTES.LOAN_FORMS}${status ? `?status=${status}` : ''}`);
}

export function createLoanForm(input: Record<string, unknown>) {
  return request<LoanFormRecord>(API_ROUTES.LOAN_FORMS, { method: 'POST', body: JSON.stringify(input) });
}

export function updateLoanForm(id: string, input: Record<string, unknown>) {
  return request<LoanFormRecord>(`${API_ROUTES.LOAN_FORMS}/${id}`, { method: 'PATCH', body: JSON.stringify(input) });
}

export function submitLoanForm(id: string) {
  return request<LoanFormRecord>(`${API_ROUTES.LOAN_FORMS}/${id}/submit`, { method: 'POST' });
}

export function decideLoanForm(id: string, decision: 'approve' | 'reject', remarks = '') {
  return request<LoanFormRecord>(`${API_ROUTES.LOAN_FORMS}/${id}/${decision}`, {
    method: 'POST',
    body: JSON.stringify({ remarks }),
  });
}

export function deleteLoanForm(id: string) {
  return request(`${API_ROUTES.LOAN_FORMS}/${id}`, { method: 'DELETE' });
}

// ------------------------------------------------------- offer letters
export type OfferLetterRecord = {
  id: string;
  offerNo: string;
  candidateName: string;
  candidateEmail: string;
  candidatePhone: string;
  orgRole: string;
  employmentType: string;
  designationTitle: string;
  branchId: string;
  branchName: string;
  joiningDate: string;
  basicSalary: number;
  hra: number;
  allowances: number;
  deductions: number;
  netMonthly: number;
  validUntil: string | null;
  body: string;
  status: 'DRAFT' | 'SENT' | 'ACCEPTED' | 'DECLINED' | 'REVOKED';
  sentAt: string | null;
  createdAt: string | null;
};

export function fetchOfferLetters() {
  return request<OfferLetterRecord[]>(API_ROUTES.OFFER_LETTERS);
}

export function createOfferLetter(input: Record<string, unknown>) {
  return request<OfferLetterRecord>(API_ROUTES.OFFER_LETTERS, { method: 'POST', body: JSON.stringify(input) });
}

export function offerLetterAction(id: string, action: 'send' | 'revoke' | 'respond', body?: Record<string, unknown>) {
  return request<OfferLetterRecord>(`${API_ROUTES.OFFER_LETTERS}/${id}/${action}`, {
    method: 'POST',
    body: body ? JSON.stringify(body) : undefined,
  });
}

// ------------------------------------------------------------- dialer
export type DialerQueueItem = {
  id: string;
  name: string;
  phone: string;
  status: string;
  loanType: string;
  reminderAt: string | null;
  nextFollowUpAt: string | null;
  due: boolean;
};

export type CallRecord = {
  id: string;
  leadId: string;
  leadName: string;
  employeeName: string;
  startedAt: string;
  durationSec: number;
  outcome: string;
  notes: string;
};

export type CallReport = {
  totals: { calls: number; connected: number; totalSec: number; connectRate: number };
  byEmployee: Array<{
    employeeId: string;
    name: string;
    employeeCode: string;
    calls: number;
    connected: number;
    connectRate: number;
    totalSec: number;
    avgSec: number;
  }>;
  byDay: Array<{ date: string; calls: number; connected: number }>;
};

export function fetchDialerQueue() {
  return request<{ total: number; due: number; items: DialerQueueItem[] }>(`${API_ROUTES.DIALER}/queue`);
}

export function logCall(input: Record<string, unknown>) {
  return request<CallRecord>(`${API_ROUTES.DIALER}/calls`, { method: 'POST', body: JSON.stringify(input) });
}

export function fetchCalls(params: Record<string, string> = {}) {
  const query = new URLSearchParams(params).toString();
  return request<CallRecord[]>(`${API_ROUTES.DIALER}/calls${query ? `?${query}` : ''}`);
}

export function fetchCallReport(params: Record<string, string> = {}) {
  const query = new URLSearchParams(params).toString();
  return request<CallReport>(`${API_ROUTES.DIALER}/report${query ? `?${query}` : ''}`);
}

// ----------------------------------------------------- employee app
export type AppBootstrap = {
  user: { id: string; name: string };
  employeeCode: string;
  orgRole: string;
  employmentType: string;
  branch: { id?: string; name?: string } | null;
  scope: string;
  modules: string[];
  permissions: string[];
  capabilities: Record<string, boolean>;
};

export function fetchAppBootstrap() {
  return request<AppBootstrap>(API_ROUTES.APP_BOOTSTRAP);
}

export function fetchReviewConfig() {
  return request<{ googleReviewUrl: string }>(`${API_ROUTES.REVIEWS}/config`);
}

export function fetchMyReviews() {
  return request<GoogleReview[]>(`${API_ROUTES.REVIEWS}/mine`);
}

export function submitReview(input: Record<string, unknown>) {
  return request<GoogleReview>(API_ROUTES.REVIEWS, { method: 'POST', body: JSON.stringify(input) });
}

// ------------------------------------------------------------ my team
export type TeamMember = {
  id: string;
  employeeCode: string;
  name: string;
  orgRole: string;
  employmentType: string;
  designation: string;
  branchId: string;
  branchName: string;
  phone: string;
  email: string;
  status: string;
  today: 'CLOCKED_IN' | 'CLOCKED_OUT' | 'ON_LEAVE' | 'NOT_MARKED';
  pendingLeaves: number;
  assignedLeads?: number;
  calls7d?: number;
  connected7d?: number;
  kind?: 'employee';
  areaName?: string;
  underCount?: number;
  canDrill?: boolean;
  /** This person plus everyone under them. */
  team?: TeamFigures;
};

export type TeamFigures = { assignedLeads: number; calls7d: number; connected7d: number };

export type TeamSummary = Partial<TeamFigures> & {
  total: number;
  byRole: Record<string, number>;
  clockedIn: number;
  onLeave: number;
  notMarked: number;
  pendingLeaves: number;
};

export type TeamList = {
  summary: TeamSummary;
  members: TeamMember[];
  performance: boolean;
};

export type TeamBranch = {
  kind: 'branch';
  id: string;
  name: string;
  code: string;
  cityName: string;
  stateName: string;
  manager: { id: string; name: string; employeeCode: string } | null;
  underCount: number;
  canDrill: boolean;
  summary: TeamSummary;
};

export type TeamNode = TeamMember | TeamBranch;

export type TeamCrumb = { kind: 'root' | 'employee' | 'branch'; id: string | null; name: string; orgRole?: string };

export type TeamLevel = TeamList & {
  parent: TeamCrumb;
  breadcrumb: TeamCrumb[];
  nodes: TeamNode[];
  branches: TeamBranch[];
};

type TeamBoss = { id: string; name: string; employeeCode: string; orgRole: string; canOpen?: boolean };

export type TeamMemberDetail = {
  profile: {
    id: string;
    employeeCode: string;
    name: string;
    email: string;
    phone: string;
    orgRole: string;
    employmentType: string;
    designation: string;
    branch: { id: string; name: string; code?: string } | null;
    status: string;
    joiningDate: string;
    manager: TeamBoss | null;
    supervisor: TeamBoss | null;
  };
  login: { status: string; lastLoginAt: string | null };
  attendance: Array<{ date: string; clockInAt: string; clockOutAt: string | null }>;
  leaves: Array<{ id: string; type: string; startDate: string; endDate: string; status: string; reason: string }>;
  performance: {
    leadsByStatus: Record<string, number>;
    calls7d: Record<string, { count: number; totalSec: number }>;
  } | null;
  underCount?: number;
  canDrill?: boolean;
  team?: TeamLevel;
};

export function fetchTeam(params: Record<string, string> = {}) {
  const query = new URLSearchParams(params).toString();
  return request<TeamList>(`${API_ROUTES.APP_TEAM}${query ? `?${query}` : ''}`);
}

/** One drill-down level: under a person, inside a branch, or (no target) under me. */
export function fetchTeamLevel(target: { underId?: string; branchId?: string } = {}) {
  if (target.branchId) return request<TeamLevel>(`${API_ROUTES.APP_TEAM_BRANCH}/${target.branchId}`);
  if (target.underId) return request<TeamLevel>(`${API_ROUTES.APP_TEAM_UNDER}/${target.underId}`);
  return request<TeamLevel>(API_ROUTES.APP_TEAM_HIERARCHY);
}

export function fetchTeamMember(id: string) {
  return request<TeamMemberDetail>(`${API_ROUTES.APP_TEAM}/${id}`);
}

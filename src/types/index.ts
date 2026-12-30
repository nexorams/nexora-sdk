/**
 * Nexora Developer Platform Types & Interfaces
 * Canonical definitions aligned with OpenAPI 3.1.0 specification and backend services.
 */

export type Environment = 'sandbox' | 'live' | 'TEST' | 'LIVE';

export type OrganizationType =
  | 'SCHOOL'
  | 'HOSPITAL'
  | 'HOTEL'
  | 'PHARMACY'
  | 'ENTERPRISE'
  | 'school'
  | 'hospital'
  | 'hotel'
  | 'pharmacy'
  | 'enterprise';

/** Automatic retry behaviour. Unsafe writes are only retried when they carry an Idempotency-Key. */
export interface RetryOptions {
  /** Retries after the first attempt (default 2; 0 turns retries off). */
  maxRetries?: number;
  /** First backoff step in ms (default 500); doubles each time with jitter. */
  baseDelayMs?: number;
  /** Longest single wait in ms (default 8000). */
  maxDelayMs?: number;
  /** Longest Retry-After the SDK will wait out in ms (default 30000); a longer one is returned to you as the error. */
  maxRetryAfterMs?: number;
}

export interface NexoraClientOptions {
  /** Project API key (nx_test_ / nx_live_) or Marketplace installation token (nxi_). Use `accessToken` / `getAccessToken` for installed apps. */
  apiKey?: string;
  /** Marketplace access token (nxi_…). Expires in 15 minutes; prefer `getAccessToken` so it is renewed for you. */
  accessToken?: string;
  /** Marketplace app: called before every request (and once more after an INSTALLATION_TOKEN_EXPIRED answer with `forceRefresh: true`). Use `TokenManager#getAccessToken`. */
  getAccessToken?: (options: { forceRefresh: boolean }) => string | Promise<string>;
  retry?: RetryOptions;
  environment?: 'sandbox' | 'live';
  baseUrl?: string;
  timeoutMs?: number;
  apiVersion?: string;
  organizationId?: string;
  /** Default Nexora Cloud application for `nexora.cloud.entities.*` and `nexora.resources()`. */
  applicationId?: string;
}

export interface RequestOptions {
  idempotencyKey?: string;
  /** Override the client's retry count for this call (0 = never retry). */
  maxRetries?: number;
  timeoutMs?: number;
  headers?: Record<string, string>;
  query?: Record<string, string | number | boolean | undefined | null>;
  organizationId?: string;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface PaginatedResult<T> {
  data: T[];
  pagination: Pagination;
}

export interface OwnerInfo {
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
}

export interface LocationInfo {
  country?: string;
  state?: string;
  city?: string;
  address?: string;
  timezone?: string;
}

export interface BrandingInfo {
  primaryColor?: string;
  secondaryColor?: string;
  logo?: string;
  banner?: string;
  theme?: 'light' | 'dark';
  description?: string;
}

export interface CreateOrganizationParams {
  name: string;
  type: OrganizationType;
  owner: OwnerInfo;
  country?: string;
  state?: string;
  city?: string;
  address?: string;
  timezone?: string;
  currency?: string;
  location?: LocationInfo;
  modules?: string[];
  branding?: BrandingInfo;
  [key: string]: unknown;
}

export interface UpdateOrganizationParams {
  name?: string;
  phone?: string;
  address?:
    | {
        street?: string;
        city?: string;
        state?: string;
        postalCode?: string;
        country?: string;
        [key: string]: unknown;
      }
    | string;
  primaryColor?: string;
  secondaryColor?: string;
  theme?: 'light' | 'dark' | string;
  currency?: string;
  timezone?: string;
  [key: string]: unknown;
}

export interface OrganizationDomain {
  hostname?: string;
  primary?: string;
  custom?: string | null;
}

export interface Organization {
  id: string;
  name: string;
  slug?: string;
  type: string;
  environment: string;
  status: string;
  domain?: OrganizationDomain;
  portalUrl?: string;
  owner?: OwnerInfo | null;
  totalUsers?: number;
  currency?: string;
  timezone?: string;
  address?: unknown;
  subscription?: SubscriptionInfo | null;
  createdAt?: string;
  updatedAt?: string;
  [key: string]: unknown;
}

export interface ListOrganizationsQuery {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
  type?: string;
  environment?: 'TEST' | 'LIVE' | 'sandbox' | 'live';
}

export interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: string;
  status: string;
  organizationId?: string;
  invitationExpiresAt?: string;
  createdAt?: string;
  lastLoginAt?: string;
  [key: string]: unknown;
}

export interface CreateUserParams {
  firstName: string;
  lastName: string;
  email: string;
  role: string;
  phone?: string;
  [key: string]: unknown;
}

export interface ListUsersQuery {
  role?: string;
  page?: number;
  limit?: number;
}

export interface ModuleItem {
  key: string;
  name: string;
  description?: string;
  category?: string;
  organizationTypes?: string[];
  dependencies?: string[];
  [key: string]: unknown;
}

export interface ListModulesQuery {
  organizationType?: string;
}

export interface UpdateModulesParams {
  modules: string[];
}

export interface LimitSummary {
  limit: number | null;
  used?: number;
  remaining: number | null;
  unlimited: boolean;
  overLimit?: boolean;
}

export interface PlanLimits {
  moduleCreditLimit?: number | null;
  moduleCreditUnlimited?: boolean;
  monthlyApiRequests?: number | null;
  monthlyApiRequestsUnlimited?: boolean;
  maxProjects?: number | null;
  maxWorkspaces?: number | null;
  maxLiveOrganizations?: number | null;
  maxSandboxOrganizations?: number | null;
  maxApiKeys?: number | null;
  maxWebhooks?: number | null;
  [key: string]: unknown;
}

export interface ModuleCreditSummary {
  limit: number | null;
  used: number;
  remaining: number | null;
  unlimited: boolean;
  overLimit: boolean;
}

export interface PlanItem {
  id?: string;
  name: string;
  slug?: string;
  code?: string;
  description?: string;
  organizationType?: string;
  organizationTypes?: string[];
  tier?: string;
  monthlyPrice?: number;
  yearlyPrice?: number;
  currency?: string;
  limits?: PlanLimits;
  [key: string]: unknown;
}

export interface ListPlansQuery {
  organizationType?: string;
  sector?: string;
}

export interface SubscriptionInfo {
  organizationId?: string;
  planName?: string;
  planCode?: string;
  status: string;
  trialStartsAt?: string | null;
  trialEndsAt?: string | null;
  currentPeriodStart?: string | null;
  currentPeriodEnd?: string | null;
  currency?: string;
  activeFeatures?: string[];
  limits?: PlanLimits;
  [key: string]: unknown;
}

export interface DomainDnsRecord {
  type: string;
  name: string;
  value: string;
}

export interface DomainInfo {
  id?: string;
  domain?: string;
  hostname?: string;
  subdomain?: string;
  verified?: boolean;
  status?: string;
  dnsRecords?: DomainDnsRecord[];
  verificationRecords?: DomainDnsRecord[];
  createdAt?: string;
  [key: string]: unknown;
}

export interface CreateDomainParams {
  hostname?: string;
  domain?: string;
  isPrimary?: boolean;
  [key: string]: unknown;
}

export interface DomainVerificationResult {
  verified: boolean;
  status: string;
  domain?: string;
  hostname?: string;
  message?: string;
  [key: string]: unknown;
}

export interface WebhookEndpoint {
  id: string;
  url: string;
  events: string[];
  environment?: 'TEST' | 'LIVE' | string;
  status: 'ACTIVE' | 'DISABLED' | 'active' | 'disabled' | string;
  secret?: string;
  signingSecret?: string;
  secretMasked?: string;
  secretVersion?: number;
  lastDeliveryAt?: string | null;
  lastDeliveryStatus?: string | null;
  lastDeliveryStatusCode?: number | null;
  createdAt?: string;
  updatedAt?: string;
  [key: string]: unknown;
}

export interface CreateWebhookParams {
  url: string;
  events?: string[];
  description?: string;
}

export interface UpdateWebhookParams {
  url?: string;
  events?: string[];
  description?: string;
  status?: 'ACTIVE' | 'DISABLED' | 'active' | 'disabled' | string;
  [key: string]: unknown;
}

export interface RotateSecretResult {
  secret: string;
  signingSecret?: string;
  secretVersion?: number;
  [key: string]: unknown;
}

export interface WebhookTestResult {
  success: boolean;
  deliveryId?: string;
  statusCode?: number;
  duration?: number;
  message?: string;
  [key: string]: unknown;
}

export interface WebhookDelivery {
  id: string;
  eventId?: string;
  eventType: string;
  endpointId: string;
  endpointUrl: string;
  payload?: unknown;
  attempt?: number;
  httpStatus?: number;
  statusCode?: number;
  duration?: number;
  status: 'SUCCESS' | 'DELIVERED' | 'FAILED' | 'PENDING' | 'PROCESSING' | 'RETRY_SCHEDULED' | string;
  deliveredAt?: string;
  nextRetryAt?: string | null;
  errorMessage?: string | null;
  error?: string | null;
  createdAt?: string;
  [key: string]: unknown;
}

export interface ListDeliveriesQuery {
  endpointId?: string;
  status?: 'SUCCESS' | 'DELIVERED' | 'FAILED' | 'PENDING' | 'PROCESSING' | 'RETRY_SCHEDULED' | string;
  page?: number;
  limit?: number;
}

export interface ProjectInfo {
  id: string;
  name: string;
  slug: string;
  description?: string;
  status?: 'ACTIVE' | 'SUSPENDED' | 'ARCHIVED' | string;
  environment: 'TEST' | 'LIVE' | string;
  organizationSector?: 'SCHOOL' | 'HOSPITAL' | 'HOTEL' | 'PHARMACY' | 'COMPANY' | string | null;
  createdAt?: string;
  updatedAt?: string;
  [key: string]: unknown;
}

export interface UsageSummaryQuery {
  period?: string; // Format YYYY-MM
}

export interface UsageSummary {
  period: string;
  totalRequests: number;
  successCount: number;
  clientErrorCount: number;
  serverErrorCount: number;
  avgLatencyMs: number;
  quota: {
    limit: number | null;
    used: number;
    remaining: number | null;
    unlimited: boolean;
  };
  endpoints: Record<string, number>;
  [key: string]: unknown;
}

export interface ProjectModuleItem {
  moduleCode: string;
  name: string;
  category: string;
  status: 'ACTIVE' | 'INACTIVE' | 'ARCHIVED' | string;
  isCore: boolean;
  moduleCreditsReserved: number;
  creditCost: number;
  sectors: string[];
  capabilities: string[];
  roleCapabilities?: Record<string, string[]>;
  enabledAt?: string | null;
  /** true for a foundation module of the sector (nothing to activate) */
  included?: boolean;
  [key: string]: unknown;
}

export interface ProjectCreditSummary {
  limit: number | null;
  usedCredits: number;
  remainingCredits: number | null;
  unlimited: boolean;
  isUnlimited: boolean;
  [key: string]: unknown;
}

export interface ProjectModuleActivation {
  success?: boolean;
  message?: string;
  enabledModules?: string[];
  /** true when the module is a foundation module of the sector: included on every project, nothing to activate */
  included?: boolean;
  [key: string]: unknown;
}

export interface ProjectModulesResponse {
  sector: string | null;
  environment: 'TEST' | 'LIVE' | string;
  activeModulesCount: number;
  creditsReservedInProject: number;
  accountCreditSummary: ProjectCreditSummary;
  modules: ProjectModuleItem[];
  [key: string]: unknown;
}

export interface ProjectModuleCreditsResponse {
  limit: number | null;
  usedCredits: number;
  remainingCredits: number | null;
  unlimited: boolean;
  isUnlimited: boolean;
  planCode?: string;
  planName?: string;
  [key: string]: unknown;
}

export interface DeveloperProjectDetails {
  id: string;
  name: string;
  slug: string;
  description?: string;
  status: 'ACTIVE' | 'SUSPENDED' | 'ARCHIVED' | string;
  environment: 'TEST' | 'LIVE' | string;
  organizationSector?: 'SCHOOL' | 'HOSPITAL' | 'HOTEL' | 'PHARMACY' | 'COMPANY' | string | null;
  createdAt: string;
  updatedAt: string;
  [key: string]: unknown;
}

// ── Sector Domain Interfaces ──────────────────────────────────────────────────

// School
export interface StudentItem {
  id: string;
  studentId?: string;
  firstName: string;
  lastName: string;
  email?: string;
  phone?: string;
  dateOfBirth?: string;
  gender?: string;
  admissionNo?: string;
  class?: { id: string; name: string; section?: string } | null;
  status: string;
  createdAt: string;
  [key: string]: unknown;
}

export interface ListStudentsQuery {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
  classId?: string;
}

export interface CreateStudentParams {
  firstName: string;
  lastName: string;
  email?: string;
  phone?: string;
  dateOfBirth?: string;
  gender?: string;
  classId?: string;
  admissionNo?: string;
}

export interface AttendanceRecordItem {
  id: string;
  class?: { id: string; name: string; section?: string } | null;
  date: string;
  records: Array<{ student: string; status: string; remark?: string }>;
  createdAt: string;
}

export interface ListAttendanceQuery {
  page?: number;
  limit?: number;
  classId?: string;
  date?: string;
}

export interface RecordAttendanceParams {
  classId: string;
  date?: string;
  records: Array<{ studentId?: string; student?: string; status?: string; remark?: string }>;
}

export interface SchoolClassItem {
  id: string;
  name: string;
  section?: string;
  academicYear?: string;
  capacity?: number;
  studentCount?: number;
  room?: string;
}

export interface ListSchoolClassesQuery {
  page?: number;
  limit?: number;
}

export interface CreateSchoolClassParams {
  name: string;
  section?: string;
  capacity?: number;
  academicYear?: string;
  room?: string;
}

// Hospital
export interface PatientItem {
  id: string;
  patientId?: string;
  mrn: string;
  firstName: string;
  lastName: string;
  email?: string;
  phone?: string;
  dateOfBirth?: string;
  gender?: string;
  bloodGroup?: string;
  genotype?: string;
  createdAt: string;
  [key: string]: unknown;
}

export interface ListPatientsQuery {
  page?: number;
  limit?: number;
  search?: string;
  gender?: string;
}

export interface CreatePatientParams {
  firstName: string;
  lastName: string;
  email?: string;
  phone?: string;
  dateOfBirth?: string;
  gender?: string;
  bloodGroup?: string;
  genotype?: string;
}

export interface AppointmentItem {
  id: string;
  patient?: { id: string; name: string; mrn: string } | null;
  appointmentDate: string;
  status: string;
  type?: string;
  reason?: string;
  createdAt: string;
}

export interface ListAppointmentsQuery {
  page?: number;
  limit?: number;
  status?: string;
  patientId?: string;
}

export interface CreateAppointmentParams {
  patientId: string;
  appointmentDate: string;
  type?: string;
  reason?: string;
}

export interface VitalSignItem {
  id: string;
  patientId?: string;
  patientName?: string;
  systolic?: number;
  diastolic?: number;
  heartRate?: number;
  temperature?: number;
  respiratoryRate?: number;
  spO2?: number;
  weight?: number;
  height?: number;
  recordedAt: string;
}

export interface ListVitalsQuery {
  page?: number;
  limit?: number;
  patientId?: string;
}

export interface RecordVitalsParams {
  patientId: string;
  systolic?: number;
  diastolic?: number;
  pulse?: number;
  temperature?: number;
  spO2?: number;
  respiratoryRate?: number;
  weight?: number;
  height?: number;
}

// Hotel
export interface HotelRoomItem {
  id: string;
  roomNumber: string;
  operationalStatus: string;
  roomType?: { id: string; name: string; baseRate?: number } | null;
  building?: string;
  wing?: string;
  createdAt: string;
}

export interface ListHotelRoomsQuery {
  page?: number;
  limit?: number;
  status?: string;
}

export interface ReservationItem {
  id: string;
  reservationNumber: string;
  guest?: { id: string; name: string; email?: string } | null;
  room?: { id: string; roomNumber: string } | null;
  arrivalDate: string;
  departureDate: string;
  numberOfNights: number;
  totalAmount?: number;
  currency?: string;
  status: string;
  createdAt: string;
}

/** The rooms that can be booked for the dates; the answer names the stay and every room type with its price and what is left. */
export interface HotelAvailabilityResult {
  [key: string]: unknown;
}

export interface HotelAvailabilityQuery {
  arrivalDate: string;
  departureDate: string;
  adults?: number;
  children?: number;
  roomTypeId?: string;
  promoCode?: string;
}

export interface ListReservationsQuery {
  page?: number;
  limit?: number;
  status?: string;
}

export interface CreateReservationParams {
  guestId: string;
  roomTypeId?: string;
  arrivalDate: string;
  departureDate: string;
  numberOfAdults?: number;
  totalAmount?: number;
}

export interface HotelGuestItem {
  id: string;
  firstName: string;
  lastName: string;
  email?: string;
  phone?: string;
  status?: string;
  createdAt: string;
}

// Pharmacy
export interface PharmacyProductItem {
  id: string;
  name: string;
  genericName?: string;
  brandName?: string;
  sku?: string;
  sellingPrice?: number;
  costPrice?: number;
  totalStockOnHand?: number;
  requiresPrescription?: boolean;
  isControlled?: boolean;
  status?: string;
  createdAt: string;
}

export interface ListProductsQuery {
  page?: number;
  limit?: number;
  search?: string;
}

export interface CreateProductParams {
  name: string;
  genericName?: string;
  brandName?: string;
  sellingPrice?: number;
  costPrice?: number;
  sku?: string;
  requiresPrescription?: boolean;
}

export interface PrescriptionItem {
  id: string;
  prescriptionNumber: string;
  customerName?: string;
  status: string;
  prescribedDate?: string;
  branch?: string;
  source?: string;
  itemsCount: number;
  createdAt: string;
}

export interface PharmacySaleItem {
  id: string;
  saleNumber: string;
  receiptNumber?: string;
  totalAmount: number;
  amountPaid?: number;
  amountDue?: number;
  paymentStatus: string;
  status?: string;
  branch?: string;
  createdAt: string;
}

// Company
export interface CompanyEmployeeItem {
  id: string;
  employeeId?: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  department?: string;
  jobTitle?: string;
  status: string;
  createdAt: string;
}

export interface ListEmployeesQuery {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
}

export interface CreateEmployeeParams {
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  jobTitle?: string;
  department?: string;
}

export interface CompanyAttendanceItem {
  id: string;
  employeeId?: string;
  date: string;
  checkIn?: string;
  checkOut?: string;
  status: string;
  createdAt: string;
}

export interface RecordCompanyAttendanceParams {
  employeeId: string;
  date?: string;
  checkIn?: string;
  checkOut?: string;
  status?: string;
}

export interface PayrollRunItem {
  id: string;
  runNumber?: string;
  periodStart?: string;
  periodEnd?: string;
  totalGross?: number;
  totalNet?: number;
  status: string;
  createdAt: string;
}

// ── Nexora Cloud (generic, schema-driven resources) ─────────────────────────
export interface CloudRecord<T = Record<string, unknown>> {
  id: string;
  entity: string;
  data: T;
  relations: Record<string, string[]>;
  status: 'ACTIVE' | 'ARCHIVED';
  schemaVersion: number;
  createdBy: string | null;
  updatedBy: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CloudRecordInput<T = Record<string, unknown>> {
  data?: T;
  /** Relation field key -> record id (to-one) or list of record ids (to-many). */
  relations?: Record<string, string | string[]>;
}

export interface CloudListQuery {
  page?: number;
  limit?: number;
  status?: 'ACTIVE' | 'ARCHIVED';
}

export interface CloudSchemaField {
  key: string;
  label: string;
  type: string;
  required: boolean;
  unique: boolean;
  options?: { value: string; label: string }[];
  currency?: string;
  relation?: { targetEntityKey: string; kind: string; maxRefs?: number };
  validation?: Record<string, number>;
}

export interface CloudSchema {
  applicationId: string;
  organizationId: string;
  environment: 'TEST' | 'LIVE';
  version: string | null;
  entities: { key: string; name: string; schemaVersion: number; fields: CloudSchemaField[]; actions: ('read' | 'create' | 'update' | 'archive')[] }[];
}

export interface CloudInstallationItem {
  organizationId: string;
  organizationName: string;
  applicationId: string;
  applicationName: string;
  version: string | null;
  grants: string[];
  sandbox: boolean;
}

export interface TeacherItem {
  id: string;
  teacherId?: string;
  firstName: string;
  lastName: string;
  email?: string;
  phone?: string;
  gender?: string;
  qualification?: string;
  specialization?: string[];
}

export interface ResultItem {
  id: string;
  studentId: string;
  studentName: string;
  admissionNumber: string;
  class: string;
  academicSession: string;
  term: string;
  subjects: unknown[];
  totalMarks: number;
  average: number;
  position: string;
  overallGrade: string;
  promotionStatus: string;
}

export interface SchoolPaymentItem {
  id: string;
  studentId: string;
  academicSession: string;
  term: string;
  amount: number;
  currency: string;
  reference: string;
  gateway: string;
  status: string;
  paidAt?: string;
  receiptNumber?: string;
  createdAt: string;
}

export interface ListTeachersQuery { page?: number; limit?: number }
export interface ListResultsQuery { page?: number; limit?: number; academicSession?: string; term?: string; studentId?: string }
export interface ListSchoolPaymentsQuery { page?: number; limit?: number; status?: string; academicSession?: string; term?: string }

// ── Parent Portal (school) ────────────────────────────────────────────────────
export type ParentRelationship = 'mother' | 'father' | 'guardian' | 'other';
export type ParentActivation = 'pending' | 'activated' | 'expired';
export interface ParentItem {
  id: string;
  /** Login ID the parent signs in with, e.g. BFA-PAR-0001. */
  parentId: string;
  firstName: string;
  lastName: string;
  middleName?: string;
  email: string;
  phone: string;
  alternatePhone?: string;
  address?: { street?: string; city?: string; state?: string; country?: string; zip?: string } | null;
  gender?: string;
  status: string;
  activation: ParentActivation;
  childrenCount: number;
  lastLogin?: string | null;
  createdAt: string;
}
export interface ParentStudentSelection {
  /** Student id, Student ID or admission number of the same school. */
  studentId: string;
  relationship?: ParentRelationship;
  isPrimaryGuardian?: boolean;
  isEmergencyContact?: boolean;
}
export interface CreateParentParams {
  firstName: string;
  lastName: string;
  middleName?: string;
  /** The activation link is e-mailed here. Never a password. */
  email: string;
  phone: string;
  alternatePhone?: string;
  address?: { street?: string; city?: string; state?: string; country?: string };
  gender?: 'male' | 'female' | 'other';
  students?: ParentStudentSelection[];
  /** When the e-mail already belongs to a parent of this school, link the students to that account instead of failing with PARENT_EXISTS. */
  reuseExisting?: boolean;
}
export interface CreateParentResult extends ParentItem {
  created: boolean;
  links: { created: number; skipped: { studentId: string; reason: string; linkId?: string }[] };
  invitation: { sent: boolean; expiresAt: string } | null;
}
export interface ParentLinkItem {
  id: string;
  parentId: string;
  studentId: string;
  relationship: ParentRelationship;
  isPrimaryGuardian: boolean;
  isEmergencyContact: boolean;
  status: 'ACTIVE' | 'REVOKED';
  createdAt: string;
  revokedAt?: string | null;
}
export interface ListParentsQuery { page?: number; limit?: number; search?: string; status?: 'active' | 'disabled'; activation?: ParentActivation; sort?: string }
export interface ListParentLinksQuery { page?: number; limit?: number; parentId?: string; studentId?: string; status?: 'ACTIVE' | 'REVOKED' }
export interface LinkParentStudentParams { parentId: string; studentId: string; relationship?: ParentRelationship; isPrimaryGuardian?: boolean; isEmergencyContact?: boolean; notes?: string }
/** Identify the link by `linkId`, or by `parentId` and `studentId` together. */
export interface RevokeParentLinkParams {
  linkId?: string;
  parentId?: string;
  /** Student id, Student ID or admission number. */
  studentId?: string;
  reason?: string;
}

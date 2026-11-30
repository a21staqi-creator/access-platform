export enum ServiceCategory {
  CLOUD_EDGE = 'cloud-edge',
  WEB_PLATFORM = 'web-platform',
  AI_DATA = 'ai-data',
  SECURITY_INFRA = 'security-infra',
}

export enum UserRole {
  CUSTOMER = 'customer',
  ENGINEER = 'engineer',
  ADMIN = 'admin',
}

export enum ProjectStatus {
  SUBMITTED = 'submitted',
  UNDER_REVIEW = 'under_review',
  APPROVED = 'approved',
  IN_PROGRESS = 'in_progress',
  WAITING_FOR_CUSTOMER = 'waiting_for_customer',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
}

export enum MilestoneStatus {
  COMPLETED = 'completed',
  IN_PROGRESS = 'in_progress',
  IN_REVIEW = 'in_review',
  SCHEDULED = 'scheduled',
}

export enum TicketStatus {
  OPEN = 'open',
  IN_PROGRESS = 'in_progress',
  WAITING_CUSTOMER = 'waiting_customer',
  RESOLVED = 'resolved',
}

export enum InvoiceStatus {
  PAID = 'paid',
  PENDING = 'pending',
  OVERDUE = 'overdue',
}

export interface ServiceOffering {
  id: string;
  indexLabel: string;
  slug: string;
  title: string;
  subtitle: string;
  category: ServiceCategory;
  categoryLabel: string;
  description: string;
  architectureOverview: string;
  deliverables: string[];
  typicalTimeline: string;
  startingBudget: string;
  slaSummary: string;
  architectureStack: string[];
  faqs: { question: string; answer: string }[];
  isFeatured?: boolean;
  isActive: boolean;
}

export interface PortfolioProject {
  id: string;
  slug: string;
  title: string;
  clientName: string;
  sector: string;
  year: string;
  duration: string;
  category: ServiceCategory;
  categoryLabel: string;
  summary: string;
  challenge: string;
  architecture: string;
  executionHighlights: string[];
  outcomeMetric: string;
  outcomeContext: string;
  stack: string[];
  imageUrl?: string;
  imageAlt: string;
  featuredSpan?: 'wide' | 'standard';
  isFeatured?: boolean;
}

export interface TeamDisciplineProfile {
  id: string;
  name: string;
  role: string;
  discipline: string;
  experienceYears: string;
  focusArea: string;
  initials: string;
}

export interface UserAccount {
  id: string;
  fullName: string;
  organization: string;
  email: string;
  phone: string;
  role: UserRole;
  emailVerified: boolean;
  status: 'active' | 'suspended';
  twoFactorEnabled: boolean;
  createdAt: string;
  lastActiveAt: string;
}

export interface AuthSession {
  user: UserAccount;
  mode: 'workers-session' | 'cloudflare-worker' | 'ui-preview-demo';
  sessionId: string;
  expiresAt: string;
}

export interface ActiveDeviceSession {
  id: string;
  deviceLabel: string;
  locationLabel: string;
  lastSeen: string;
  isCurrent: boolean;
}

export interface ProjectAttachment {
  id: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  r2ObjectKey: string;
  uploadedAt: string;
  uploadedBy: string;
}

export interface ProjectMilestone {
  id: string;
  code: string;
  title: string;
  phase: string;
  dueDate: string;
  progressPercent: number;
  status: MilestoneStatus;
  deliverableNote: string;
}

export interface ProjectMessage {
  id: string;
  projectId: string;
  senderName: string;
  senderRole: UserRole;
  body: string;
  sentAt: string;
}

export interface PlatformProject {
  id: string;
  code: string;
  ownerUserId: string;
  ownerName: string;
  organization: string;
  email: string;
  phone: string;
  title: string;
  serviceSlug: string;
  serviceTitle: string;
  budgetTier: string;
  timeline: string;
  requiresNda: boolean;
  requirements: string;
  leadEngineer: string;
  status: ProjectStatus;
  progressPercent: number;
  targetRelease: string;
  submittedAt: string;
  updatedAt: string;
  milestones: ProjectMilestone[];
  attachments: ProjectAttachment[];
}

export interface ProjectRequestPayload {
  fullName: string;
  organization: string;
  email: string;
  phone: string;
  title: string;
  serviceSlug: string;
  budgetTier: string;
  timeline: string;
  requiresNda: boolean;
  requirements: string;
  attachments?: Omit<ProjectAttachment, 'id' | 'uploadedAt' | 'uploadedBy'>[];
}

export interface ContactMessagePayload {
  fullName: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
}

export interface ContactMessageRecord extends ContactMessagePayload {
  id: string;
  submittedAt: string;
}

export interface PlatformNotification {
  id: string;
  title: string;
  message: string;
  category: 'project' | 'billing' | 'security' | 'system';
  createdAt: string;
  isRead: boolean;
  actionRoute?: string;
}

export interface PlatformInvoice {
  id: string;
  invoiceNumber: string;
  projectId: string;
  projectTitle: string;
  organization: string;
  title: string;
  amountToman: number;
  issuedDate: string;
  dueDate: string;
  status: InvoiceStatus;
}

export interface PaymentRecord {
  id: string;
  referenceCode: string;
  invoiceNumber: string;
  amountToman: number;
  method: string;
  paidAt: string;
  status: 'settled' | 'pending_verification';
}

export interface SupportTicket {
  id: string;
  ticketCode: string;
  ownerName: string;
  organization: string;
  projectCode?: string;
  subject: string;
  description: string;
  priority: 'normal' | 'high' | 'urgent';
  status: TicketStatus;
  updatedAt: string;
  replies: {
    id: string;
    authorName: string;
    authorRole: UserRole;
    text: string;
    createdAt: string;
  }[];
}

export interface AccountPreferences {
  emailProjectUpdates: boolean;
  emailBillingAlerts: boolean;
  securityLoginAlerts: boolean;
  weeklyDigest: boolean;
  calendarFormat: 'jalali' | 'gregorian';
  compactTables: boolean;
}

export interface SystemSettingsState {
  maintenanceMode: boolean;
  allowPublicRegistration: boolean;
  requireEmailVerification: boolean;
  maxAttachmentSizeMb: number;
  allowedMimeTypes: string[];
  r2BucketName: string;
  d1DatabaseBinding: string;
}

export type AdapterExecutionMode = 'cloudflare-worker' | 'ui-preview';

export interface ApiResponse<T> {
  ok: boolean;
  mode: AdapterExecutionMode;
  data?: T;
  error?: string;
  endpoint: string;
}

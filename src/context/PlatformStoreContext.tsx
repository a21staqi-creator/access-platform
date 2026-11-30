import { createContext, useContext, useState, type ReactNode } from 'react';
import {
  INITIAL_DEVICE_SESSIONS,
  INITIAL_INVOICES,
  INITIAL_MESSAGES,
  INITIAL_NOTIFICATIONS,
  INITIAL_PAYMENTS,
  INITIAL_PREFERENCES,
  INITIAL_PROJECTS,
  INITIAL_SYSTEM_SETTINGS,
  INITIAL_TICKETS,
  INITIAL_USERS,
  PORTFOLIO_CATALOG,
  SERVICES_CATALOG,
} from '../data/catalog';
import {
  InvoiceStatus,
  ProjectStatus,
  TicketStatus,
  UserRole,
  type AccountPreferences,
  type ActiveDeviceSession,
  type PaymentRecord,
  type PlatformInvoice,
  type PlatformNotification,
  type PlatformProject,
  type PortfolioProject,
  type ProjectAttachment,
  type ProjectMessage,
  type ServiceOffering,
  type SupportTicket,
  type SystemSettingsState,
  type UserAccount,
} from '../types/domain';

interface PlatformStoreValue {
  services: ServiceOffering[];
  portfolio: PortfolioProject[];
  users: UserAccount[];
  projects: PlatformProject[];
  messages: ProjectMessage[];
  notifications: PlatformNotification[];
  invoices: PlatformInvoice[];
  payments: PaymentRecord[];
  tickets: SupportTicket[];
  deviceSessions: ActiveDeviceSession[];
  preferences: AccountPreferences;
  systemSettings: SystemSettingsState;

  addProject: (project: PlatformProject) => void;
  updateProjectStatus: (projectId: string, status: ProjectStatus) => void;
  assignLeadEngineer: (projectId: string, leadEngineer: string) => void;
  addProjectAttachment: (projectId: string, attachment: ProjectAttachment) => void;
  sendProjectMessage: (
    projectId: string,
    senderName: string,
    senderRole: UserRole,
    body: string
  ) => void;

  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  broadcastNotification: (
    title: string,
    message: string,
    category: PlatformNotification['category']
  ) => void;

  createSupportTicket: (input: {
    ownerName: string;
    organization: string;
    projectCode?: string;
    subject: string;
    description: string;
    priority: SupportTicket['priority'];
  }) => SupportTicket;
  replySupportTicket: (
    ticketId: string,
    authorName: string,
    authorRole: UserRole,
    text: string,
    nextStatus?: TicketStatus
  ) => void;
  updateTicketStatus: (ticketId: string, status: TicketStatus) => void;

  updateUserRole: (userId: string, role: UserRole) => void;
  toggleUserStatus: (userId: string) => void;

  toggleServiceActive: (serviceId: string) => void;
  addServiceOffering: (service: ServiceOffering) => void;

  togglePortfolioFeatured: (projectId: string) => void;
  createInvoice: (input: {
    projectId: string;
    title: string;
    amountToman: number;
    dueDate: string;
  }) => void;
  updateInvoiceStatus: (invoiceId: string, status: InvoiceStatus) => void;

  revokeDeviceSession: (sessionId: string) => void;
  updatePreferences: (patch: Partial<AccountPreferences>) => void;
  updateSystemSettings: (patch: Partial<SystemSettingsState>) => void;
}

const PlatformStoreContext = createContext<PlatformStoreValue | null>(null);

export function PlatformStoreProvider({ children }: { children: ReactNode }) {
  const [services, setServices] = useState<ServiceOffering[]>(SERVICES_CATALOG);
  const [portfolio, setPortfolio] = useState<PortfolioProject[]>(PORTFOLIO_CATALOG);
  const [users, setUsers] = useState<UserAccount[]>(INITIAL_USERS);
  const [projects, setProjects] = useState<PlatformProject[]>(INITIAL_PROJECTS);
  const [messages, setMessages] = useState<ProjectMessage[]>(INITIAL_MESSAGES);
  const [notifications, setNotifications] = useState<PlatformNotification[]>(
    INITIAL_NOTIFICATIONS
  );
  const [invoices, setInvoices] = useState<PlatformInvoice[]>(INITIAL_INVOICES);
  const [payments] = useState<PaymentRecord[]>(INITIAL_PAYMENTS);
  const [tickets, setTickets] = useState<SupportTicket[]>(INITIAL_TICKETS);
  const [deviceSessions, setDeviceSessions] = useState<ActiveDeviceSession[]>(
    INITIAL_DEVICE_SESSIONS
  );
  const [preferences, setPreferences] = useState<AccountPreferences>(INITIAL_PREFERENCES);
  const [systemSettings, setSystemSettings] = useState<SystemSettingsState>(
    INITIAL_SYSTEM_SETTINGS
  );

  function addProject(project: PlatformProject) {
    setProjects((prev) => [project, ...prev]);
    setNotifications((prev) => [
      {
        id: `ntf-${Date.now()}`,
        title: `درخواست پروژه جدید: ${project.code}`,
        message: `پروژه «${project.title}» با موفقیت در سامانه ثبت شد.`,
        category: 'project',
        createdAt: 'هم‌اکنون',
        isRead: false,
        actionRoute: `/dashboard/projects/${project.id}`,
      },
      ...prev,
    ]);
  }

  function updateProjectStatus(projectId: string, status: ProjectStatus) {
    setProjects((prev) =>
      prev.map((p) => {
        if (p.id !== projectId) return p;
        const progress =
          status === ProjectStatus.COMPLETED
            ? 100
            : status === ProjectStatus.CANCELLED
              ? p.progressPercent
              : status === ProjectStatus.APPROVED && p.progressPercent < 20
                ? 20
                : p.progressPercent;
        return {
          ...p,
          status,
          progressPercent: progress,
          updatedAt: 'هم‌اکنون',
        };
      })
    );
  }

  function assignLeadEngineer(projectId: string, leadEngineer: string) {
    setProjects((prev) =>
      prev.map((p) =>
        p.id === projectId ? { ...p, leadEngineer, updatedAt: 'هم‌اکنون' } : p
      )
    );
  }

  function addProjectAttachment(projectId: string, attachment: ProjectAttachment) {
    setProjects((prev) =>
      prev.map((p) =>
        p.id === projectId
          ? { ...p, attachments: [attachment, ...p.attachments], updatedAt: 'هم‌اکنون' }
          : p
      )
    );
  }

  function sendProjectMessage(
    projectId: string,
    senderName: string,
    senderRole: UserRole,
    body: string
  ) {
    setMessages((prev) => [
      ...prev,
      {
        id: `msg-${Date.now()}`,
        projectId,
        senderName,
        senderRole,
        body,
        sentAt: 'هم‌اکنون',
      },
    ]);
  }

  function markNotificationRead(id: string) {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
    );
  }

  function markAllNotificationsRead() {
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
  }

  function broadcastNotification(
    title: string,
    message: string,
    category: PlatformNotification['category']
  ) {
    setNotifications((prev) => [
      {
        id: `ntf-${Date.now()}`,
        title,
        message,
        category,
        createdAt: 'هم‌اکنون',
        isRead: false,
      },
      ...prev,
    ]);
  }

  function createSupportTicket(input: {
    ownerName: string;
    organization: string;
    projectCode?: string;
    subject: string;
    description: string;
    priority: SupportTicket['priority'];
  }): SupportTicket {
    const code = `TCK-${Math.floor(2100 + Math.random() * 800)}`;
    const ticket: SupportTicket = {
      id: `tck-${Date.now()}`,
      ticketCode: code,
      ownerName: input.ownerName,
      organization: input.organization,
      projectCode: input.projectCode,
      subject: input.subject,
      description: input.description,
      priority: input.priority,
      status: TicketStatus.OPEN,
      updatedAt: 'هم‌اکنون',
      replies: [],
    };
    setTickets((prev) => [ticket, ...prev]);
    return ticket;
  }

  function replySupportTicket(
    ticketId: string,
    authorName: string,
    authorRole: UserRole,
    text: string,
    nextStatus?: TicketStatus
  ) {
    setTickets((prev) =>
      prev.map((t) =>
        t.id === ticketId
          ? {
              ...t,
              status: nextStatus ?? t.status,
              updatedAt: 'هم‌اکنون',
              replies: [
                ...t.replies,
                {
                  id: `rep-${Date.now()}`,
                  authorName,
                  authorRole,
                  text,
                  createdAt: 'هم‌اکنون',
                },
              ],
            }
          : t
      )
    );
  }

  function updateTicketStatus(ticketId: string, status: TicketStatus) {
    setTickets((prev) =>
      prev.map((t) =>
        t.id === ticketId ? { ...t, status, updatedAt: 'هم‌اکنون' } : t
      )
    );
  }

  function updateUserRole(userId: string, role: UserRole) {
    setUsers((prev) => prev.map((u) => (u.id === userId ? { ...u, role } : u)));
  }

  function toggleUserStatus(userId: string) {
    setUsers((prev) =>
      prev.map((u) =>
        u.id === userId
          ? { ...u, status: u.status === 'active' ? 'suspended' : 'active' }
          : u
      )
    );
  }

  function toggleServiceActive(serviceId: string) {
    setServices((prev) =>
      prev.map((s) => (s.id === serviceId ? { ...s, isActive: !s.isActive } : s))
    );
  }

  function addServiceOffering(service: ServiceOffering) {
    setServices((prev) => [...prev, service]);
  }

  function togglePortfolioFeatured(projectId: string) {
    setPortfolio((prev) =>
      prev.map((p) => (p.id === projectId ? { ...p, isFeatured: !p.isFeatured } : p))
    );
  }

  function createInvoice(input: {
    projectId: string;
    title: string;
    amountToman: number;
    dueDate: string;
  }) {
    const project = projects.find((p) => p.id === input.projectId);
    if (!project) return;
    const invoiceNumber = `INV-1404-${Math.floor(120 + Math.random() * 800)}`;
    setInvoices((prev) => [
      {
        id: `inv-${Date.now()}`,
        invoiceNumber,
        projectId: project.id,
        projectTitle: project.title,
        organization: project.organization,
        title: input.title,
        amountToman: input.amountToman,
        issuedDate: 'امروز',
        dueDate: input.dueDate,
        status: InvoiceStatus.PENDING,
      },
      ...prev,
    ]);
  }

  function updateInvoiceStatus(invoiceId: string, status: InvoiceStatus) {
    setInvoices((prev) =>
      prev.map((inv) => (inv.id === invoiceId ? { ...inv, status } : inv))
    );
  }

  function revokeDeviceSession(sessionId: string) {
    setDeviceSessions((prev) => prev.filter((s) => s.id !== sessionId));
  }

  function updatePreferences(patch: Partial<AccountPreferences>) {
    setPreferences((prev) => ({ ...prev, ...patch }));
  }

  function updateSystemSettings(patch: Partial<SystemSettingsState>) {
    setSystemSettings((prev) => ({ ...prev, ...patch }));
  }

  return (
    <PlatformStoreContext.Provider
      value={{
        services,
        portfolio,
        users,
        projects,
        messages,
        notifications,
        invoices,
        payments,
        tickets,
        deviceSessions,
        preferences,
        systemSettings,
        addProject,
        updateProjectStatus,
        assignLeadEngineer,
        addProjectAttachment,
        sendProjectMessage,
        markNotificationRead,
        markAllNotificationsRead,
        broadcastNotification,
        createSupportTicket,
        replySupportTicket,
        updateTicketStatus,
        updateUserRole,
        toggleUserStatus,
        toggleServiceActive,
        addServiceOffering,
        togglePortfolioFeatured,
        createInvoice,
        updateInvoiceStatus,
        revokeDeviceSession,
        updatePreferences,
        updateSystemSettings,
      }}
    >
      {children}
    </PlatformStoreContext.Provider>
  );
}

export function usePlatformStore() {
  const ctx = useContext(PlatformStoreContext);
  if (!ctx) {
    throw new Error('usePlatformStore must be used inside PlatformStoreProvider');
  }
  return ctx;
}

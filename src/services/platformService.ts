import {
  PORTFOLIO_CATALOG,
  SERVICES_CATALOG,
} from '../data/catalog';
import {
  ProjectStatus,
  type ApiResponse,
  type ContactMessagePayload,
  type ContactMessageRecord,
  type PlatformProject,
  type PortfolioProject,
  type ProjectRequestPayload,
  type ServiceOffering,
} from '../types/domain';
import { callWorkersApi, getAdapterMode, WORKERS_ENDPOINTS } from './apiClient';

function generateLocalReference(prefix: string): string {
  const randomDigits = Math.floor(1000 + Math.random() * 9000);
  return `${prefix}-${randomDigits}`;
}

export const platformService = {
  async listServices(): Promise<ApiResponse<ServiceOffering[]>> {
    if (getAdapterMode() === 'cloudflare-worker') {
      const remote = await callWorkersApi<ServiceOffering[]>(WORKERS_ENDPOINTS.services);
      if (remote.ok) return remote;
    }
    return {
      ok: true,
      mode: 'ui-preview',
      endpoint: WORKERS_ENDPOINTS.services,
      data: SERVICES_CATALOG,
    };
  },

  async listPortfolio(): Promise<ApiResponse<PortfolioProject[]>> {
    if (getAdapterMode() === 'cloudflare-worker') {
      const remote = await callWorkersApi<PortfolioProject[]>(WORKERS_ENDPOINTS.portfolio);
      if (remote.ok) return remote;
    }
    return {
      ok: true,
      mode: 'ui-preview',
      endpoint: WORKERS_ENDPOINTS.portfolio,
      data: PORTFOLIO_CATALOG,
    };
  },

  async submitProjectRequest(
    payload: ProjectRequestPayload,
    ownerUserId = 'usr-customer-1'
  ): Promise<ApiResponse<PlatformProject>> {
    if (getAdapterMode() === 'cloudflare-worker') {
      return callWorkersApi<PlatformProject>(WORKERS_ENDPOINTS.projectRequests, {
        method: 'POST',
        body: payload,
      });
    }

    const matchedService =
      SERVICES_CATALOG.find((s) => s.slug === payload.serviceSlug) ??
      SERVICES_CATALOG[0];
    const code = generateLocalReference('PRJ');

    const createdProject: PlatformProject = {
      id: code.toLowerCase(),
      code,
      ownerUserId,
      ownerName: payload.fullName,
      organization: payload.organization,
      email: payload.email,
      phone: payload.phone,
      title: payload.title,
      serviceSlug: matchedService.slug,
      serviceTitle: matchedService.title,
      budgetTier: payload.budgetTier,
      timeline: payload.timeline,
      requiresNda: payload.requiresNda,
      requirements: payload.requirements,
      leadEngineer: 'در انتظار تخصیص',
      status: ProjectStatus.SUBMITTED,
      progressPercent: 5,
      targetRelease: 'تعیین در جلسه معماری',
      submittedAt: 'هم‌اکنون',
      updatedAt: 'هم‌اکنون',
      milestones: [],
      attachments: (payload.attachments ?? []).map((att, index) => ({
        id: `att-local-${Date.now()}-${index}`,
        fileName: att.fileName,
        mimeType: att.mimeType,
        sizeBytes: att.sizeBytes,
        r2ObjectKey: att.r2ObjectKey,
        uploadedAt: 'هم‌اکنون',
        uploadedBy: payload.fullName,
      })),
    };

    return {
      ok: true,
      mode: 'ui-preview',
      endpoint: WORKERS_ENDPOINTS.projectRequests,
      data: createdProject,
    };
  },

  async submitContactMessage(
    payload: ContactMessagePayload
  ): Promise<ApiResponse<ContactMessageRecord>> {
    if (getAdapterMode() === 'cloudflare-worker') {
      return callWorkersApi<ContactMessageRecord>(WORKERS_ENDPOINTS.contact, {
        method: 'POST',
        body: payload,
      });
    }

    return {
      ok: true,
      mode: 'ui-preview',
      endpoint: WORKERS_ENDPOINTS.contact,
      data: {
        ...payload,
        id: crypto.randomUUID(),
        submittedAt: new Date().toISOString(),
      },
    };
  },
};

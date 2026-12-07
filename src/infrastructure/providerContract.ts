/**
 * Native ACCESS provider contract.
 *
 * This file defines the boundary between the ACCESS control plane and a VPN
 * implementation. It intentionally contains no shell-command escape hatch.
 * An adapter is unavailable for provisioning until its real implementation
 * and integration tests are registered by the server.
 */
import type { EngineId } from './engineCatalog';

export type ProviderOperation =
  | 'inspect'
  | 'health'
  | 'validate'
  | 'plan'
  | 'provision'
  | 'update'
  | 'suspend'
  | 'resume'
  | 'revoke'
  | 'usage'
  | 'export-profile';

export type ProviderOperationState = 'supported' | 'unsupported' | 'requires-approval';

export interface ProviderCapabilities {
  readonly engineId: EngineId;
  readonly implementation: string;
  readonly version: string;
  readonly supportedOs: readonly string[];
  readonly operations: Readonly<Record<ProviderOperation, ProviderOperationState>>;
  readonly usageAccounting: 'exact' | 'estimated' | 'unsupported';
  readonly profileFormats: readonly string[];
}

export interface ProviderContext {
  readonly requestId: string;
  readonly nodeId: string;
  readonly actorUserId: string;
  readonly expectedProviderVersion: string;
}

export interface ProviderError {
  readonly code:
    | 'NOT_INSTALLED'
    | 'UNSUPPORTED_VERSION'
    | 'UNSUPPORTED_OPERATION'
    | 'INVALID_INPUT'
    | 'CONFLICT'
    | 'NOT_HEALTHY'
    | 'APPROVAL_REQUIRED'
    | 'PROVIDER_FAILURE';
  readonly message: string;
  readonly retryable: boolean;
}

export type ProviderResult<T> =
  | { readonly ok: true; readonly data: T }
  | { readonly ok: false; readonly error: ProviderError };

export interface ProviderHealth {
  readonly state: 'healthy' | 'degraded' | 'stopped' | 'unknown';
  readonly checkedAt: string;
  readonly detail?: string;
}

export interface ProviderInspection {
  readonly capabilities: ProviderCapabilities;
  readonly health: ProviderHealth;
}

export interface ProviderPlan {
  readonly planId: string;
  readonly engineId: EngineId;
  readonly nodeId: string;
  readonly summary: string;
  readonly changes: readonly {
    readonly resource: string;
    readonly action: 'create' | 'update' | 'suspend' | 'resume' | 'revoke';
    readonly description: string;
  }[];
  readonly warnings: readonly string[];
  readonly expiresAt: string;
  readonly expectedProviderVersion: string;
  /** SHA-256 of the canonical, server-generated plan payload. */
  readonly fingerprint: string;
}

export interface ProviderApplyApproval {
  /** Must be loaded from ACCESS approval storage and verified server-side, never trusted from UI text. */
  readonly approvalId: string;
  readonly approvedBy: string;
  readonly approvedAt: string;
  readonly planId: string;
  readonly idempotencyKey: string;
}

export interface ProviderAdapter<TDraft = unknown, TResource = unknown> {
  readonly engineId: EngineId;

  inspect(context: ProviderContext): Promise<ProviderResult<ProviderInspection>>;
  validateDraft(
    context: ProviderContext,
    draft: TDraft,
  ): Promise<ProviderResult<{ readonly normalizedDraft: TDraft; readonly warnings: readonly string[] }>>;
  plan(
    context: ProviderContext,
    draft: TDraft,
  ): Promise<ProviderResult<ProviderPlan>>;
  apply(
    context: ProviderContext,
    plan: ProviderPlan,
    approval: ProviderApplyApproval,
  ): Promise<ProviderResult<TResource>>;
  inspectResource(
    context: ProviderContext,
    resourceId: string,
  ): Promise<ProviderResult<TResource>>;
}

/**
 * Fail closed: the API must call this before dispatching a mutating operation.
 * This structural check is not a substitute for loading approvalId from D1 and
 * verifying its stored actor, plan fingerprint, expiry and one-time-use state.
 * Approval must match the exact, unexpired plan and carry a unique idempotency key.
 */
export function validateProviderApplyApproval(
  plan: ProviderPlan,
  approval: ProviderApplyApproval | null | undefined,
  expectedActorUserId: string,
  now = Date.now(),
): ProviderError | null {
  if (!approval) {
    return {
      code: 'APPROVAL_REQUIRED',
      message: 'اجرای تغییرات نیازمند تأیید صریح مدیر است.',
      retryable: false,
    };
  }
  if (
    approval.planId !== plan.planId ||
    !plan.fingerprint.trim() ||
    !approval.approvalId.trim() ||
    !expectedActorUserId.trim() ||
    approval.approvedBy !== expectedActorUserId ||
    !approval.idempotencyKey.trim() ||
    !Number.isFinite(Date.parse(approval.approvedAt)) ||
    Date.parse(approval.approvedAt) > now ||
    !Number.isFinite(Date.parse(plan.expiresAt)) ||
    Date.parse(plan.expiresAt) <= now
  ) {
    return {
      code: 'CONFLICT',
      message: 'طرح تغییر منقضی شده یا تأیید با همان طرح مطابقت ندارد.',
      retryable: false,
    };
  }
  return null;
}

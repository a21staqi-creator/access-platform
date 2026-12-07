export type EngineId = 'xray' | 'sing-box' | 'hysteria2' | 'tuic' | 'shadowsocks';

export type EngineLifecycle = 'planned' | 'adapter-development' | 'supported';

export interface EngineDescriptor {
  id: EngineId;
  name: string;
  lifecycle: EngineLifecycle;
  description: string;
  managementMode: 'provider-adapter';
}

/**
 * Capability catalog only. This does not install, start, or configure network
 * services. An engine must not be marked "supported" until its adapter passes
 * integration, security, lifecycle, usage-accounting, and rollback tests.
 */
export const engineCatalog: readonly EngineDescriptor[] = [
  { id: 'xray', name: 'Xray', lifecycle: 'adapter-development', description: 'Primary compatibility target for the current PasarGuard-based deployment.', managementMode: 'provider-adapter' },
  { id: 'sing-box', name: 'sing-box', lifecycle: 'planned', description: 'Additional engine adapter after API and subscription compatibility validation.', managementMode: 'provider-adapter' },
  { id: 'hysteria2', name: 'Hysteria 2', lifecycle: 'planned', description: 'Optional engine integration, subject to provider and client support validation.', managementMode: 'provider-adapter' },
  { id: 'tuic', name: 'TUIC', lifecycle: 'planned', description: 'Optional engine integration, subject to provider and client support validation.', managementMode: 'provider-adapter' },
  { id: 'shadowsocks', name: 'Shadowsocks', lifecycle: 'planned', description: 'Legacy-compatible provider integration where required.', managementMode: 'provider-adapter' },
] as const;

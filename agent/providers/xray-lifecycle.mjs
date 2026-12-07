import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import net from 'node:net';
import { createHash } from 'node:crypto';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const exec = promisify(execFile);
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const TAG_RE = /^[A-Za-z0-9._-]{1,64}$/;

async function defaultRun(binary, args, timeout = 8000) {
  return exec(binary, args, {
    timeout,
    maxBuffer: 32 * 1024,
    windowsHide: true,
    shell: false,
  });
}

export function normalizeXrayApiAddress(value = '127.0.0.1:10085') {
  if (typeof value !== 'string' || value.length > 80) throw new TypeError('Invalid Xray API address');
  const ipv6 = value.match(/^\[([0-9a-f:]+)\]:(\d{1,5})$/i);
  const ipv4 = value.match(/^([0-9.]+):(\d{1,5})$/);
  const match = ipv6 ?? ipv4;
  if (!match) throw new TypeError('Xray API must bind to a loopback address');
  const host = match[1];
  const port = Number(match[2]);
  if (net.isIP(host) === 0 || !['127.0.0.1', '::1'].includes(host) || !Number.isInteger(port) || port < 1 || port > 65535) {
    throw new TypeError('Xray API must bind to 127.0.0.1 or ::1');
  }
  return host.includes(':') ? `[${host}]:${port}` : `${host}:${port}`;
}

export function validateXrayManagedInboundTag(tag) {
  if (typeof tag !== 'string' || !TAG_RE.test(tag)) throw new TypeError('Invalid ACCESS-managed Xray inbound tag');
  return tag;
}

/** Stable per-service VLESS identity. Service IDs are random UUIDs created by ACCESS. */
export function deriveXrayClientId(serviceId) {
  if (typeof serviceId !== 'string' || !UUID_RE.test(serviceId)) throw new TypeError('Invalid ACCESS service ID');
  const bytes = createHash('sha256').update('ACCESS/XRAY/VLESS/CLIENT/V1:').update(serviceId.toLowerCase()).digest().subarray(0, 16);
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = bytes.toString('hex');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

export function xrayServiceEmail(serviceId) {
  if (typeof serviceId !== 'string' || !UUID_RE.test(serviceId)) throw new TypeError('Invalid ACCESS service ID');
  return `access-${serviceId.toLowerCase()}@access.invalid`;
}

function parseJsonOutput(output) {
  const text = typeof output === 'string' ? output.trim() : '';
  if (!text || text.length > 32 * 1024) return null;
  try { return JSON.parse(text); } catch { return null; }
}

/** Detects a dedicated, operator-selected VLESS inbound using Xray's native HandlerService. */
export async function inspectXrayManagedInbound({
  binaryPath,
  apiAddress = '127.0.0.1:10085',
  inboundTag,
  runCommand = defaultRun,
} = {}) {
  if (typeof binaryPath !== 'string' || !path.isAbsolute(binaryPath)) return { state: 'binary-unavailable' };
  let address;
  let tag;
  try {
    address = normalizeXrayApiAddress(apiAddress);
    tag = validateXrayManagedInboundTag(inboundTag);
  } catch {
    return { state: 'invalid-settings' };
  }
  try {
    const result = await runCommand(binaryPath, ['api', 'lsi', `--server=${address}`], 5000);
    const parsed = parseJsonOutput(result?.stdout);
    const inbounds = Array.isArray(parsed?.inbounds) ? parsed.inbounds : [];
    const found = inbounds.find((item) => item?.tag === tag);
    if (!found) return { state: 'inbound-not-found' };
    const type = String(found?.proxySettings?.type ?? '').toLowerCase();
    if (!type.includes('vless')) return { state: 'unsupported-inbound-type' };
    return { state: 'ready', inboundTag: tag, protocol: 'vless' };
  } catch {
    return { state: 'api-unavailable' };
  }
}

/**
 * Adds one VLESS client through Xray's native HandlerService (xray api adu).
 * The only accepted protocol is VLESS and the only target is an explicitly
 * configured ACCESS-managed inbound. No config file is modified.
 */
export async function provisionXrayVlessUser({
  binaryPath,
  apiAddress = '127.0.0.1:10085',
  inboundTag,
  serviceId,
  runCommand = defaultRun,
  temp = { mkdtemp: fs.mkdtemp, writeFile: fs.writeFile, rm: fs.rm },
} = {}) {
  if (typeof binaryPath !== 'string' || !path.isAbsolute(binaryPath)) return { state: 'binary-unavailable' };
  let address;
  let tag;
  let clientId;
  let email;
  try {
    address = normalizeXrayApiAddress(apiAddress);
    tag = validateXrayManagedInboundTag(inboundTag);
    clientId = deriveXrayClientId(serviceId);
    email = xrayServiceEmail(serviceId);
  } catch {
    return { state: 'invalid-settings' };
  }

  const existing = await inspectXrayVlessUser({ binaryPath, apiAddress: address, inboundTag: tag, serviceId, runCommand });
  if (existing.state === 'present') return { state: 'already-present', email };
  if (existing.state !== 'absent') return { state: existing.state, email };

  let directory;
  try {
    directory = await temp.mkdtemp(path.join(os.tmpdir(), 'access-xray-'));
    const configPath = path.join(directory, 'client.json');
    const config = {
      inbounds: [{
        tag,
        protocol: 'vless',
        settings: {
          decryption: 'none',
          clients: [{ id: clientId, email }],
        },
      }],
    };
    await temp.writeFile(configPath, JSON.stringify(config), { encoding: 'utf8', mode: 0o600, flag: 'wx' });
    await runCommand(binaryPath, ['api', 'adu', `--server=${address}`, configPath], 8000);
    return { state: 'applied', email };
  } catch {
    return { state: 'provider-error' };
  } finally {
    if (directory) await temp.rm(directory, { recursive: true, force: true }).catch(() => {});
  }
}

/** Removes only the ACCESS-derived email from the explicitly managed inbound. */
export async function revokeXrayVlessUser({
  binaryPath,
  apiAddress = '127.0.0.1:10085',
  inboundTag,
  serviceId,
  runCommand = defaultRun,
} = {}) {
  if (typeof binaryPath !== 'string' || !path.isAbsolute(binaryPath)) return { state: 'binary-unavailable' };
  let address;
  let tag;
  let email;
  try {
    address = normalizeXrayApiAddress(apiAddress);
    tag = validateXrayManagedInboundTag(inboundTag);
    email = xrayServiceEmail(serviceId);
  } catch {
    return { state: 'invalid-settings' };
  }
  const existing = await inspectXrayVlessUser({ binaryPath, apiAddress: address, inboundTag: tag, serviceId, runCommand });
  if (existing.state === 'absent') return { state: 'already-absent', email };
  if (existing.state !== 'present') return { state: existing.state, email };
  try {
    await runCommand(binaryPath, ['api', 'rmu', `--server=${address}`, `-tag=${tag}`, email], 8000);
    const confirmed = await inspectXrayVlessUser({ binaryPath, apiAddress: address, inboundTag: tag, serviceId, runCommand });
    return confirmed.state === 'absent' ? { state: 'applied', email } : { state: 'verification-failed', email };
  } catch {
    return { state: 'provider-error' };
  }
}

/** Reads the two per-user counters; missing counters are explicitly unsupported, never treated as zero. */
export async function readXrayUserUsage({
  binaryPath,
  apiAddress = '127.0.0.1:10085',
  serviceId,
  runCommand = defaultRun,
} = {}) {
  if (typeof binaryPath !== 'string' || !path.isAbsolute(binaryPath)) return { state: 'binary-unavailable' };
  let address;
  let email;
  try {
    address = normalizeXrayApiAddress(apiAddress);
    email = xrayServiceEmail(serviceId);
  } catch {
    return { state: 'invalid-settings' };
  }
  try {
    const pattern = `user>>>${email}>>>traffic>>>`;
    const result = await runCommand(binaryPath, ['api', 'statsquery', `--server=${address}`, `-pattern=${pattern}`], 5000);
    const parsed = parseJsonOutput(result?.stdout);
    const stats = Array.isArray(parsed?.stat) ? parsed.stat : [];
    const uplink = stats.find((item) => item?.name === pattern + 'uplink');
    const downlink = stats.find((item) => item?.name === pattern + 'downlink');
    if (!uplink || !downlink || !Number.isSafeInteger(Number(uplink.value)) || !Number.isSafeInteger(Number(downlink.value))) {
      return { state: 'unsupported' };
    }
    return {
      state: 'available',
      uplinkBytes: Number(uplink.value),
      downlinkBytes: Number(downlink.value),
      totalBytes: Number(uplink.value) + Number(downlink.value),
    };
  } catch {
    return { state: 'api-unavailable' };
  }
}

import os from 'node:os';
import fs from 'node:fs/promises';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { validateXrayConfig } from './providers/xray.mjs';
import { validateSingBoxConfig } from './providers/sing-box.mjs';

const exec = promisify(execFile);
const API_BASE_URL = (process.env.ACCESS_API_URL ?? '').replace(/\/$/, '');
const NODE_ID = process.env.ACCESS_NODE_ID ?? '';
const TOKEN = process.env.ACCESS_AGENT_TOKEN ?? '';
const requestedInterval = Number(process.env.ACCESS_AGENT_INTERVAL_MS ?? 60_000);
const INTERVAL_MS = Number.isFinite(requestedInterval) ? Math.min(600_000, Math.max(30_000, requestedInterval)) : 60_000;

if (!API_BASE_URL.startsWith('https://') || !NODE_ID || !TOKEN) {
  throw new Error('ACCESS_API_URL (HTTPS), ACCESS_NODE_ID and ACCESS_AGENT_TOKEN are required.');
}

const candidates = [
  { id: 'xray', binaries: ['xray'], services: ['xray'], version: ['xray', 'version'] },
  { id: 'sing-box', binaries: ['sing-box'], services: ['sing-box'], version: ['sing-box', 'version'] },
  { id: 'openvpn', binaries: ['openvpn'], services: ['openvpn-server@server', 'openvpn'], version: ['openvpn', '--version'] },
  { id: 'wireguard', binaries: ['wg'], services: ['wg-quick@wg0'], version: ['wg', '--version'], probe: ['wg', 'show', 'interfaces'] },
  { id: 'shadowsocks', binaries: ['ss-server', 'ssserver'], services: ['shadowsocks-libev', 'shadowsocks'], version: ['ss-server', '--version'] },
  { id: 'hysteria2', binaries: ['hysteria'], services: ['hysteria-server'], version: ['hysteria', 'version'] },
  { id: 'tuic', binaries: ['tuic-server', 'tuic'], services: ['tuic-server'], version: ['tuic-server', '--version'] },
  { id: 'ipsec', binaries: ['swanctl', 'ipsec'], services: ['strongswan', 'strongswan-starter'], version: ['swanctl', '--version'] },
  { id: 'openconnect', binaries: ['ocserv'], services: ['ocserv'], version: ['ocserv', '--version'] },
];

async function executablePath(name) {
  const paths = ['/usr/bin/', '/usr/sbin/', '/usr/local/bin/', '/usr/local/sbin/', '/bin/', '/sbin/'];
  for (const prefix of paths) {
    try { await fs.access(prefix + name); return prefix + name; } catch { /* try next fixed path */ }
  }
  return null;
}

async function runFixed(command, args, timeout = 2500) {
  try {
    const { stdout, stderr } = await exec(command, args, { timeout, maxBuffer: 16 * 1024, windowsHide: true });
    return (stdout || stderr || '').trim().slice(0, 300);
  } catch { return ''; }
}

async function inspectEngine(item) {
  const binary = await Promise.all(item.binaries.map(executablePath));
  const found = binary.find(Boolean);
  if (!found) return null;
  let state = 'detected';
  let active = false;
  if (item.probe) active = Boolean(await runFixed(item.probe[0], item.probe.slice(1)));
  for (const service of item.services) {
    const status = await runFixed('/usr/bin/systemctl', ['is-active', service], 1800);
    if (status === 'active') active = true;
  }
  if (active) state = 'running';
  const version = item.version ? await runFixed(item.version[0], item.version.slice(1)) : '';
  const capabilities = [];
  if (item.id === 'xray') {
    const validation = await validateXrayConfig({ binaryPath: found });
    capabilities.push('config-validation');
    capabilities.push('config-validation:' + validation.state);
  } else if (item.id === 'sing-box') {
    const validation = await validateSingBoxConfig({ binaryPath: found });
    capabilities.push('config-validation');
    capabilities.push('config-validation:' + validation.state);
  }
  return {
    engineId: item.id,
    implementation: item.binaries.find((name, index) => binary[index]) ?? item.id,
    version: version.split('\n')[0].slice(0, 80),
    state,
    capabilities,
  };
}

async function readMetrics() {
  let memoryUsedBytes = null;
  let memoryTotalBytes = null;
  try {
    const raw = await fs.readFile('/proc/meminfo', 'utf8');
    const values = Object.fromEntries([...raw.matchAll(/^(MemTotal|MemAvailable):\s+(\d+) kB$/gm)].map((m) => [m[1], Number(m[2]) * 1024]));
    memoryTotalBytes = values.MemTotal ?? null;
    memoryUsedBytes = memoryTotalBytes !== null && values.MemAvailable !== undefined ? memoryTotalBytes - values.MemAvailable : null;
  } catch { /* non-Linux hosts report null */ }
  let diskUsedBytes = null;
  let diskTotalBytes = null;
  try {
    const stat = await fs.statfs('/');
    diskTotalBytes = Number(stat.blocks) * Number(stat.bsize);
    diskUsedBytes = (Number(stat.blocks) - Number(stat.bfree)) * Number(stat.bsize);
  } catch { /* unavailable filesystem metrics remain null */ }
  let cpuPercent = null;
  try {
    const sample = async () => {
      const first = (await fs.readFile('/proc/stat', 'utf8')).split('\n')[0].trim().split(/\s+/).slice(1).map(Number);
      return { total: first.reduce((sum, value) => sum + value, 0), idle: first[3] + (first[4] ?? 0) };
    };
    const before = await sample();
    await new Promise((resolve) => setTimeout(resolve, 300));
    const after = await sample();
    const total = after.total - before.total;
    const idle = after.idle - before.idle;
    if (total > 0) cpuPercent = Math.min(100, Math.max(0, (1 - idle / total) * 100));
  } catch { /* CPU metric is unknown on unsupported platforms */ }
  return { cpuPercent, memoryUsedBytes, memoryTotalBytes, diskUsedBytes, diskTotalBytes, uptimeSeconds: os.uptime() };
}

async function heartbeat() {
  const osRelease = await fs.readFile('/etc/os-release', 'utf8').catch(() => '');
  const prettyName = osRelease.match(/^PRETTY_NAME="?([^"\n]+)"?/m)?.[1] ?? os.type();
  const engines = (await Promise.all(candidates.map(inspectEngine))).filter(Boolean);
  const response = await fetch(`${API_BASE_URL}/api/v1/agent/nodes/${encodeURIComponent(NODE_ID)}/heartbeat`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${TOKEN}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      hostname: os.hostname(),
      osName: prettyName.slice(0, 120),
      agentVersion: '0.1.0',
      engines,
      metrics: await readMetrics(),
    }),
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) throw new Error(`Heartbeat rejected: HTTP ${response.status}`);
}

async function main() {
  await heartbeat();
  setInterval(() => { heartbeat().catch((error) => process.stderr.write(`ACCESS Agent: ${error.message}\n`)); }, INTERVAL_MS);
}
main().catch((error) => { process.stderr.write(`ACCESS Agent startup failed: ${error.message}\n`); process.exitCode = 1; });

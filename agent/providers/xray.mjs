import fs from 'node:fs/promises';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const exec = promisify(execFile);

// Deliberately fixed paths: the agent never accepts a config path from the API.
export const XRAY_CONFIG_CANDIDATES = Object.freeze([
  '/usr/local/etc/xray/config.json',
  '/etc/xray/config.json',
]);

async function defaultRun(binary, args, timeout) {
  return exec(binary, args, {
    timeout,
    maxBuffer: 16 * 1024,
    windowsHide: true,
    shell: false,
  });
}

/**
 * Performs Xray's native read-only config test. It never starts/restarts Xray,
 * writes config, changes firewall rules, or returns config contents/error text.
 */
export async function validateXrayConfig({
  binaryPath,
  configPaths = XRAY_CONFIG_CANDIDATES,
  fileAccess = (path) => fs.access(path),
  runCommand = defaultRun,
} = {}) {
  if (typeof binaryPath !== 'string' || !binaryPath.startsWith('/')) {
    return { state: 'binary-unavailable' };
  }

  let selectedPath = null;
  for (const path of configPaths) {
    try {
      await fileAccess(path);
      selectedPath = path;
      break;
    } catch {
      // Continue only through the fixed candidate list.
    }
  }

  if (!selectedPath) return { state: 'config-not-found' };

  try {
    await runCommand(binaryPath, ['run', '-test', '-config', selectedPath], 5000);
    return { state: 'valid' };
  } catch {
    // Never return stderr: Xray diagnostics can contain sensitive config values.
    return { state: 'invalid' };
  }
}

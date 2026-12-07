import fs from 'node:fs/promises';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const exec = promisify(execFile);

// Fixed conventional locations only; no config path is accepted from a remote caller.
export const SING_BOX_CONFIG_CANDIDATES = Object.freeze([
  '/etc/sing-box/config.json',
  '/usr/local/etc/sing-box/config.json',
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
 * Uses sing-box's native config checker only. It never starts/restarts the
 * service, writes files, changes networking, or returns provider diagnostics.
 */
export async function validateSingBoxConfig({
  binaryPath,
  configPaths = SING_BOX_CONFIG_CANDIDATES,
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
    await runCommand(binaryPath, ['check', '-c', selectedPath], 5000);
    return { state: 'valid' };
  } catch {
    return { state: 'invalid' };
  }
}

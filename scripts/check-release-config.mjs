import fs from 'node:fs';

const errors = [];
const warnings = [];
const wranglerPath = new URL('../wrangler.toml', import.meta.url);
const wrangler = fs.readFileSync(wranglerPath, 'utf8');

const databaseId = wrangler.match(/^database_id\s*=\s*"([^"]+)"/m)?.[1] ?? '';
if (!databaseId || databaseId.includes('REPLACE_WITH') || databaseId.length < 20) {
  errors.push('wrangler.toml must contain the real Cloudflare D1 database_id.');
}

const originsValue = wrangler.match(/^FRONTEND_ORIGINS\s*=\s*"([^"]*)"/m)?.[1] ?? '';
const origins = originsValue.split(',').map((value) => value.trim()).filter(Boolean);
if (!origins.length) errors.push('FRONTEND_ORIGINS must contain at least one exact production origin.');
for (const origin of origins) {
  try {
    const parsed = new URL(origin);
    if (parsed.protocol !== 'https:' || parsed.origin !== origin || parsed.hostname === 'localhost') {
      errors.push(`FRONTEND_ORIGINS contains a non-production or non-canonical origin: ${origin}`);
    }
  } catch {
    errors.push(`FRONTEND_ORIGINS contains an invalid URL: ${origin}`);
  }
}

const apiBase = process.env.VITE_API_BASE_URL ?? '';
if (!apiBase) errors.push('VITE_API_BASE_URL must point to the deployed ACCESS Worker API.');
else {
  try {
    const parsed = new URL(apiBase);
    if (parsed.protocol !== 'https:' || parsed.origin !== apiBase.replace(/\/$/, '')) {
      errors.push('VITE_API_BASE_URL must be an HTTPS origin without a path or trailing slash.');
    }
  } catch {
    errors.push('VITE_API_BASE_URL is not a valid URL.');
  }
}

if (/localhost|127\.0\.0\.1/.test(originsValue)) {
  errors.push('Remove local development origins from the production FRONTEND_ORIGINS list.');
}
if (/REPLACE_WITH|example\.invalid|MY_[A-Z_]+/.test(wrangler)) {
  warnings.push('Review placeholder values in the Worker configuration before release.');
}

if (errors.length) {
  process.stderr.write('ACCESS production preflight failed:\n' + errors.map((item) => '- ' + item).join('\n') + '\n');
  process.exitCode = 1;
} else {
  process.stdout.write('ACCESS production environment preflight passed. This does not certify VPN provider readiness.\n');
}
for (const warning of warnings) process.stderr.write('Warning: ' + warning + '\n');

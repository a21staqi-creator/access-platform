import { pbkdf2Sync, randomBytes, randomUUID } from 'node:crypto';
import { writeFileSync } from 'node:fs';

const email = (process.env.ACCESS_ADMIN_EMAIL ?? '').trim().toLowerCase();
const fullName = (process.env.ACCESS_ADMIN_NAME ?? '').trim();
const password = process.env.ACCESS_ADMIN_PASSWORD ?? '';

if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
  throw new Error('A valid administrator email is required.');
}
if (fullName.length < 2 || fullName.length > 120) {
  throw new Error('Administrator name must be 2–120 characters.');
}
if (password.length < 12 || password.length > 128) {
  throw new Error('Administrator password must be 12–128 characters.');
}

const iterations = 310000;
const salt = randomBytes(16);
const derived = pbkdf2Sync(password, salt, iterations, 32, 'sha256');
const passwordHash = `pbkdf2$${iterations}$${salt.toString('base64')}$${derived.toString('base64')}`;
const quote = (value) => "'" + value.replaceAll("'", "''") + "'";
const sql = `INSERT INTO users (id, full_name, email, password_hash, role, email_verified, status)
SELECT ${quote(randomUUID())}, ${quote(fullName)}, ${quote(email)}, ${quote(passwordHash)}, 'admin', 1, 'active'
WHERE NOT EXISTS (SELECT 1 FROM users WHERE role = 'admin');\n`;

writeFileSync('.access-admin-bootstrap.sql', sql, { mode: 0o600 });
process.stdout.write('One-time administrator bootstrap SQL prepared. No password or hash was printed.\n');

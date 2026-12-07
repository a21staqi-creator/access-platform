import { pbkdf2Sync, randomBytes } from 'node:crypto';
import { emitKeypressEvents } from 'node:readline';

const iterations = 310000;
let password = '';

function finish() {
  if (password.length < 12 || password.length > 128) {
    process.stderr.write('\nPassword must be 12–128 characters.\n');
    process.exit(1);
  }
  const salt = randomBytes(16);
  const derived = pbkdf2Sync(password, salt, iterations, 32, 'sha256');
  process.stdout.write('\nPBKDF2 hash (store only this hash in D1):\n');
  process.stdout.write(`pbkdf2$${iterations}$${salt.toString('base64')}$${derived.toString('base64')}\n`);
  password = '';
}

if (process.stdin.isTTY) {
  emitKeypressEvents(process.stdin);
  process.stdin.setRawMode(true);
  process.stderr.write('Enter a strong initial administrator password (hidden; press Enter): ');
  process.stdin.on('keypress', (chunk, key) => {
    if (key?.ctrl && key.name === 'c') { process.stdin.setRawMode(false); process.exit(130); }
    if (key?.return) {
      process.stdin.setRawMode(false);
      finish();
      process.exit(0);
    }
    if (key?.name === 'backspace') password = password.slice(0, -1);
    else if (chunk && !key?.ctrl && !key?.meta) password += chunk;
  });
} else {
  for await (const chunk of process.stdin) password += chunk.toString();
  finish();
}

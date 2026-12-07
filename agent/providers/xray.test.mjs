import test from 'node:test';
import assert from 'node:assert/strict';
import { validateXrayConfig, XRAY_CONFIG_CANDIDATES } from './xray.mjs';

test('Xray validator uses a fixed known config path and reports valid without leaking output', async () => {
  let invoked;
  const result = await validateXrayConfig({
    binaryPath: '/usr/bin/xray',
    fileAccess: async (path) => {
      if (path !== XRAY_CONFIG_CANDIDATES[0]) throw new Error('not found');
    },
    runCommand: async (...args) => { invoked = args; return { stdout: 'configuration ok' }; },
  });
  assert.deepEqual(result, { state: 'valid' });
  assert.deepEqual(invoked, [
    '/usr/bin/xray',
    ['run', '-test', '-config', XRAY_CONFIG_CANDIDATES[0]],
    5000,
  ]);
});

test('Xray validator reports invalid but never returns provider diagnostics', async () => {
  const result = await validateXrayConfig({
    binaryPath: '/usr/bin/xray',
    fileAccess: async () => {},
    runCommand: async () => { throw new Error('secret=should-not-escape'); },
  });
  assert.deepEqual(result, { state: 'invalid' });
  assert.equal(JSON.stringify(result).includes('should-not-escape'), false);
});

test('Xray validator reports missing config without invoking Xray', async () => {
  let invoked = false;
  const result = await validateXrayConfig({
    binaryPath: '/usr/bin/xray',
    fileAccess: async () => { throw new Error('missing'); },
    runCommand: async () => { invoked = true; },
  });
  assert.deepEqual(result, { state: 'config-not-found' });
  assert.equal(invoked, false);
});

test('Xray validator fails closed when binary path is unavailable', async () => {
  const result = await validateXrayConfig({ binaryPath: '' });
  assert.deepEqual(result, { state: 'binary-unavailable' });
});

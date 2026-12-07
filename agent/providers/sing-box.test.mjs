import test from 'node:test';
import assert from 'node:assert/strict';
import { validateSingBoxConfig, SING_BOX_CONFIG_CANDIDATES } from './sing-box.mjs';

test('sing-box validator invokes native check on a fixed config path', async () => {
  let invoked;
  const result = await validateSingBoxConfig({
    binaryPath: '/usr/bin/sing-box',
    fileAccess: async (path) => {
      if (path !== SING_BOX_CONFIG_CANDIDATES[0]) throw new Error('not found');
    },
    runCommand: async (...args) => { invoked = args; return { stdout: 'configuration ok' }; },
  });
  assert.deepEqual(result, { state: 'valid' });
  assert.deepEqual(invoked, [
    '/usr/bin/sing-box',
    ['check', '-c', SING_BOX_CONFIG_CANDIDATES[0]],
    5000,
  ]);
});

test('sing-box validator redacts invalid configuration diagnostics', async () => {
  const result = await validateSingBoxConfig({
    binaryPath: '/usr/bin/sing-box',
    fileAccess: async () => {},
    runCommand: async () => { throw new Error('private-key=must-not-leak'); },
  });
  assert.deepEqual(result, { state: 'invalid' });
  assert.equal(JSON.stringify(result).includes('must-not-leak'), false);
});

test('sing-box validator reports absent config without running the binary', async () => {
  let invoked = false;
  const result = await validateSingBoxConfig({
    binaryPath: '/usr/bin/sing-box',
    fileAccess: async () => { throw new Error('missing'); },
    runCommand: async () => { invoked = true; },
  });
  assert.deepEqual(result, { state: 'config-not-found' });
  assert.equal(invoked, false);
});

test('sing-box validator fails closed when binary is unavailable', async () => {
  assert.deepEqual(await validateSingBoxConfig({ binaryPath: '' }), { state: 'binary-unavailable' });
});

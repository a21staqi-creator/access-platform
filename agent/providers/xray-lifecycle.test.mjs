import test from 'node:test';
import assert from 'node:assert/strict';
import {
  normalizeXrayApiAddress,
  validateXrayManagedInboundTag,
  deriveXrayClientId,
  xrayServiceEmail,
  inspectXrayManagedInbound,
  inspectXrayVlessUser,
  provisionXrayVlessUser,
  revokeXrayVlessUser,
  readXrayUserUsage,
} from './xray-lifecycle.mjs';

const serviceId = 'c3f8d1c0-2d8d-4c62-9f75-14d0f2a4a111';

test('Xray API endpoint is loopback-only and inbound tags are constrained', () => {
  assert.equal(normalizeXrayApiAddress('127.0.0.1:10085'), '127.0.0.1:10085');
  assert.equal(normalizeXrayApiAddress('[::1]:10085'), '[::1]:10085');
  assert.throws(() => normalizeXrayApiAddress('0.0.0.0:10085'));
  assert.throws(() => normalizeXrayApiAddress('example.com:10085'));
  assert.throws(() => validateXrayManagedInboundTag('../other'));
});

test('service identity is stable and namespaced', () => {
  const first = deriveXrayClientId(serviceId);
  assert.equal(first, deriveXrayClientId(serviceId));
  assert.match(first, /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
  assert.equal(xrayServiceEmail(serviceId), `access-${serviceId}@access.invalid`);
  assert.throws(() => deriveXrayClientId('not-a-uuid'));
});

test('managed inbound inspection confirms only the configured VLESS tag', async () => {
  const result = await inspectXrayManagedInbound({
    binaryPath: '/usr/bin/xray',
    inboundTag: 'access-vless',
    runCommand: async (_bin, args) => {
      assert.deepEqual(args, ['api', 'lsi', '--server=127.0.0.1:10085']);
      return { stdout: JSON.stringify({ inbounds: [{ tag: 'access-vless', proxySettings: { type: 'xray.proxy.vless.inbound.Config' } }] }) };
    },
  });
  assert.deepEqual(result, { state: 'ready', inboundTag: 'access-vless', protocol: 'vless' });
});

test('inbound inspection rejects non-VLESS target', async () => {
  const result = await inspectXrayManagedInbound({
    binaryPath: '/usr/bin/xray',
    inboundTag: 'access-vless',
    runCommand: async () => ({ stdout: JSON.stringify({ inbounds: [{ tag: 'access-vless', proxySettings: { type: 'xray.proxy.vmess.inbound.Config' } }] }) }),
  });
  assert.deepEqual(result, { state: 'unsupported-inbound-type' });
});

test('provision uses native Xray API, a private temporary file, and removes it', async () => {
  let argsSeen;
  let configSeen;
  let removed = false;
  const temp = {
    mkdtemp: async () => '/tmp/access-xray-test',
    writeFile: async (file, content, options) => {
      assert.equal(file, '/tmp/access-xray-test/client.json');
      assert.equal(options.mode, 0o600);
      configSeen = JSON.parse(content);
    },
    rm: async (_dir, options) => { removed = options.recursive && options.force; },
  };
  let calls = 0;
  const result = await provisionXrayVlessUser({
    binaryPath: '/usr/bin/xray',
    inboundTag: 'access-vless',
    serviceId,
    temp,
    runCommand: async (_bin, args) => {
      calls += 1;
      if (calls === 1) return { stdout: JSON.stringify({ users: [] }) };
      argsSeen = args;
      return { stdout: 'Added 1 user(s) in total.' };
    },
  });
  assert.deepEqual(result, { state: 'applied', email: xrayServiceEmail(serviceId) });
  assert.equal(calls, 2);
  assert.equal(argsSeen[0], 'api');
  assert.equal(argsSeen[1], 'adu');
  assert.equal(argsSeen[2], '--server=127.0.0.1:10085');
  assert.equal(configSeen.inbounds[0].tag, 'access-vless');
  assert.equal(configSeen.inbounds[0].protocol, 'vless');
  assert.equal(configSeen.inbounds[0].settings.decryption, 'none');
  assert.equal(configSeen.inbounds[0].settings.clients[0].id, deriveXrayClientId(serviceId));
  assert.equal(removed, true);
});

test('revoke is restricted to the service-derived identity and inbound tag', async () => {
  let argsSeen;
  let calls = 0;
  const result = await revokeXrayVlessUser({
    binaryPath: '/usr/bin/xray',
    inboundTag: 'access-vless',
    serviceId,
    runCommand: async (_bin, args) => {
      calls += 1;
      if (calls === 1) return { stdout: JSON.stringify({ users: [{ email: xrayServiceEmail(serviceId) }] }) };
      if (calls === 3) return { stdout: JSON.stringify({ users: [] }) };
      argsSeen = args;
      return {};
    },
  });
  assert.deepEqual(result, { state: 'applied', email: xrayServiceEmail(serviceId) });
  assert.equal(calls, 3);
  assert.deepEqual(argsSeen, ['api', 'rmu', '--server=127.0.0.1:10085', '-tag=access-vless', xrayServiceEmail(serviceId)]);
});


test('user inspection returns only presence state and hides account material', async () => {
  const result = await inspectXrayVlessUser({
    binaryPath: '/usr/bin/xray',
    inboundTag: 'access-vless',
    serviceId,
    runCommand: async (_bin, args) => {
      assert.deepEqual(args, ['api', 'inbounduser', '--server=127.0.0.1:10085', '-tag=access-vless', `-email=${xrayServiceEmail(serviceId)}`]);
      return { stdout: JSON.stringify({ users: [{ email: xrayServiceEmail(serviceId), account: { id: 'never-return-this' } }] }) };
    },
  });
  assert.deepEqual(result, { state: 'present' });
  assert.equal(JSON.stringify(result).includes('never-return-this'), false);
});

test('usage does not claim zero when Xray stats are unavailable', async () => {
  const result = await readXrayUserUsage({
    binaryPath: '/usr/bin/xray',
    serviceId,
    runCommand: async () => ({ stdout: JSON.stringify({ stat: [] }) }),
  });
  assert.deepEqual(result, { state: 'unsupported' });
});

test('usage reads exact uplink and downlink counters', async () => {
  const email = xrayServiceEmail(serviceId);
  const prefix = `user>>>${email}>>>traffic>>>`;
  const result = await readXrayUserUsage({
    binaryPath: '/usr/bin/xray',
    serviceId,
    runCommand: async (_bin, args) => {
      assert.ok(args[2].startsWith('-pattern=user>>>'));
      return { stdout: JSON.stringify({ stat: [
        { name: prefix + 'uplink', value: '12' },
        { name: prefix + 'downlink', value: '30' },
      ] }) };
    },
  });
  assert.deepEqual(result, { state: 'available', uplinkBytes: 12, downlinkBytes: 30, totalBytes: 42 });
});

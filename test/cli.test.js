'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const path = require('node:path');

const cli = path.join(__dirname, '..', 'bin', 'nexora.js');

test('the nexora command explains itself and asks for a key', () => {
  const help = spawnSync(process.execPath, [cli, '--help'], { encoding: 'utf8' });
  assert.equal(help.status, 0);
  assert.match(help.stdout, /nexora apply <template>/);
  const noKey = spawnSync(process.execPath, [cli, 'templates'], { encoding: 'utf8', env: { ...process.env, NEXORA_API_KEY: '' } });
  assert.equal(noKey.status, 2);
  assert.match(noKey.stderr, /NEXORA_API_KEY/);
});

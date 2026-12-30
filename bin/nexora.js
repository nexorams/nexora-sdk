#!/usr/bin/env node
'use strict';

/**
 * nexora - command line for the Nexora Developer API.
 *
 *   NEXORA_API_KEY=nx_test_...  [NEXORA_BASE_URL=https://api.nexoragms.com/developer/v1]  [NEXORA_ORGANIZATION_ID=...]
 *
 *   nexora templates                          starter templates for a new application
 *   nexora apply <template> [--name "..."]    build a starter template (school, hospital, hotel, pharmacy, company, blank)
 *   nexora limits                             what your plan allows
 *   nexora app <applicationId> entities       list the entities of an application
 *   nexora school catalog                     what the school system offers by code
 *   nexora call <METHOD> <path> [--data '{}'] any Developer API call (path after /developer/v1)
 *
 * Building runs in test mode only (nx_test_ keys). Nothing is published from here.
 */
const { Nexora } = require('../dist/index.js');

function parse(argv) {
  const positional = []; const flags = {};
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    if (a.startsWith('--')) { const key = a.slice(2); const next = argv[i + 1]; if (next === undefined || next.startsWith('--')) flags[key] = true; else { flags[key] = next; i += 1; } } else positional.push(a);
  }
  return { positional, flags };
}

const out = (value) => process.stdout.write(`${JSON.stringify(value, null, 2)}\n`);
const usage = () => process.stdout.write(require('fs').readFileSync(__filename, 'utf8').split('*/')[0].split('\n').filter((l) => l.startsWith(' *')).map((l) => l.slice(3)).join('\n') + '\n');

async function main() {
  const { positional, flags } = parse(process.argv.slice(2));
  const [command, ...rest] = positional;
  if (!command || flags.help) return usage();
  const apiKey = process.env.NEXORA_API_KEY;
  if (!apiKey) { process.stderr.write('Set NEXORA_API_KEY (an nx_test_ key from the Developer Portal).\n'); process.exitCode = 2; return; }
  const nexora = new Nexora({ apiKey, ...(process.env.NEXORA_BASE_URL ? { baseUrl: process.env.NEXORA_BASE_URL } : {}), ...(process.env.NEXORA_ORGANIZATION_ID ? { organizationId: process.env.NEXORA_ORGANIZATION_ID } : {}) });
  const build = nexora.cloud.build;
  if (command === 'templates') return out(await build.templates());
  if (command === 'limits') return out(await build.limits());
  if (command === 'apply') {
    if (!rest[0]) throw new Error('Usage: nexora apply <template> [--name "..."]');
    return out(await build.applyTemplate(rest[0], flags.name ? { name: String(flags.name) } : {}));
  }
  if (command === 'app') {
    const [id, what = 'entities'] = rest;
    if (!id) throw new Error('Usage: nexora app <applicationId> [entities|roles|pages|forms|dashboards|reports|workflows|definition|blueprint|validate]');
    const app = build.app(id);
    if (what === 'entities') return out(await app.entities());
    if (what === 'definition') return out(await app.definition());
    if (what === 'blueprint') return out(await app.blueprint());
    if (what === 'validate') return out(await app.validate());
    return out(await app.list(what));
  }
  if (command === 'school') return out(await nexora.schoolOps.catalog());
  if (command === 'call') {
    const [method, path] = rest;
    if (!method || !path) throw new Error("Usage: nexora call <METHOD> <path> [--data '{...}']");
    const body = flags.data ? JSON.parse(String(flags.data)) : undefined;
    const m = method.toLowerCase();
    if (!['get', 'post', 'put', 'patch', 'delete'].includes(m)) throw new Error(`Unknown method ${method}`);
    const http = nexora.http || nexora._http || nexora['http'];
    if (!http) throw new Error('This SDK build does not expose its HTTP client.');
    return out(await (m === 'get' || m === 'delete' ? http[m](path) : http[m](path, body)));
  }
  throw new Error(`Unknown command '${command}'. Run nexora --help.`);
}

main().catch((error) => {
  process.stderr.write(`${error.code ? `${error.code}: ` : ''}${error.message}\n`);
  process.exitCode = 1;
});

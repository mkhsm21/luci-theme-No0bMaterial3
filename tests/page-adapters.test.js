'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');

const root = path.resolve(__dirname, '..');
const pageDirectory = path.join(root, 'less/pages');
const pageFixPath = path.join(root, 'less/page-fix.less');
const adminPath = path.join(root, 'less/admin.less');

const pageFiles = fs.readdirSync(pageDirectory)
  .filter(file => file.endsWith('.less'))
  .sort();

const pageFix = fs.readFileSync(pageFixPath, 'utf8');
const admin = fs.readFileSync(adminPath, 'utf8');

const pageImports = [...pageFix.matchAll(/@import\s+["'](pages\/[^"']+\.less)["']\s*;/g)]
  .map(match => match[1])
  .sort();

test('every page adapter exists and is imported exactly once', () => {
  const expected = pageFiles.map(file => 'pages/' + file).sort();

  assert.ok(expected.length > 0, 'page adapter directory must not be empty');
  assert.deepEqual(pageImports, expected,
    'page-fix.less imports must match the page adapter files exactly');

  for (const file of pageFiles)
    assert.ok(fs.statSync(path.join(pageDirectory, file)).size > 0, file);
});

test('page adapters are loaded after shared components and before responsive rules', () => {
  const componentImport = admin.indexOf('@import "components/widgets.less";');
  const pageFixImport = admin.indexOf('@import "page-fix.less";');
  const responsiveImport = admin.indexOf('@import "responsive.less";');

  assert.ok(componentImport >= 0, 'shared widget components must be imported');
  assert.ok(pageFixImport > componentImport, 'page adapters must follow shared components');
  assert.ok(responsiveImport > pageFixImport, 'responsive rules must follow page adapters');
});

test('core LuCI and common third-party application adapters remain present', () => {
  const required = [
    'administration', 'dashboard', 'system', 'syscontrol', 'password',
    'startup', 'flash', 'package-manager', 'interfaces', 'wireless',
    'firewall', 'dhcp', 'dns', 'routes', 'diagnostics', 'logs',
    'processes', 'realtime', 'docker', 'dockerman', 'openclash',
    'passwall', 'passwall2', 'smartdns', 'tailscale', 'easytier',
    'mwan3', 'nlbwmon', 'samba', 'ttyd'
  ];

  const available = new Set(pageFiles.map(file => file.replace(/\.less$/, '')));
  for (const page of required)
    assert.ok(available.has(page), 'missing page adapter: ' + page);
});

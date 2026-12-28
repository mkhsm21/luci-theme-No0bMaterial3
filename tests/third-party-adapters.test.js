'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');

const root = path.resolve(__dirname, '..');
const pageFix = fs.readFileSync(path.join(root, 'less/page-fix.less'), 'utf8');
const adguard = fs.readFileSync(path.join(root, 'less/pages/adguardhome.less'), 'utf8');
const nikki = fs.readFileSync(path.join(root, 'less/pages/nikki.less'), 'utf8');
const internet = fs.readFileSync(path.join(root, 'less/pages/internet-detector.less'), 'utf8');

test('AdGuard Home and Nikki adapters are imported and route-scoped', () => {
  assert.match(pageFix, /@import "pages\/adguardhome\.less";/);
  assert.match(pageFix, /@import "pages\/nikki\.less";/);
  assert.match(adguard, /body\[data-page\^="admin-services-adguardhome"\]/);
  assert.match(nikki, /body\[data-page\^="admin-services-nikki"\]/);
  assert.doesNotMatch(adguard, /(^|\n)\s*\.cbi-value-field\s*\{/);
  assert.doesNotMatch(nikki, /(^|\n)\s*textarea\s*\{/);
});

test('AdGuard Home status badges use Material 3 success and error containers', () => {
  for (const token of [
    '--md-sys-color-success-container',
    '--md-sys-color-on-success-container',
    '--md-sys-color-error-container',
    '--md-sys-color-on-error-container',
    '--md-sys-shape-corner-full'
  ])
    assert.ok(adguard.includes(token), token);
  assert.match(adguard, /success-color-high/);
  assert.match(adguard, /error-color-high/);
});

test('Nikki editor and logs use accessible local monospace controls without taking over polling', () => {
  assert.match(nikki, /--md-sys-typescale-technical-font-family/);
  assert.match(nikki, /white-space:\s*pre/);
  assert.match(nikki, /overflow:\s*auto/);
  assert.match(nikki, /focus-visible/);
  assert.doesNotMatch(nikki, /setInterval|setTimeout|poll\.add|poll\.remove|rpc\.declare|uci\.set/);
});

test('Internet Detector status uses scoped Material 3 semantic roles without changing probe behavior', () => {
  assert.match(pageFix, /@import "pages\/internet-detector\.less";/);
  assert.match(internet, /body\[data-page\^="admin-status-overview"\]/);
  assert.match(internet, /--md-sys-color-success-container/);
  assert.match(internet, /--md-sys-color-error-container/);
  assert.match(internet, /--md-sys-color-on-success-container/);
  assert.match(internet, /--md-sys-color-on-error-container/);
  assert.doesNotMatch(internet, /setInterval|setTimeout|fs\\.exec|rpc\\.declare|uci\\.set/);
});

test('Bandix Plus device actions stay visible inside the horizontally scrollable table', () => {
  const bandix = fs.readFileSync(path.join(root, 'less/pages/bandix-plus.less'), 'utf8');

  assert.match(bandix, /body\[data-page\^="admin-network-bandix_plus"\]/);
  assert.match(
    bandix,
    /\.bplus-page \.bplus-table--devices td\.bplus-device-actions\s*\{[^}]*min-width:\s*12rem;[^}]*overflow:\s*visible;[^}]*white-space:\s*nowrap;/s
  );
  assert.match(
    bandix,
    /\.bplus-page \.table-wrapper\s*\{[^}]*max-width:\s*100%;[^}]*overflow-x:\s*auto;/s
  );
});


test('Bandix Plus table layout honors intrinsic action column width', () => {
  const bandix = fs.readFileSync(path.join(root, 'less/pages/bandix-plus.less'), 'utf8');
  assert.match(
    bandix,
    /\\.bplus-page \\.bplus-table--devices\\s*\\{[^}]*table-layout:\\s*auto;/s
  );
});

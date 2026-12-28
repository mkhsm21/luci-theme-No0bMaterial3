'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');

const root = path.resolve(__dirname, '..');
const pageFix = fs.readFileSync(path.join(root, 'less/page-fix.less'), 'utf8');
const sms = fs.readFileSync(path.join(root, 'less/pages/sms-tool-js.less'), 'utf8');
const tomato = fs.readFileSync(path.join(root, 'less/pages/tomato-tunnel.less'), 'utf8');
const bandix = fs.readFileSync(path.join(root, 'less/pages/bandix-plus.less'), 'utf8');

test('SMS Tool JS adapter is route-scoped and does not change modem command behavior', () => {
  assert.match(pageFix, /@import "pages\/sms-tool-js\.less";/);
  assert.match(sms, /body\[data-page\^="admin-modem-luci-app-sms-tool-js"\]/);
  assert.match(sms, /#smsTable th/);
  assert.match(sms, /#smsTable td/);
  assert.match(sms, /--md-sys-color-surface-container/);
  assert.match(sms, /--md-sys-typescale-technical-font-family/);
  for (const forbidden of ['fs.exec', 'rpc.declare', 'uci.set', 'poll.add', 'poll.remove'])
    assert.equal(sms.includes(forbidden), false, forbidden);

  assert.ok(sms.includes('body:not([data-page^="admin-modem-luci-app-sms-tool-js"]) table:not(#smsTable) th'));
  assert.ok(sms.includes('table:not(#smsTable) td input[type="checkbox"]'));
});

test('Tomato Tunnel adapter maps native panel, status, charts and logs to Material 3 roles', () => {
  assert.match(pageFix, /@import "pages\/tomato-tunnel\.less";/);
  assert.match(tomato, /body\[data-page\^="admin-services-tomato-tunnel"\]/);
  for (const token of [
    '--md-sys-color-surface-container',
    '--md-sys-color-outline-variant',
    '--md-sys-color-primary',
    '--md-sys-color-tertiary',
    '--md-sys-color-success',
    '--md-sys-color-warning',
    '--md-sys-color-error'
  ])
    assert.ok(tomato.includes(token), token);
  assert.match(tomato, /\.tt-logbox/);
  assert.match(tomato, /\.tt-chartbox/);
  assert.doesNotMatch(tomato, /fs\.exec|rpc\.declare|poll\.add|poll\.remove|uci\.set/);
});

test('Bandix Plus overrides both add-on theme states using active No0bMaterial3 semantic tokens', () => {
  assert.match(pageFix, /@import "pages\/bandix-plus\.less";/);
  assert.match(bandix, /body\[data-page\^="admin-network-bandix_plus"\] \.bplus-page\.theme-light/);
  assert.match(bandix, /body\[data-page\^="admin-network-bandix_plus"\] \.bplus-page\.theme-dark/);
  for (const token of [
    '--md-sys-color-surface',
    '--md-sys-color-surface-container',
    '--md-sys-color-on-surface',
    '--md-sys-color-on-surface-variant',
    '--md-sys-color-primary',
    '--md-sys-color-tertiary',
    '--md-sys-color-outline-variant'
  ])
    assert.ok(bandix.includes(token), token);

  // Keep the add-on's custom theme variables tied to the active Material 3 palette.
  assert.match(bandix, /--bplus-bg:\s*var\(--md-sys-color-surface\)/);
  assert.match(bandix, /--bplus-card:\s*var\(--md-sys-color-surface-container\)/);
  assert.match(bandix, /--bplus-text:\s*var\(--md-sys-color-on-surface\)/);
  assert.match(bandix, /--bplus-sub:\s*var\(--md-sys-color-on-surface-variant\)/);
  assert.match(
    bandix,
    /\.bplus-page \.bplus-card,[\s\S]*?\.bplus-page \.bplus-panel,[\s\S]*?\.bplus-page \.bplus-section\s*\{[\s\S]*?background:\s*var\(--md-sys-color-surface-container\);[\s\S]*?color:\s*var\(--md-sys-color-on-surface\);/
  );

  // The adapter remains presentation-only and must not take over add-on behavior.
  assert.doesNotMatch(bandix, /setInterval|setTimeout|rpc\.declare|uci\.set/);
});

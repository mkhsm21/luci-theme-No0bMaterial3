'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');

const root = path.resolve(__dirname, '..');
const adapter = fs.readFileSync(
  path.join(root, 'less/pages/remote-pro.less'), 'utf8'
);
const pageFix = fs.readFileSync(
  path.join(root, 'less/page-fix.less'), 'utf8'
);

test('Remote Pro adapter is registered exactly once and scoped to its live route', () => {
  assert.equal(
    (pageFix.match(/@import "pages\/remote-pro\.less";/g) || []).length,
    1
  );
  assert.match(adapter, /body\[data-page="admin-services-remote"\]/);
  assert.match(adapter, /#remote-root/);
});

test('Remote Pro internal color variables follow Material 3 semantic roles', () => {
  for (const token of [
    '--md-sys-color-primary',
    '--md-sys-color-primary-container',
    '--md-sys-color-on-primary',
    '--md-sys-color-on-primary-container',
    '--md-sys-color-surface',
    '--md-sys-color-surface-container',
    '--md-sys-color-surface-container-low',
    '--md-sys-color-surface-container-high',
    '--md-sys-color-on-surface',
    '--md-sys-color-on-surface-variant',
    '--md-sys-color-outline',
    '--md-sys-color-outline-variant',
    '--md-sys-color-success',
    '--md-sys-color-error'
  ]) {
    assert.ok(adapter.includes(token), `missing semantic token: ${token}`);
  }

  assert.match(adapter, /--r-card-bg:\s*var\(--md-sys-color-surface-container\)/);
  assert.match(adapter, /--r-accent:\s*var\(--md-sys-color-primary\)/);
  assert.match(adapter, /--m-card:\s*var\(--md-sys-color-surface-container\)/);
});

test('Remote Pro hero, tabs, cards, form controls, logs and modal are adapted', () => {
  for (const selector of [
    '.r-hero',
    '.r-pill',
    '.r-tabs-bar',
    '.r-tab.active',
    '.r-card',
    '.r-field',
    '.r-switch',
    '.r-log-box',
    '.ra-modal-backdrop',
    '.ra-modal-card',
    '.ra-m-btn-pri',
    '.ra-m-btn-del'
  ]) {
    assert.ok(adapter.includes(selector), `missing adapter selector: ${selector}`);
  }
});

test('Remote Pro adapter includes responsive and accessibility preferences', () => {
  assert.match(adapter, /@media \(max-width: 48rem\)/);
  assert.match(adapter, /prefers-reduced-motion:\s*reduce/);
  assert.match(adapter, /forced-colors:\s*active/);
  assert.match(adapter, /:focus-visible/);
});

test('Remote Pro adapter does not take ownership of application behavior', () => {
  assert.doesNotMatch(
    adapter,
    /remote-access-core|rpc\.declare|uci\.(set|commit)|XMLHttpRequest|fetch\s*\(|setInterval|setTimeout/
  );
});

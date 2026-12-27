'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');

const root = path.resolve(__dirname, '..');
const pageFix = fs.readFileSync(path.join(root, 'less/page-fix.less'), 'utf8');
const modemdata = fs.readFileSync(path.join(root, 'less/pages/modemdata.less'), 'utf8');
const threeg = fs.readFileSync(path.join(root, 'less/pages/3ginfo-lite.less'), 'utf8');

test('modem add-on adapters are imported and scoped to their LuCI route families', () => {
  assert.match(pageFix, /@import "pages\/modemdata\.less";/);
  assert.match(pageFix, /@import "pages\/3ginfo-lite\.less";/);
  assert.match(modemdata, /body\[data-page\^="admin-modem-modemdata"\]/);
  assert.match(threeg, /body\[data-page\^="admin-modem-3ginfo-lite"\]/);
  assert.doesNotMatch(modemdata, /(^|\n)\s*table\s*\{/);
  assert.doesNotMatch(threeg, /(^|\n)\s*table\s*\{/);
});

test('modemdata uses Material 3 semantic colors without owning polling or RPC behavior', () => {
  for (const token of [
    '--md-sys-color-success-container',
    '--md-sys-color-warning-container',
    '--md-sys-color-error-container',
    '--md-sys-color-surface-container',
    '--md-sys-color-outline-variant',
    '--md-sys-typescale-technical-font-family'
  ])
    assert.ok(modemdata.includes(token), token);

  assert.match(modemdata, /html\[data-argon-mode="dark"\]/);
  assert.match(modemdata, /prefers-color-scheme:\s*dark/);
  assert.doesNotMatch(modemdata, /setInterval|setTimeout|poll\.start|poll\.stop|rpc|uci\.set/);
});

test('3ginfo-lite keeps native signal progress widgets shrinkable in narrow layouts', () => {
  assert.match(threeg, /\.cbi-progressbar\s*\{[^}]*min-width:\s*0/s);
  assert.match(threeg, /width:\s*100%/);
  assert.match(threeg, /overflow-wrap:\s*anywhere/);
  assert.doesNotMatch(threeg, /display:\s*none\s*!important|pointer-events:\s*none/);
});

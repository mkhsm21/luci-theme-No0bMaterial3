'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');

const root = path.resolve(__dirname, '..');
const pageFix = fs.readFileSync(path.join(root, 'less/page-fix.less'), 'utf8');
const wizard = fs.readFileSync(path.join(root, 'less/pages/crontab-wizard.less'), 'utf8');

test('Crontab Wizard route is covered by a dedicated scoped Material 3 adapter', () => {
  assert.match(pageFix, /@import "pages\/crontab-wizard\.less";/);
  assert.match(wizard, /admin-system-crontab-wizard/);
  assert.match(wizard, /--md-sys-color-primary-container/);
  assert.match(wizard, /--md-sys-color-secondary-container/);
  assert.match(wizard, /--md-sys-color-tertiary-container/);
  assert.match(wizard, /--md-sys-color-surface-container-low/);
  assert.match(wizard, /--md-sys-color-error-container/);
});

test('Crontab Wizard keeps native multi-select, preview and action controls usable on mobile', () => {
  assert.match(wizard, /\.cron-multiselect/);
  assert.match(wizard, /#cron_preview/);
  assert.match(wizard, /#cron_command_input/);
  assert.match(wizard, /#cron_preview_text/);
  assert.match(wizard, /\.cron-actions/);
  assert.match(wizard, /@media \(max-width:\s*48rem\)/);
  assert.doesNotMatch(wizard, /display:\s*none\s*!important|pointer-events:\s*none|fs\.write|rpc\.declare|uci\.set/);
});

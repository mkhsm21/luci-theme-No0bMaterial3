'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');

const root = path.resolve(__dirname, '..');
const read = relative => fs.readFileSync(path.join(root, relative), 'utf8');

const forms = read('less/components/forms.less');
const lists = read('less/components/lists.less');
const widgets = read('less/components/widgets.less');
const overlays = read('less/components/overlays.less');
const feedback = read('less/components/feedback.less');

test('core component borders, scrims and diagnostic surfaces use semantic Material 3 roles', () => {
  assert.ok(forms.includes('border: 0 solid var(--md-sys-color-outline-variant)'));
  assert.ok(lists.includes('border-left: thin solid var(--md-sys-color-outline-variant)'));
  assert.ok(widgets.includes('var(--md-sys-color-outline-variant)'));
  assert.ok(widgets.includes('var(--md-sys-color-scrim)'));
  assert.ok(widgets.includes('var(--md-sys-color-inverse-surface)'));
  assert.ok(widgets.includes('var(--md-sys-color-inverse-on-surface)'));
  assert.ok(overlays.includes('var(--md-sys-color-scrim)'));
  assert.ok(feedback.includes('box-shadow: var(--section-shadow)'));
});

test('legacy hard-coded palette colors are not reintroduced in the audited shared components', () => {
  const source = [forms, lists, widgets, overlays, feedback].join('\n').replace(/^\s*\/\/.*$/gm, '');
  for (const literal of [
    '#d4d4d4',
    '#6c6c6c',
    '#ccc',
    '#eee',
    '#101010',
    'rgba(50, 50, 9, 0)',
    'rgba(0, 0, 0, .56)',
    'rgba(0, 0, 0, .7)'
  ])
    assert.equal(source.includes(literal), false, literal);
});

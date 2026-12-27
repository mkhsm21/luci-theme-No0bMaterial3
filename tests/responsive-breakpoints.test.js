'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');

const root = path.resolve(__dirname, '..');
const responsive = fs.readFileSync(path.join(root, 'less/responsive.less'), 'utf8');
const navigation = fs.readFileSync(
  path.join(root, 'htdocs/luci-static/resources/menu-no0bmaterial3.js'),
  'utf8'
);

test('CSS and JavaScript share the exact 768px mobile and 769px desktop navigation boundary', () => {
  assert.ok(responsive.includes('@media screen and (max-width: 768px)'));
  assert.ok(responsive.includes('@media not all and (max-width: 768px)'));
  assert.ok(navigation.includes("window.matchMedia('(max-width: 768px)')"));
  assert.ok(navigation.includes("window.matchMedia('(min-width: 769px)').matches"));
});

test('the tablet/mobile refinements remain separate from the navigation breakpoint', () => {
  assert.ok(responsive.includes('@media screen and (max-width: 600px)'));
  assert.ok(responsive.includes('@media screen and (max-width: 1152px)'));
  assert.ok(responsive.includes('@media screen and (max-width: 1366px)'));
  assert.ok(responsive.includes('@media screen and (max-width: 1600px)'));
});

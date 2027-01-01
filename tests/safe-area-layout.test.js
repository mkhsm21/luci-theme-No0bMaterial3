'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');

const root = path.resolve(__dirname, '..');
const meta = fs.readFileSync(
  path.join(root, 'ucode/template/themes/no0bmaterial3/head_meta.ut'),
  'utf8'
);
const responsive = fs.readFileSync(path.join(root, 'less/responsive.less'), 'utf8');
const layout = fs.readFileSync(path.join(root, 'less/layout.less'), 'utf8');

test('mobile LuCI shell reserves display cutout and home-indicator safe areas', () => {
  assert.match(meta, /name="viewport" content="[^"]*viewport-fit=cover/);
  for (const inset of [
    'safe-area-inset-top',
    'safe-area-inset-bottom',
    'safe-area-inset-left',
    'safe-area-inset-right'
  ])
    assert.ok(responsive.includes(inset), inset);

  for (const inset of [
    'safe-area-inset-bottom',
    'safe-area-inset-left',
    'safe-area-inset-right'
  ])
    assert.ok(layout.includes(inset), 'footer ' + inset);
});

test('safe-area insets are confined to shell edges and do not create a global fixed/sticky layout', () => {
  assert.match(responsive, /@media screen and \(max-width: 768px\)[\s\S]*?header \.fill \.container[\s\S]*?env\(safe-area-inset-top/);
  assert.match(responsive, /\.main-left[\s\S]*?inset-block-start: 0[\s\S]*?inset-block-end: 0/);
  assert.match(responsive, /\.main-right > #maincontent > \.container[\s\S]*?margin-inline-start:/);
  assert.doesNotMatch(layout, /position:\s*sticky/);
});

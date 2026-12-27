'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');

const root = path.resolve(__dirname, '..');
const template = fs.readFileSync(
  path.join(root, 'ucode/template/themes/no0bmaterial3/login_background.ut'),
  'utf8'
);
const fallback = path.join(root, 'htdocs/luci-static/no0bmaterial3/img/background-default.svg');

test('login background has a project-owned local fallback and no unverified photo dependency', () => {
  assert.equal(fs.existsSync(fallback), true);
  assert.equal(
    fs.existsSync(path.join(root, 'htdocs/luci-static/no0bmaterial3/img/bg1.webp')),
    false
  );
  assert.equal(template.includes('bg1.webp'), false);
  assert.equal((template.match(/background-default\.svg/g) || []).length, 3);
  assert.match(fs.readFileSync(fallback, 'utf8'), /<svg[^>]+viewBox="0 0 1920 1080"/);
});

test('user-selected local images/videos and online wallpaper fallback flows remain available', () => {
  assert.ok(template.includes('imageTypes'));
  assert.ok(template.includes('videoTypes'));
  assert.ok(template.includes('fetchMedia('));
  assert.ok(template.includes('onlineBackground()'));
  assert.ok(template.includes('get_cached_url'));
  assert.ok(template.includes('localBackground.url'));
  assert.ok(template.includes('data-fallback='));
});

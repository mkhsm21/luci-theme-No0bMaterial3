'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');

const source = fs.readFileSync(
  path.join(__dirname, '..', 'tools', 'browser-qa-snapshot.js'),
  'utf8'
);

test('browser QA snapshot helper is valid JavaScript and exposes the required report fields', () => {
  assert.doesNotThrow(() => new Function(source));
  for (const field of [
    'route:',
    'appearance:',
    'palette:',
    'density:',
    'horizontalOverflowPx:',
    'unnamedFocusableCount:',
    'reducedMotion:',
    'increasedContrast:',
    'forcedColors:',
    'visibleOverflowCandidates:'
  ])
    assert.ok(source.includes(field), field);
});

test('browser QA snapshot helper never reads form control values', () => {
  assert.equal(/\\.value\\b/.test(source), false, 'form values must never be read');
});

test('browser QA snapshot helper is read-only and makes no network or storage calls', () => {
  for (const forbidden of [
    'fetch(', 'XMLHttpRequest', 'WebSocket', 'sendBeacon',
    'localStorage', 'sessionStorage', 'document.cookie',
    'setInterval(', 'setTimeout(', 'MutationObserver',
    'rpc.declare', 'uci.set', 'fs.exec'
  ])
    assert.equal(source.includes(forbidden), false, forbidden);
});

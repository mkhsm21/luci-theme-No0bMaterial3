'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');

const source = fs.readFileSync(
  path.join(__dirname, '../htdocs/luci-static/resources/no0bmaterial3/snackbar.js'),
  'utf8'
);

class FakeElement {
  constructor(tagName) {
    this.tagName = tagName.toUpperCase();
    this.attributes = {};
    this.children = [];
    this.parentNode = null;
    this.listeners = {};
    this._text = '';
    this._className = '';
    this.classList = {
      add: name => { if (!this._className.split(/\\s+/).includes(name)) this._className = (this._className + ' ' + name).trim(); },
      remove: name => { this._className = this._className.split(/\\s+/).filter(x => x && x !== name).join(' '); },
      contains: name => this._className.split(/\\s+/).includes(name)
    };
  }
  set className(value) { this._className = value; }
  get className() { return this._className; }
  set textContent(value) { this._text = String(value); this.children = []; }
  get textContent() { return this._text + this.children.map(child => child.textContent).join(''); }
  get childNodes() { return this.children; }
  get firstChild() { return this.children[0] || null; }
  setAttribute(name, value) { this.attributes[name] = String(value); }
  getAttribute(name) { return this.attributes[name]; }
  removeAttribute(name) { delete this.attributes[name]; }
  appendChild(child) { child.parentNode = this; this.children.push(child); return child; }
  removeChild(child) { const i = this.children.indexOf(child); if (i >= 0) this.children.splice(i, 1); child.parentNode = null; return child; }
  addEventListener(name, callback) { (this.listeners[name] ||= []).push(callback); }
  removeEventListener(name, callback) { this.listeners[name] = (this.listeners[name] || []).filter(fn => fn !== callback); }
  dispatch(name, extra = {}) { for (const fn of this.listeners[name] || []) fn({ target: this, relatedTarget: null, ...extra }); }
  contains(node) { while (node) { if (node === this) return true; node = node.parentNode; } return false; }
}

function harness() {
  let now = 0, nextId = 1;
  const timers = new Map();
  const document = {
    hidden: false,
    listeners: {},
    body: new FakeElement('body'),
    createElement: tag => new FakeElement(tag),
    addEventListener(name, fn) { (this.listeners[name] ||= []).push(fn); },
    removeEventListener(name, fn) { this.listeners[name] = (this.listeners[name] || []).filter(x => x !== fn); },
    dispatch(name) { for (const fn of this.listeners[name] || []) fn(); }
  };
  const window = {
    setTimeout(fn, delay) { const id = nextId++; timers.set(id, { at: now + delay, fn }); return id; },
    clearTimeout(id) { timers.delete(id); }
  };
  const FakeDate = { now: () => now };
  const advance = amount => {
    const end = now + amount;
    while (true) {
      let due = null;
      for (const [id, timer] of timers)
        if (timer.at <= end && (!due || timer.at < due.timer.at))
          due = { id, timer };
      if (!due) break;
      now = due.timer.at;
      timers.delete(due.id);
      due.timer.fn();
    }
    now = end;
  };
  new Function('window', 'document', 'Date', source)(window, document, FakeDate);
  return { api: window.No0bMaterial3Snackbar, document, advance };
}

test('Snackbar inserts message as text and announces status politely', () => {
  const state = harness();
  const result = state.api.show({ message: '<img src=x onerror=alert(1)>' });
  assert.equal(result.element.getAttribute('role'), 'status');
  assert.equal(result.element.getAttribute('aria-live'), 'polite');
  assert.equal(result.element.getAttribute('data-variant'), 'default');
  assert.equal(result.element.children.length, 1);
  assert.equal(result.element.children[0].children[0].textContent, '<img src=x onerror=alert(1)>');
  assert.equal(result.element.children[0].children[0].children.length, 0);
});

test('Snackbar error variant uses assertive announcement and action callback', async () => {
  const state = harness();
  let activated = 0;
  const result = state.api.show({
    message: 'Could not save the configuration.',
    variant: 'error',
    action: { label: 'Retry', onClick: () => { activated++; } }
  });
  assert.equal(result.element.getAttribute('role'), 'alert');
  assert.equal(result.element.getAttribute('aria-live'), 'assertive');
  const action = result.element.children[1].children[0];
  action.dispatch('click');
  await Promise.resolve();
  assert.equal(activated, 1);
  assert.equal(result.element.classList.contains('is-dismissing'), true);
});

test('Snackbar timeout pauses while hovered and resumes with remaining time', () => {
  const state = harness();
  const result = state.api.show({ message: 'Temporary status', timeout: 1000 });
  result.element.dispatch('mouseenter');
  state.advance(1500);
  assert.equal(result.element.classList.contains('is-dismissing'), false);
  result.element.dispatch('mouseleave');
  state.advance(999);
  assert.equal(result.element.classList.contains('is-dismissing'), false);
  state.advance(1);
  assert.equal(result.element.classList.contains('is-dismissing'), true);
});

test('Snackbar supports persistent notices and dismiss-all', () => {
  const state = harness();
  const a = state.api.show({ message: 'Persistent', timeout: 0 });
  const b = state.api.show({ message: 'Another persistent', timeout: 0, placement: 'top-center' });
  state.advance(60000);
  assert.equal(a.element.classList.contains('is-dismissing'), false);
  state.api.dismissAll();
  assert.equal(a.element.classList.contains('is-dismissing'), true);
  assert.equal(b.element.classList.contains('is-dismissing'), true);
});

test('Snackbar rejects unsupported placements and variants to safe defaults', () => {
  const state = harness();
  const result = state.api.show({ message: 'Fallback', variant: 'custom', placement: 'overlay' });
  assert.equal(result.element.getAttribute('data-variant'), 'default');
  assert.equal(result.element.parentNode.getAttribute('data-placement'), 'bottom-start');
});


test('Snackbar renders only actions that can navigate or invoke a callback', () => {
  const state = harness();
  const inert = state.api.show({
    message: 'Notice',
    action: { label: 'Do nothing', href: 'javascript:alert(1)' }
  });
  assert.equal(inert.element.children[1].children.length, 1);

  const navigate = state.api.show({
    message: 'Open details',
    action: { label: 'View', href: '/cgi-bin/luci/admin/status/overview' }
  });
  const anchor = navigate.element.children[1].children[0];
  assert.equal(anchor.tagName, 'A');
  assert.equal(anchor.href, '/cgi-bin/luci/admin/status/overview');
});

test('Snackbar script is loaded deferred on authenticated LuCI pages with resource fingerprinting', () => {
  const head = fs.readFileSync(path.join(__dirname, '../ucode/template/themes/no0bmaterial3/head.ut'), 'utf8');
  assert.match(head, /no0bmaterial3\/snackbar\.js/);
  assert.match(head, /<script defer src=/);
  assert.match(head, /readfile\('\/www' \+ media \+ '\/js-version', 16\)/);
});

'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');

const source = fs.readFileSync(path.join(__dirname, '../htdocs/luci-static/resources/menu-no0bmaterial3.js'), 'utf8');

function fixture() {
	function element() {
		const classes = new Set();
		return {
			attributes: {}, listeners: {}, style: {}, disabled: false, focused: false,
			classList: {
				add: name => classes.add(name),
				remove: name => classes.delete(name),
				contains: name => classes.has(name),
				toggle: (name, on) => on ? classes.add(name) : classes.delete(name)
			},
			removeAttribute(name) { delete this.attributes[name]; },
			setAttribute(name, value) { this.attributes[name] = value; },
			addEventListener(type, handler) { (this.listeners[type] ||= []).push(handler); },
			click() { for (const handler of this.listeners.click || []) handler({ currentTarget: this }); },
			focus() { document.activeElement = this; this.focused = true; }
		};
	}

	const button = element(), sidebar = element(), mask = element(), content = element();
	const railToggle = element();
	const close = element(), header = element(), mobile = element();
	mobile.matches = true;
	sidebar.contains = node => node === close;
	const firstLink = element();
	sidebar.querySelector = () => firstLink;
	const nodes = { '.sidebar-close': close, '.showSide': button, '#mainmenu': sidebar, '.darkMask': mask, '.main-right': content, '.navigation-rail-toggle': railToggle };
	const document = {
		body: element(),
		listeners: {},
		querySelectorAll: () => [header],
		querySelector: selector => nodes[selector] || null,
		addEventListener(type, handler) { (this.listeners[type] ||= []).push(handler); }
	};
	let finishLoad;
	const loaded = new Promise(resolve => { finishLoad = resolve; });
	const desktop = { get matches() { return !mobile.matches; } };
	const storage = {
		value: null,
		getItem() { return this.value; },
		setItem(key, value) { this.value = value; }
	};
	const window = {
		matchMedia: query => query === '(min-width: 769px)' ? desktop : mobile,
		localStorage: storage
	};
	const menu = new Function('baseclass', 'ui', 'L', 'document', 'window', '_', source)(
		{ extend: object => object },
		{
			menu: { load: () => loaded },
			createHandlerFn() { throw new Error('Synchronous navigation must not disable its controls'); }
		},
		{
			bind: (fn, context) => fn.bind(context),
			env: { dispatchpath: ['admin', 'status', 'overview'] }
		},
		document, window, value => value
	);
	let mainRenders = 0, tabRenders = 0;
	menu.renderModeMenu = () => { mainRenders++; };
	menu.renderTabMenu = () => { tabRenders++; };
	return { menu, button, close, railToggle, firstLink, header, mobile, sidebar, mask, content, document, window, storage, loaded, finishLoad,
		mainRenders: () => mainRenders, tabRenders: () => tabRenders };
}

function assertOpen(f, open) {
	for (const node of [f.button, f.sidebar, f.mask, f.content])
		assert.equal(node.classList.contains('active'), open);
	assert.equal(f.button.attributes['aria-expanded'], String(open));
	assert.equal(f.button.disabled, false);
	assert.equal(f.sidebar.inert, f.mobile.matches && !open);
	assert.equal(!!f.header.inert, open);
}

test('sidebar sizing combines wrapped hostname fragments after the font loads', async () => {
	const f = fixture();
	const brand = { style: { setProperty(key, value) { this[key] = value; } } };
	f.document.querySelector = selector => selector === '.sidenav-header .brand' ? brand : null;
	f.document.fonts = { ready: Promise.resolve() };
	f.document.createRange = () => ({
		selectNodeContents(node) { assert.equal(node, brand); },
		getClientRects() { return [{ width: 120 }, { width: 100 }, { width: 40 }]; }
	});
	f.window.getComputedStyle = () => ({ fontSize: '26px' });
	f.menu.fitSidebarHostname();
	assert.equal(brand.style['--hostname-ems'], undefined);
	await f.document.fonts.ready;
	assert.equal(brand.style['--hostname-ems'], 10);
});

test('the first sidebar tap is preserved while menu data is still loading', async () => {
	const f = fixture();
	f.menu.__init__();
	f.button.click();
	assertOpen(f, true);
	assert.equal(f.mainRenders(), 0);

	f.finishLoad({ children: { admin: { children: { status: {} } } } });
	await f.loaded;
	assert.equal(f.mainRenders(), 1);
	assertOpen(f, true);
	f.mask.click();
	assertOpen(f, false);
});

test('cached menus missing the current route do not abort navigation rendering', () => {
	for (const tree of [
		{ children: { admin: { children: { status: {} } } } },
		{ children: { admin: { children: {} } } },
		{}
	]) {
		const f = fixture();
		f.menu.__init__();
		assert.doesNotThrow(() => f.menu.render(tree));
		assert.equal(f.mainRenders(), 1);
		assert.equal(f.tabRenders(), 0);
		f.button.click();
		assertOpen(f, true);
	}
});

test('rendering tabs again does not duplicate sidebar events, and Escape restores focus', async () => {
	const f = fixture();
	const tree = { children: { admin: { children: { status: { children: { overview: {} } } } } } };
	f.menu.__init__();
	f.finishLoad(tree);
	await f.loaded;
	f.menu.render(tree);
	assert.equal(f.tabRenders(), 2);
	assert.equal(f.button.listeners.click.length, 1);
	assert.equal(f.mask.listeners.click.length, 1);
	f.button.click();
	assertOpen(f, true);
	for (const handler of f.document.listeners.keydown)
		handler({ key: 'Escape', preventDefault() {} });
	assertOpen(f, false);
	assert.equal(f.button.focused, true);
});

test('resizing an open drawer releases the page and restores desktop navigation', () => {
	const f = fixture();
	f.menu.__init__();
	assertOpen(f, false);
	f.button.click();
	assert.equal(f.document.activeElement, f.close);
	assert.equal(f.sidebar.attributes['aria-modal'], 'true');
	f.mobile.matches = false;
	f.mobile.listeners.change[0]();
	assertOpen(f, false);
	assert.equal(f.sidebar.attributes['aria-modal'], undefined);
});

test('a LuCI modal takes focus and releases the drawer before Escape', () => {
	const f = fixture();
	f.menu.__init__();
	f.button.click();
	f.document.body.classList.add('modal-overlay-active');
	f.document.activeElement = { closest: selector => selector === '#modal_overlay' };
	f.document.listeners.focusin[0]({ target: f.document.activeElement });
	assertOpen(f, false);
	f.document.listeners.keydown[0]({ key: 'Escape', preventDefault: () => assert.fail('Escape belongs to LuCI') });
	assert.notEqual(f.document.activeElement, f.button);
});

test('widening a closed drawer transfers focus from the mobile trigger to desktop navigation', () => {
	const f = fixture();
	f.menu.__init__();
	f.button.focus();
	f.mobile.matches = false;
	f.mobile.listeners.change[0]();
	assert.equal(f.document.activeElement, f.firstLink);
});


test('desktop navigation rail toggles between compact and expanded states and saves preference', () => {
	const f = fixture();
	f.mobile.matches = false;
	f.menu.__init__();
	assert.equal(f.sidebar.classList.contains('navigation-rail--expanded'), false);
	assert.equal(f.railToggle.attributes['aria-expanded'], 'false');
	assert.equal(f.railToggle.attributes['aria-label'], 'Toggle navigation');

	f.railToggle.click();
	assert.equal(f.sidebar.classList.contains('navigation-rail--expanded'), true);
	assert.equal(f.railToggle.attributes['aria-expanded'], 'true');
	assert.equal(f.railToggle.attributes['aria-label'], 'Toggle navigation');
	assert.equal(f.storage.value, 'expanded');

	f.railToggle.click();
	assert.equal(f.sidebar.classList.contains('navigation-rail--expanded'), false);
	assert.equal(f.storage.value, 'collapsed');
});

test('navigation rail restores the saved expanded preference', () => {
	const f = fixture();
	f.mobile.matches = false;
	f.storage.value = 'expanded';
	f.menu.__init__();
	assert.equal(f.sidebar.classList.contains('navigation-rail--expanded'), true);
	assert.equal(f.railToggle.attributes['aria-expanded'], 'true');
});

test('navigation destinations retain translated visible labels and native title tooltips', () => {
	assert.match(source, /var translatedTitle = _\(child\.title\)/);
	assert.match(source, /'title': translatedTitle/);
	assert.match(source, /class': 'nav-label'/);
	assert.match(source, /'aria-current': !hasChildren && isActive \? 'page' : null/);
});

test('expanding a nested navigation group promotes the compact rail before opening the submenu', () => {
	assert.match(source, /const compactDesktopRail = !this\.navigationRailExpanded[\s\S]*?window\.matchMedia\('\(min-width: 769px\)'\)\.matches[\s\S]*?if \(compactDesktopRail\)[\s\S]*?this\.setNavigationRailExpanded\(true\)/);
});


test('collapsing the rail closes open submenus and restores their collapsed ARIA state', () => {
	const f = fixture();
	const trigger = {
		attributes: { 'aria-expanded': 'true' },
		classList: { remove(name) { this.removed = name; } },
		setAttribute(name, value) { this.attributes[name] = value; }
	};
	const submenu = {
		previousElementSibling: trigger,
		classList: { remove(name) { this.removed = name; } },
		style: { display: 'block', height: '20px', overflow: 'hidden', transition: 'height 200ms' },
		inert: false
	};
	f.sidebar.querySelectorAll = () => [submenu];
	f.mobile.matches = false;
	f.menu.setNavigationRailExpanded(true, false);
	f.menu.setNavigationRailExpanded(false, false);
	assert.equal(submenu.inert, true);
	assert.equal(submenu.classList.removed, 'active');
	assert.equal(submenu.style.display, 'none');
	assert.equal(submenu.style.height, '');
	assert.equal(trigger.attributes['aria-expanded'], 'false');
});


test('clicking the current open group expands a compact rail without closing its submenu', () => {
	const f = fixture();
	f.mobile.matches = false;
	f.menu.navigationRailExpanded = false;
	let closeCalls = 0;
	const submenu = {
		classList: { add() {}, remove() { closeCalls++; } },
		inert: false
	};
	const trigger = {
		attributes: { 'aria-expanded': 'true' },
		nextElementSibling: submenu,
		getAttribute(name) { return this.attributes[name]; },
		classList: { remove() {}, add() {} },
		setAttribute(name, value) { this.attributes[name] = value; }
	};
	f.menu.handleMenuExpand({ currentTarget: trigger });
	assert.equal(f.menu.navigationRailExpanded, true);
	assert.equal(trigger.attributes['aria-expanded'], 'true');
	assert.equal(submenu.inert, false);
	assert.equal(closeCalls, 0);
});

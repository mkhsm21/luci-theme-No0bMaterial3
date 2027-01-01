'use strict';

const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const path = require('node:path');
const { test } = require('node:test');

const ucode = process.env.UCODE_BIN || 'ucode';
const args = ['-L', path.join(path.dirname(ucode), '*.so'), '-L', path.resolve(__dirname, '../root/usr/share/ucode/*.uc')];
function evaluate(expression, values) {
	return JSON.parse(execFileSync(ucode, [...args, '-Dvalues=' + JSON.stringify(values), '-e',
		'import { dark_palette, normalize_hex, appearance_modes, material3_scheme } from "luci.no0bmaterial3-palette"; print(sprintf("%J", ' + expression + '));'], { encoding: 'utf8' }));
}

// Independently measure the final, quantized sRGB values emitted to the page.
function contrast(a, b) {
	const luminance = hex => {
		const c = hex.slice(1).match(/../g).map(v => parseInt(v, 16) / 255).map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4);
		return .2126 * c[0] + .7152 * c[1] + .0722 * c[2];
	};
	const x = luminance(a), y = luminance(b);
	return (Math.max(x, y) + .05) / (Math.min(x, y) + .05);
}

test('generated dark roles remain readable across saturated, neutral and extreme seeds', () => {
	const seeds = ['#000000', '#ffffff', '#ff0000', '#00ff00', '#0000ff', '#ffff00', '#00ffff', '#ff00ff', '#5e72e4', '#483d8b', '#888888'];
	for (let n = 0; n < 80; n++) seeds.push('#' + ((n * 104729 + 139967) % 0x1000000).toString(16).padStart(6, '0'));
	const palettes = evaluate('map(values, color => [dark_palette(color, false), dark_palette(color, true)])', seeds);
	palettes.forEach((variants, index) => variants.forEach((p, custom) => {
		for (const role of ['primary', 'link', 'focus', 'control_focus', 'progress', 'selected', 'hover'])
			assert.match(p[role], /^#[0-9a-f]{6}$/, role);
		if (custom)
			assert.equal(p.primary, seeds[index]);
		for (const surface of ['#181819', '#1e1e1e', '#252526', '#2d2d2d', '#333333', p.selected, p.hover])
			assert.ok(contrast(p.link, surface) >= 4.5, 'link on ' + surface + ' from ' + seeds[index]);
		assert.ok(contrast(p.focus, '#333333') >= 3);
		assert.ok(contrast(p.control_focus, '#333333') >= 3, 'field focus from ' + seeds[index]);
		assert.ok(contrast(p.progress, '#1e1e1e') >= 3, 'progress fill from ' + seeds[index]);
		assert.notEqual(p.control_focus, p.focus, 'field border must differ from keyboard ring');
		const controlRgb = p.control_focus.slice(1).match(/../g).map(v => parseInt(v, 16));
		assert.equal(p.control_ring, 'rgba(' + controlRgb.join(', ') + ', .18)');
		assert.ok(contrast('#cccccc', p.selected) >= 4.5);
		assert.ok(contrast('#cccccc', p.hover) >= 4.5);
	}));
	for (const index of [0, 1, 10]) for (const role of ['primary', 'link', 'focus', 'control_focus', 'progress', 'selected', 'hover']) {
		const rgb = palettes[index][0][role].slice(1).match(/../g);
		assert.equal(new Set(rgb).size, 1, 'neutral gained a hue');
	}
});

test('automatic dark mode keeps the default shade and custom mode uses the chosen color', () => {
	const colors = ['#5e72e4', '#fc0', '#fff', '#000', '#777', '#345', '#FF0000', '#00ff00'];
	const pairs = evaluate('map(values, c => [dark_palette(c, false).primary, dark_palette(c, true).primary])', colors);
	assert.equal(pairs[0][0], '#5a6cc5');
	assert.deepEqual(pairs.map(pair => pair[1]), ['#5e72e4', '#ffcc00', '#ffffff', '#000000', '#777777', '#334455', '#ff0000', '#00ff00']);
});

test('color input normalization rejects CSS injection and handles short and mixed-case HEX', () => {
	const values = ['#AbC', '#ABCDEF', '', 'red', '#1234', '#abcdef;}', '#abc\n.foo{}', null, 123, ['#abc'], {}];
	assert.deepEqual(evaluate('map(values, normalize_hex)', values), ['#aabbcc', '#abcdef', null, null, null, null, null, null, null, null, null]);
});

test('appearance mode inference preserves legacy overrides and honors explicit automatic/shared choices', () => {
	const values = [{}, { dark_primary: '#abc' }, { blur: '0', blur_dark: '10' },
		{ transparency: '0', transparency_dark: '0.5' }, { blur: '10.0', blur_dark: '10', transparency: '0', transparency_dark: '0.0' },
		{ dark_primary: '#abc', dark_primary_mode: 'auto', dark_glass_mode: 'inherit', blur_dark: '25' },
		{ dark_primary_mode: 'custom', dark_glass_mode: 'custom' },
		{ dark_primary_mode: 'unknown', dark_primary: 'red;}', dark_glass_mode: 'unknown', blur_dark: '-1' }];
	assert.deepEqual(evaluate('map(values, appearance_modes)', values), [
		{ color: 'auto', glass: 'inherit' }, { color: 'custom', glass: 'inherit' },
		{ color: 'auto', glass: 'custom' }, { color: 'auto', glass: 'custom' },
		{ color: 'auto', glass: 'inherit' }, { color: 'auto', glass: 'inherit' },
		{ color: 'custom', glass: 'custom' }, { color: 'auto', glass: 'inherit' }
	]);
});


test('Material 3 color schemes expose complete, deterministic light and dark semantic roles', () => {
	const seeds = ['#6750A4', '#40574B', '#123456', '#FFFFFF', '#000000', '#FF0000'];
	const schemes = evaluate('map(values, color => [material3_scheme(color, false), material3_scheme(color, true)])', seeds);
	const required = [
		'primary', 'on-primary', 'primary-container', 'on-primary-container',
		'secondary', 'on-secondary', 'secondary-container', 'on-secondary-container',
		'tertiary', 'on-tertiary', 'tertiary-container', 'on-tertiary-container',
		'error', 'on-error', 'error-container', 'on-error-container',
		'background', 'on-background', 'surface', 'on-surface',
		'surface-variant', 'on-surface-variant', 'outline', 'outline-variant',
		'shadow', 'scrim', 'inverse-surface', 'inverse-on-surface', 'inverse-primary',
		'surface-dim', 'surface-bright', 'surface-container-lowest',
		'surface-container-low', 'surface-container', 'surface-container-high',
		'surface-container-highest', 'surface-tint',
		'success', 'on-success', 'success-container', 'on-success-container',
		'warning', 'on-warning', 'warning-container', 'on-warning-container',
		'info', 'on-info', 'info-container', 'on-info-container'
	];
	for (const [light, dark] of schemes) {
		assert.deepEqual(Object.keys(light).sort(), required.slice().sort());
		assert.deepEqual(Object.keys(dark).sort(), required.slice().sort());
		for (const value of [...Object.values(light), ...Object.values(dark)])
			assert.match(value, /^#[0-9a-f]{6}$/);
		assert.notEqual(light.primary, dark.primary);
		assert.notEqual(light.background, dark.background);
		assert.equal(light.success, schemes[0][0].success);
		assert.equal(dark.error, schemes[0][1].error);
	}
});

test('palette generation normalizes invalid seeds and preserves distinct preset hue families', () => {
	const results = evaluate('[material3_scheme(values[0], false), material3_scheme(values[1], false)]',
		['not-a-color', '#40574B']);
	assert.deepEqual(results[0], results[1]);
	const celadon = evaluate('material3_scheme(values[0], false)', ['#40574B']);
	const material = evaluate('material3_scheme(values[0], false)', ['#6750A4']);
	assert.notEqual(celadon.primary, material.primary);
	assert.notEqual(celadon.secondary, celadon.tertiary);
});

test('Material 3 semantic foreground roles meet WCAG contrast targets across palette seeds', () => {
	const seeds = ['#6750A4', '#40574B', '#123456', '#FFFFFF', '#000000', '#FF0000', '#00FF00', '#0000FF', '#FFFF00', '#00FFFF', '#FF00FF'];
	for (let n = 0; n < 24; n++)
		seeds.push('#' + ((n * 65537 + 104729) % 0x1000000).toString(16).padStart(6, '0'));

	const schemes = evaluate('map(values, color => [material3_scheme(color, false), material3_scheme(color, true)])', seeds);
	const textPairs = [
		['primary', 'on-primary'],
		['primary-container', 'on-primary-container'],
		['secondary', 'on-secondary'],
		['secondary-container', 'on-secondary-container'],
		['tertiary', 'on-tertiary'],
		['tertiary-container', 'on-tertiary-container'],
		['error', 'on-error'],
		['error-container', 'on-error-container'],
		['background', 'on-background'],
		['surface', 'on-surface'],
		['surface-variant', 'on-surface-variant'],
		['inverse-surface', 'inverse-on-surface'],
		['success', 'on-success'],
		['success-container', 'on-success-container'],
		['warning', 'on-warning'],
		['warning-container', 'on-warning-container'],
		['info', 'on-info'],
		['info-container', 'on-info-container']
	];

	for (const [index, pair] of schemes.entries()) {
		for (const [mode, scheme] of [['light', pair[0]], ['dark', pair[1]]]) {
			for (const [surfaceRole, textRole] of textPairs) {
				assert.ok(
					contrast(scheme[surfaceRole], scheme[textRole]) >= 4.5,
					mode + ' ' + textRole + ' on ' + surfaceRole + ' from ' + seeds[index]
				);
			}
			assert.ok(contrast(scheme.surface, scheme.outline) >= 3,
				mode + ' outline on surface from ' + seeds[index]);
		}
	}
});

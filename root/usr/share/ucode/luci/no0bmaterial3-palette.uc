'use strict';

import { pow } from 'math';

// The linear-sRGB/Oklab transforms below are ported from Culori 4.0.2.
// https://github.com/Evercoder/culori/tree/v4.0.2/src/oklab
// MIT License
// Copyright (c) 2018 Dan Burzo
// Permission is hereby granted, free of charge, to any person obtaining a copy
// of this software and associated documentation files (the "Software"), to deal
// in the Software without restriction, including without limitation the rights
// to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
// copies of the Software, and to permit persons to whom the Software is
// furnished to do so, subject to the following conditions:
// The above copyright notice and this permission notice shall be included in all
// copies or substantial portions of the Software.
// THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
// IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
// FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
// AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
// LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
// OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
// SOFTWARE.

export function normalize_hex(value) {
	if (type(value) != 'string')
		return null;

	let value_length = length(value);
	if ((value_length != 4 && value_length != 7) || substr(value, 0, 1) != '#')
		return null;

	// Check each hexadecimal digit individually after validating exact length.
	// This prevents multiline input from being accepted by end-of-line anchors.
	for (let i = 1; i < value_length; i++) {
		if (!match(substr(value, i, 1), /[0-9a-fA-F]/))
			return null;
	}

	if (value_length == 4)
		value = '#' + substr(value, 1, 1) + substr(value, 1, 1) +
			substr(value, 2, 1) + substr(value, 2, 1) + substr(value, 3, 1) + substr(value, 3, 1);
	return lc(value);
};
function linear(value) {
	return value <= 0.04045 ? value / 12.92 : pow((value + 0.055) / 1.055, 2.4);
}

function rgb(hex) {
	return map([1, 3, 5], offset => int(substr(hex, offset, 2), 16) / 255.0);
}

function oklab(hex) {
	let v = map(rgb(hex), linear), r = v[0], g = v[1], b = v[2];
	let l = pow(0.412221469470763 * r + 0.5363325372617348 * g + 0.0514459932675022 * b, 1.0 / 3);
	let m = pow(0.2119034958178252 * r + 0.6806995506452344 * g + 0.1073969535369406 * b, 1.0 / 3);
	let s = pow(0.0883024591900564 * r + 0.2817188391361215 * g + 0.6299787016738222 * b, 1.0 / 3);
	let a = 1.9779985324311684 * l - 2.4285922420485799 * m + 0.450593709617411 * s;
	let b1 = 0.0259040424655478 * l + 0.7827717124575296 * m - 0.8086757549230774 * s;
	// Achromatic seeds must not acquire a hue from floating-point noise.
	if (a * a + b1 * b1 < 0.000000000001)
		a = b1 = 0;
	return [0.210454268309314 * l + 0.7936177747023054 * m - 0.0040720430116193 * s, a, b1];
}

function linear_rgb(l, a, b) {
	let x = pow(l + 0.3963377773761749 * a + 0.2158037573099136 * b, 3);
	let y = pow(l - 0.1055613458156586 * a - 0.0638541728258133 * b, 3);
	let z = pow(l - 0.0894841775298119 * a - 1.2914855480194092 * b, 3);
	return [4.0767416360759574 * x - 3.3077115392580616 * y + 0.2309699031821044 * z,
		-1.2684379732850317 * x + 2.6097573492876887 * y - 0.3413193760026573 * z,
		-0.0041960761386756 * x - 0.7034186179359362 * y + 1.7076146940746117 * z];
}

function in_gamut(v) {
	return v[0] >= 0 && v[0] <= 1 && v[1] >= 0 && v[1] <= 1 && v[2] >= 0 && v[2] <= 1;
}

function encode(v) {
	let x = v <= 0.0031308 ? v * 12.92 : 1.055 * pow(v, 1.0 / 2.4) - 0.055;
	return int((x < 0 ? 0 : x > 1 ? 1 : x) * 255 + 0.5);
}

function tone(seed, lightness, scale) {
	let lo = 0, hi = scale;
	let v = linear_rgb(lightness, seed[1] * hi, seed[2] * hi);
	// Preserve OKLCH hue/lightness; reduce chroma rather than clipping channels.
	if (!in_gamut(v)) {
		for (let i = 0; i < 20; i++) {
			let mid = (lo + hi) / 2;
			if (in_gamut(linear_rgb(lightness, seed[1] * mid, seed[2] * mid)))
				lo = mid;
			else
				hi = mid;
		}
		v = linear_rgb(lightness, seed[1] * lo, seed[2] * lo);
	}
	return sprintf('#%02x%02x%02x', encode(v[0]), encode(v[1]), encode(v[2]));
}

export function dark_palette(color, custom) {
	color = normalize_hex(color) ?? '#5e72e4';
	let seed = oklab(color);
	let link = tone(seed, 0.82, 0.65);
	// Field edges keep more chroma than the pale keyboard focus ring.
	let control_focus = tone(seed, 0.69, 0.95);
	return {
		primary: custom ? color : tone(seed, 0.56, 0.8),
		link: link,
		focus: tone(seed, 0.90, 0.4),
		control_focus: control_focus,
		progress: tone(seed, 0.74, 0.8),
		control_ring: sprintf('rgba(%d, %d, %d, .18)', int(substr(control_focus, 1, 2), 16), int(substr(control_focus, 3, 2), 16), int(substr(control_focus, 5, 2), 16)),
		selected: tone(seed, 0.31, 0.35),
		hover: tone(seed, 0.37, 0.4),
		shadow: sprintf('rgba(%d, %d, %d, .1)', int(substr(link, 1, 2), 16), int(substr(link, 3, 2), 16), int(substr(link, 5, 2), 16)),
		ring: sprintf('rgba(%d, %d, %d, .28)', int(substr(link, 1, 2), 16), int(substr(link, 3, 2), 16), int(substr(link, 5, 2), 16))
	};
};


// Rotate and attenuate an Oklab seed to build related secondary and tertiary
// tonal families without adding browser-side or external runtime dependencies.
function rotate_seed(seed, cosine, sine, chroma_scale) {
	let a = seed[1], b = seed[2];
	return [seed[0],
		(a * cosine - b * sine) * chroma_scale,
		(a * sine + b * cosine) * chroma_scale];
}

function tonal_color(seed, lightness, chroma_scale) {
	return tone([seed[0], seed[1] * chroma_scale, seed[2] * chroma_scale], lightness, 1);
}

// Produce Material 3 semantic roles from a palette seed. The tonal coordinates
// are mapped through Oklab and gamut-mapped to sRGB for deterministic output.
export function material3_scheme(color, dark) {
	color = normalize_hex(color) ?? '#6750a4';

	let primary_seed = oklab(color);
	let secondary_seed = rotate_seed(primary_seed, 0.9396926208, -0.3420201433, 0.42);
	let tertiary_seed = rotate_seed(primary_seed, 0.5, 0.8660254038, 0.62);
	let neutral_seed = rotate_seed(primary_seed, 1, 0, 0.10);
	let neutral_variant_seed = rotate_seed(primary_seed, 1, 0, 0.18);
	let error_seed = oklab('#b3261e');
	let success_seed = oklab('#176b45');
	let warning_seed = oklab('#785900');
	let info_seed = oklab('#315d75');
	let scheme = {};

	if (dark) {
		scheme.primary = tonal_color(primary_seed, 0.82, 1);
		scheme['on-primary'] = tonal_color(neutral_seed, 0.20, 1);
		scheme['primary-container'] = tonal_color(primary_seed, 0.32, 0.72);
		scheme['on-primary-container'] = tonal_color(primary_seed, 0.92, 0.62);

		scheme.secondary = tonal_color(secondary_seed, 0.82, 1);
		scheme['on-secondary'] = tonal_color(neutral_seed, 0.20, 1);
		scheme['secondary-container'] = tonal_color(secondary_seed, 0.32, 0.78);
		scheme['on-secondary-container'] = tonal_color(secondary_seed, 0.92, 0.72);

		scheme.tertiary = tonal_color(tertiary_seed, 0.82, 1);
		scheme['on-tertiary'] = tonal_color(neutral_seed, 0.20, 1);
		scheme['tertiary-container'] = tonal_color(tertiary_seed, 0.32, 0.78);
		scheme['on-tertiary-container'] = tonal_color(tertiary_seed, 0.92, 0.72);

		scheme.error = tonal_color(error_seed, 0.82, 0.82);
		scheme['on-error'] = tonal_color(error_seed, 0.20, 0.45);
		scheme['error-container'] = tonal_color(error_seed, 0.32, 0.80);
		scheme['on-error-container'] = tonal_color(error_seed, 0.92, 0.70);

		scheme.background = tonal_color(neutral_seed, 0.10, 1);
		scheme['on-background'] = tonal_color(neutral_seed, 0.92, 1);
		scheme.surface = tonal_color(neutral_seed, 0.10, 1);
		scheme['on-surface'] = tonal_color(neutral_seed, 0.92, 1);
		scheme['surface-variant'] = tonal_color(neutral_variant_seed, 0.32, 1);
		scheme['on-surface-variant'] = tonal_color(neutral_variant_seed, 0.82, 1);
		scheme.outline = tonal_color(neutral_variant_seed, 0.62, 1);
		scheme['outline-variant'] = tonal_color(neutral_variant_seed, 0.32, 1);

		scheme.shadow = '#000000';
		scheme.scrim = '#000000';
		scheme['inverse-surface'] = tonal_color(neutral_seed, 0.92, 1);
		scheme['inverse-on-surface'] = tonal_color(neutral_seed, 0.20, 1);
		scheme['inverse-primary'] = tonal_color(primary_seed, 0.44, 0.82);

		scheme['surface-dim'] = tonal_color(neutral_seed, 0.06, 1);
		scheme['surface-bright'] = tonal_color(neutral_seed, 0.24, 1);
		scheme['surface-container-lowest'] = tonal_color(neutral_seed, 0.04, 1);
		scheme['surface-container-low'] = tonal_color(neutral_seed, 0.10, 1);
		scheme['surface-container'] = tonal_color(neutral_seed, 0.13, 1);
		scheme['surface-container-high'] = tonal_color(neutral_seed, 0.18, 1);
		scheme['surface-container-highest'] = tonal_color(neutral_seed, 0.23, 1);
		scheme['surface-tint'] = scheme.primary;
	}
	else {
		scheme.primary = tonal_color(primary_seed, 0.44, 1);
		scheme['on-primary'] = tonal_color(neutral_seed, 0.99, 1);
		scheme['primary-container'] = tonal_color(primary_seed, 0.92, 0.56);
		scheme['on-primary-container'] = tonal_color(primary_seed, 0.18, 0.82);

		scheme.secondary = tonal_color(secondary_seed, 0.44, 1);
		scheme['on-secondary'] = tonal_color(neutral_seed, 0.99, 1);
		scheme['secondary-container'] = tonal_color(secondary_seed, 0.92, 0.50);
		scheme['on-secondary-container'] = tonal_color(secondary_seed, 0.18, 0.72);

		scheme.tertiary = tonal_color(tertiary_seed, 0.44, 1);
		scheme['on-tertiary'] = tonal_color(neutral_seed, 0.99, 1);
		scheme['tertiary-container'] = tonal_color(tertiary_seed, 0.92, 0.56);
		scheme['on-tertiary-container'] = tonal_color(tertiary_seed, 0.18, 0.72);

		scheme.error = tonal_color(error_seed, 0.44, 0.82);
		scheme['on-error'] = tonal_color(error_seed, 0.99, 0.45);
		scheme['error-container'] = tonal_color(error_seed, 0.92, 0.58);
		scheme['on-error-container'] = tonal_color(error_seed, 0.18, 0.72);

		scheme.background = tonal_color(neutral_seed, 0.985, 1);
		scheme['on-background'] = tonal_color(neutral_seed, 0.18, 1);
		scheme.surface = tonal_color(neutral_seed, 0.985, 1);
		scheme['on-surface'] = tonal_color(neutral_seed, 0.18, 1);
		scheme['surface-variant'] = tonal_color(neutral_variant_seed, 0.90, 1);
		scheme['on-surface-variant'] = tonal_color(neutral_variant_seed, 0.32, 1);
		scheme.outline = tonal_color(neutral_variant_seed, 0.55, 1);
		scheme['outline-variant'] = tonal_color(neutral_variant_seed, 0.80, 1);

		scheme.shadow = '#000000';
		scheme.scrim = '#000000';
		scheme['inverse-surface'] = tonal_color(neutral_seed, 0.20, 1);
		scheme['inverse-on-surface'] = tonal_color(neutral_seed, 0.95, 1);
		scheme['inverse-primary'] = tonal_color(primary_seed, 0.82, 0.72);

		scheme['surface-dim'] = tonal_color(neutral_seed, 0.87, 1);
		scheme['surface-bright'] = tonal_color(neutral_seed, 0.995, 1);
		scheme['surface-container-lowest'] = tonal_color(neutral_seed, 1, 1);
		scheme['surface-container-low'] = tonal_color(neutral_seed, 0.97, 1);
		scheme['surface-container'] = tonal_color(neutral_seed, 0.94, 1);
		scheme['surface-container-high'] = tonal_color(neutral_seed, 0.91, 1);
		scheme['surface-container-highest'] = tonal_color(neutral_seed, 0.88, 1);
		scheme['surface-tint'] = scheme.primary;
	}

	// Operational status colors remain independent of the selected brand palette.
	let status_seeds = {
		success: success_seed,
		warning: warning_seed,
		info: info_seed
	};
	for (let name in status_seeds) {
		let seed = status_seeds[name];
		let base_tone = dark ? 0.82 : 0.44;
		let on_tone = dark ? 0.20 : 0.99;
		let container_tone = dark ? 0.32 : 0.92;
		let on_container_tone = dark ? 0.92 : 0.18;
		scheme[name] = tonal_color(seed, base_tone, 0.88);
		scheme['on-' + name] = tonal_color(seed, on_tone, 0.45);
		scheme[name + '-container'] = tonal_color(seed, container_tone, 0.70);
		scheme['on-' + name + '-container'] = tonal_color(seed, on_container_tone, 0.68);
	}

	return scheme;
};

function valid_number(value, fallback, maximum) {
	return type(value) == 'string' && match(value, /^(0|[1-9][0-9]*)(\.[0-9]+)?$/) && +value <= maximum ? value : fallback;
}

export function appearance_modes(settings) {
	let color = settings.dark_primary_mode;
	if (color != 'auto' && color != 'custom')
		color = normalize_hex(settings.dark_primary) ? 'custom' : 'auto';
	let glass = settings.dark_glass_mode;
	if (glass != 'inherit' && glass != 'custom') {
		let blur = valid_number(settings.blur, '10', 100);
		let opacity = valid_number(settings.transparency, '0.5', 1);
		glass = +valid_number(settings.blur_dark, blur, 100) != +blur ||
			+valid_number(settings.transparency_dark, opacity, 1) != +opacity ? 'custom' : 'inherit';
	}
	return { color, glass };
};

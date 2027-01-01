'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');

const root = path.resolve(__dirname, '..');
const source = fs.readFileSync(path.join(root, 'less/material3-tokens.css'), 'utf8');
const packaged = fs.readFileSync(path.join(root, 'htdocs/luci-static/no0bmaterial3/css/material3-tokens.css'), 'utf8');

test('Material 3 token source is shipped without drift', () => {
  assert.equal(packaged, source);
});

test('semantic color contract includes Material 3 system roles', () => {
  const roles = [
    'primary', 'on-primary', 'primary-container', 'on-primary-container',
    'secondary', 'on-secondary', 'secondary-container', 'on-secondary-container',
    'tertiary', 'on-tertiary', 'tertiary-container', 'on-tertiary-container',
    'error', 'on-error', 'error-container', 'on-error-container',
    'background', 'on-background', 'surface', 'on-surface',
    'surface-variant', 'on-surface-variant', 'outline', 'outline-variant',
    'shadow', 'scrim', 'inverse-surface', 'inverse-on-surface', 'inverse-primary',
    'surface-dim', 'surface-bright', 'surface-container-lowest',
    'surface-container-low', 'surface-container', 'surface-container-high',
    'surface-container-highest', 'surface-tint'
  ];
  for (const role of roles)
    assert.match(source, new RegExp('--md-sys-color-' + role + '\\s*:'));
  assert.match(source, /:root\[data-argon-mode="dark"\]/);
  assert.match(source, /prefers-color-scheme:\s*dark/);
});

test('typography contract includes every Material 3 type-scale role', () => {
  const roles = [
    'display-large', 'display-medium', 'display-small',
    'headline-large', 'headline-medium', 'headline-small',
    'title-large', 'title-medium', 'title-small',
    'body-large', 'body-medium', 'body-small',
    'label-large', 'label-medium', 'label-small'
  ];
  for (const role of roles) {
    for (const token of ['font-family', 'font-size', 'font-weight', 'line-height', 'letter-spacing'])
      assert.match(source, new RegExp('--md-sys-typescale-' + role + '-' + token + '\\s*:'));
  }
  assert.match(source, /--md-sys-typescale-technical-font-variant-numeric:\s*tabular-nums/);
});

test('foundation contract includes 4px spacing, shape, elevation, motion and state layers', () => {
  for (const token of [
    '--md-sys-spacing-1', '--md-sys-spacing-2', '--md-sys-spacing-4',
    '--md-sys-spacing-8', '--md-sys-spacing-16',
    '--md-sys-shape-corner-extra-small', '--md-sys-shape-corner-medium',
    '--md-sys-shape-corner-extra-large', '--md-sys-shape-corner-full',
    '--md-sys-elevation-level0', '--md-sys-elevation-level5',
    '--md-sys-motion-duration-short1', '--md-sys-motion-duration-long2',
    '--md-sys-motion-easing-standard', '--md-sys-motion-easing-emphasized',
    '--md-sys-state-hover-opacity', '--md-sys-state-focus-opacity',
    '--md-sys-state-pressed-opacity', '--md-sys-state-disabled-content-opacity',
    '--md-sys-density-compact-scale', '--md-sys-density-comfortable-scale',
    '--md-sys-density-spacious-scale'
  ])
    assert.match(source, new RegExp(token + '\\s*:'));
});

test('token stylesheet is included in build, checks and the shared LuCI head', () => {
  const build = fs.readFileSync(path.join(root, 'tools/build-theme-assets.sh'), 'utf8');
  const check = fs.readFileSync(path.join(root, '.github/scripts/check_theme.sh'), 'utf8');
  const head = fs.readFileSync(path.join(root, 'ucode/template/themes/no0bmaterial3/head.ut'), 'utf8');
  assert.match(build, /less\/material3-tokens\.css/);
  assert.match(check, /css\/material3-tokens\.css/);
  assert.match(head, /css\/material3-tokens\.css/);
});


test('Material 3 typography utilities are applied to LuCI headings, forms, tables and technical data', () => {
  for (const role of [
    'display-large', 'display-medium', 'display-small',
    'headline-large', 'headline-medium', 'headline-small',
    'title-large', 'title-medium', 'title-small',
    'body-large', 'body-medium', 'body-small',
    'label-large', 'label-medium', 'label-small'
  ])
    assert.match(source, new RegExp('\\.m3-type-' + role + '\\s*\\{'));
  for (const selector of [
    'h1, .h1', 'h2, .h2', 'h3, .h3', 'h4, .h4', 'h5, .h5', 'h6, .h6',
    'button', 'input:not', 'table', 'pre', '.cbi-value-description'
  ])
    assert.ok(source.includes(selector), selector);
  assert.match(source, /font-variant-numeric:\s*tabular-nums/);
  assert.match(packaged, /Typography application/);
  assert.match(source, /--accent-fill:\s*var\(--md-sys-color-primary\)/);
  assert.match(source, /--surface-color:\s*var\(--md-sys-color-surface\)/);
  assert.match(source, /--text-on-accent:\s*var\(--md-sys-color-on-primary\)/);
  assert.match(source, /--section-shadow:\s*var\(--md-sys-elevation-level1\)/);
  assert.match(source, /--page-gutter:\s*var\(--md-sys-layout-page-inset\)/);
  assert.match(source, /:root\[data-density="compact"\]/);
  assert.match(source, /:root\[data-density="comfortable"\]/);
  assert.match(source, /:root\[data-density="adaptive"\]/);
  assert.match(source, /--md-sys-density-scale:\s*0.9375/);
  assert.match(source, /--md-sys-size-touch-target:\s*2\.75rem/);
});


test('Material 3 motion and state-layer utilities honor reduced motion and accessibility preferences', () => {
  assert.match(source, /\.m3-state-layer-host::after/);
  assert.match(source, /--md-sys-state-hover-opacity/);
  assert.match(source, /prefers-reduced-motion:\s*reduce/);
  assert.match(source, /prefers-contrast:\s*more/);
  assert.match(source, /forced-colors:\s*active/);
  assert.match(source, /outline:\s*2px solid Highlight/);
});


test('Material 3 component roles apply shape and density to controls, menus, dialogs and tables', () => {
  for (const token of [
    '--md-sys-component-button-container-shape',
    '--md-sys-component-input-container-shape',
    '--md-sys-component-menu-container-shape',
    '--md-sys-component-card-container-shape',
    '--md-sys-component-dialog-container-shape',
    '--md-sys-component-chip-container-shape',
    '--md-sys-layout-table-cell-inset-inline',
    '--md-sys-layout-table-cell-inset-block'
  ])
    assert.match(source, new RegExp(token + '\\s*:'));
  assert.match(source, /\.btn:not\(\.cbi-dropdown\)/);
  assert.match(source, /select:not\(\[multiple\]\)/);
  assert.match(source, /\.cbi-dropdown\[open\] > ul\.dropdown/);
  assert.match(source, /\.modal\s*\{/);
  assert.match(source, /table :where\(th, td\)/);
  assert.match(source, /@media \(pointer: coarse\)/);
});


test('desktop shell maps top app bar and navigation drawer to Material 3 semantic roles', () => {
  for (const declaration of [
    '--header-bg: var(--md-sys-color-surface-container)',
    '--header-color: var(--md-sys-color-on-surface)',
    '--menu-highlight-bg: var(--md-sys-color-secondary-container)',
    '--menu-highlight-text: var(--md-sys-color-on-secondary-container)',
    '--md-sys-layout-navigation-item-height: 3rem'
  ])
    assert.ok(source.includes(declaration), declaration);
  assert.ok(source.includes('.main-left .nav > li > :is(a, button):first-child.active'));
});


test('native selection controls and feedback components use semantic status roles', () => {
  for (const declaration of [
    '--danger-bg: var(--md-sys-color-error-container)',
    '--success-bg: var(--md-sys-color-success-container)',
    '--warning-bg: var(--md-sys-color-warning-container)',
    '--notice-bg: var(--md-sys-color-info-container)',
    '--progress-bg: var(--md-sys-color-surface-container-high)',
    '--progress-fill: var(--md-sys-color-primary)'
  ])
    assert.ok(source.includes(declaration), declaration);
  assert.ok(source.includes('input:is([type="checkbox"], [type="radio"])'));
  assert.ok(source.includes('accent-color: var(--md-sys-color-primary)'));
  assert.ok(source.includes('.label:is(.success, .positive)'));
  assert.ok(source.includes('.label:is(.warning, .caution)'));
  assert.ok(source.includes('.label:is(.danger, .error, .negative)'));
  assert.ok(source.includes('.label:is(.notice, .info)'));
});


test('selection controls expose native checkbox/radio tokens and an accessible ARIA switch contract', () => {
  for (const declaration of [
    '--md-sys-component-checkbox-size: 1.125rem',
    '--md-sys-component-radio-size: 1.125rem',
    '--md-sys-component-switch-track-width: 3.25rem',
    '--md-sys-component-switch-track-height: 2rem',
    '--md-sys-component-switch-shape: var(--md-sys-shape-corner-full)'
  ])
    assert.ok(source.includes(declaration), declaration);
  assert.ok(source.includes('input[type="checkbox"][role="switch"]'));
  assert.ok(source.includes('input[type="checkbox"][role="switch"]:checked'));
  assert.ok(source.includes('input[type="checkbox"][role="switch"]:focus-visible'));
  assert.ok(source.includes('input[type="checkbox"][role="switch"]:disabled'));
  assert.ok(source.includes('appearance: none'));
  assert.ok(source.includes('@media (forced-colors: active)'));
});


test('tabs, menus and dynamic lists use Material 3 surface, shape and state roles', () => {
  for (const declaration of [
    '--md-sys-component-tab-active-indicator-color: var(--md-sys-color-primary)',
    '--md-sys-component-tab-active-container: var(--md-sys-color-secondary-container)',
    '--md-sys-component-menu-row-height: 2.75rem',
    '--md-sys-component-menu-row-shape: var(--md-sys-shape-corner-small)'
  ])
    assert.ok(source.includes(declaration), declaration);
  for (const selector of [
    '.tabs > li[class~="active"]',
    '.cbi-tabmenu > li[class~="cbi-tab"]',
    '.cbi-dropdown[open] > ul.dropdown',
    '.dropdown-menu',
    '.cbi-dynlist > .item:focus-within',
    '.cbi-dynlist > .item.drag-over'
  ])
    assert.ok(source.includes(selector), selector);
});


test('dialogs and overlays consume Material 3 scrim, surface, elevation and semantic status roles', () => {
  for (const declaration of [
    '--md-sys-component-dialog-container-color: var(--md-sys-color-surface-container-high)',
    '--md-sys-component-dialog-container-outline: var(--md-sys-color-outline-variant)',
    '--md-sys-component-dialog-container-elevation: var(--md-sys-elevation-level3)',
    '--md-sys-component-dialog-headline-size: var(--md-sys-typescale-headline-small-font-size)'
  ])
    assert.ok(source.includes(declaration), declaration);
  for (const selector of [
    '#modal_overlay',
    '.modal > h4',
    '.modal > .alert-message.error',
    '.modal > .alert-message.warning',
    '.modal > .alert-message.success'
  ])
    assert.ok(source.includes(selector), selector);
});


test('data surfaces bind cards, tables and tooltips to Material 3 semantic roles', () => {
  for (const declaration of [
    '--md-sys-component-card-container-color: var(--md-sys-color-surface-container-low)',
    '--md-sys-component-card-outline: var(--md-sys-color-outline-variant)',
    '--md-sys-component-table-header-color: var(--md-sys-color-surface-container-high)',
    '--md-sys-component-table-row-hover: var(--md-sys-color-surface-container-high)',
    '--md-sys-component-tooltip-color: var(--md-sys-color-inverse-surface)',
    '--md-sys-component-tooltip-text: var(--md-sys-color-inverse-on-surface)'
  ])
    assert.ok(source.includes(declaration), declaration);
  for (const selector of [
    '.ifacebox-head.active',
    'table tbody tr:hover',
    '.table > .tbody > .tr:hover',
    '.cbi-tooltip'
  ])
    assert.ok(source.includes(selector), selector);
});


test('validation errors retain dedicated Material 3 error-container surfaces', () => {
  assert.ok(source.includes('.cbi-section:not(.cbi-section-error)'));
  assert.ok(source.includes('.cbi-section-error'));
  assert.ok(source.includes('background-color: var(--md-sys-color-error-container)'));
  assert.ok(source.includes('border-color: var(--md-sys-color-error) !important'));
  assert.ok(source.includes('[aria-invalid="true"]'));
});


test('form fields and button variants share Material 3 interaction and semantic roles', () => {
  for (const declaration of [
    '--md-sys-component-field-outline: var(--md-sys-color-outline)',
    '--md-sys-component-field-outline-focus: var(--md-sys-color-primary)',
    '--md-sys-component-field-outline-error: var(--md-sys-color-error)',
    '--md-sys-component-button-primary-container: var(--md-sys-color-primary)',
    '--md-sys-component-button-tonal-container: var(--md-sys-color-secondary-container)',
    '--md-sys-component-button-danger-container: var(--md-sys-color-error)'
  ])
    assert.ok(source.includes(declaration), declaration);
  for (const selector of [
    '.cbi-value-field :is(input, select, textarea, .cbi-dropdown):focus-visible',
    '.cbi-value:has([aria-invalid="true"]) > .cbi-value-title',
    '.cbi-button-action',
    '.cbi-button-remove',
    '.btn:focus-visible'
  ])
    assert.ok(source.includes(selector), selector);
});


test('button density remains adaptive on desktop and touch targets expand for coarse pointers', () => {
  assert.ok(source.includes('min-height: var(--md-sys-size-control-height)'));
  assert.ok(source.includes('@media (pointer: coarse)'));
  assert.ok(source.includes('min-height: var(--md-sys-size-touch-target)'));
});


test('LuCI section headings, descriptions, field labels and table body use Material 3 type roles', () => {
  for (const token of [
    '--md-sys-typescale-title-large-font-size',
    '--md-sys-typescale-body-medium-font-size',
    '--md-sys-typescale-label-large-font-size'
  ])
    assert.ok(source.includes(token), token);
  assert.ok(source.includes('.cbi-section > h3:first-child'));
  assert.ok(source.includes('.cbi-map-descr'));
  assert.ok(source.includes('.cbi-value-title'));
  assert.ok(source.includes('table,'));
});


test('realtime charts and OpenClash plugin status colors follow Material 3 semantic roles', () => {
  for (const declaration of [
    '--md-sys-color-chart-series-1: var(--md-sys-color-primary)',
    '--md-sys-color-chart-series-2: var(--md-sys-color-secondary)',
    '--md-sys-color-chart-series-3: var(--md-sys-color-tertiary)',
    '--md-sys-color-chart-series-4: var(--md-sys-color-info)',
    '--md-sys-color-chart-series-5: var(--md-sys-color-warning)'
  ])
    assert.ok(source.includes(declaration), declaration);
  assert.ok(source.includes('[data-page^="admin-services-openclash"]'));
  assert.ok(source.includes('color: var(--md-sys-color-success) !important'));
  assert.ok(source.includes('color: var(--md-sys-color-error) !important'));
});


test('loading indicators use the current Material 3 primary and tonal track roles', () => {
  assert.ok(source.includes('--spinner-accent: var(--md-sys-color-primary)'));
  assert.ok(source.includes('--spinner-track: var(--md-sys-color-surface-container-high)'));
  assert.ok(source.includes('.spinning::before'));
  assert.ok(source.includes('.cbi-progressbar'));
  assert.ok(source.includes('font-variant-numeric: tabular-nums'));
});


test('Material 3 chips expose reusable assist, filter, input and suggestion variants', () => {
  for (const declaration of [
    '--md-sys-component-chip-container-color: var(--md-sys-color-surface)',
    '--md-sys-component-chip-container-outline: var(--md-sys-color-outline)',
    '--md-sys-component-chip-selected-container-color: var(--md-sys-color-secondary-container)',
    '--md-sys-component-chip-selected-label-color: var(--md-sys-color-on-secondary-container)',
    '--md-sys-component-chip-container-height: 2rem'
  ])
    assert.ok(source.includes(declaration), declaration);
  for (const selector of [
    '.m3-chip {',
    '.m3-chip--assist',
    '.m3-chip--suggestion',
    '.m3-chip--filter',
    '.m3-chip--input',
    '.m3-chip__icon',
    '.m3-chip__avatar',
    '.m3-chip__remove',
    '[aria-pressed="true"]',
    ':focus-visible'
  ])
    assert.ok(source.includes(selector), selector);
  assert.match(source, /@media \(pointer: coarse\)[\s\S]*?\.m3-chip/);
  assert.match(source, /@media \(prefers-reduced-motion: reduce\)[\s\S]*?\.m3-chip/);
  assert.match(source, /@media \(forced-colors: active\)[\s\S]*?\.m3-chip/);  assert.doesNotMatch(source, /\.m3-chip:is\(button, input\)\s*\{[^}]*font:\s*inherit/s);

});


test('LuCI range sliders use the Material 3 active rail, handle, value and accessible states', () => {
  for (const declaration of [
    '--md-sys-component-slider-track-height: 0.25rem',
    '--md-sys-component-slider-handle-size: 1.25rem',
    '--md-sys-component-slider-track-color: var(--md-sys-color-surface-container-high)',
    '--md-sys-component-slider-active-track-color: var(--md-sys-color-primary)',
    '--md-sys-component-slider-handle-color: var(--md-sys-color-primary)'
  ])
    assert.ok(source.includes(declaration), declaration);
  for (const selector of [
    '.cbi-range-slider {',
    '.cbi-range-slider > input[type="range"]',
    '::-webkit-slider-runnable-track',
    '::-webkit-slider-thumb',
    '::-moz-range-track',
    '::-moz-range-progress',
    '::-moz-range-thumb',
    'output.cbi-range-slider-value',
    ':focus-visible',
    ':disabled'
  ])
    assert.ok(source.includes(selector), selector);

  const runtime = fs.readFileSync(
    path.join(root, 'htdocs/luci-static/resources/no0bmaterial3/range-slider.js'),
    'utf8'
  );
  const head = fs.readFileSync(
    path.join(root, 'ucode/template/themes/no0bmaterial3/head.ut'),
    'utf8'
  );
  assert.match(runtime, /--no0bmaterial3-slider-progress/);
  assert.match(runtime, /addEventListener\('input'/);
  assert.match(runtime, /MutationObserver/);
  assert.match(head, /no0bmaterial3\/range-slider\.js/);
});


test('Material 3 progress indicators adapt native LuCI uploads and expose linear/circular variants', () => {
  for (const declaration of [
    '--md-sys-component-progress-linear-track-height: 0.25rem',
    '--md-sys-component-progress-linear-track-color: var(--md-sys-color-surface-container-high)',
    '--md-sys-component-progress-linear-indicator-color: var(--md-sys-color-primary)',
    '--md-sys-component-progress-circular-size: 2.5rem'
  ])
    assert.ok(source.includes(declaration), declaration);

  for (const selector of [
    '.cbi-progressbar {',
    '.cbi-progressbar::before',
    '.cbi-progressbar > div',
    '.m3-progress-linear {',
    '.m3-progress-linear__indicator',
    '.m3-progress-linear--indeterminate',
    '.m3-progress-circular',
    '@keyframes m3-progress-linear-indeterminate',
    '@keyframes m3-progress-circular-spin'
  ])
    assert.ok(source.includes(selector), selector);

  assert.match(source, /@media \(prefers-reduced-motion: reduce\)[\s\S]*?\.m3-progress-circular/);
  assert.match(source, /@media \(forced-colors: active\)[\s\S]*?\.m3-progress-linear/);
  assert.match(source, /:dir\(rtl\) \.m3-progress-linear--indeterminate/);
});


test('Material 3 segmented buttons expose selected toggle states and accessible horizontal/vertical groups', () => {
  for (const declaration of [
    '--md-sys-component-segmented-button-container-color: var(--md-sys-color-surface)',
    '--md-sys-component-segmented-button-container-outline: var(--md-sys-color-outline)',
    '--md-sys-component-segmented-button-selected-container-color: var(--md-sys-color-secondary-container)',
    '--md-sys-component-segmented-button-selected-label-color: var(--md-sys-color-on-secondary-container)',
    '--md-sys-component-segmented-button-container-height: 2.5rem'
  ])
    assert.ok(source.includes(declaration), declaration);

  for (const selector of [
    '.m3-segmented-button {',
    '.m3-segmented-button__item',
    '.m3-segmented-button__item + .m3-segmented-button__item',
    '.m3-segmented-button__icon',
    '.m3-segmented-button__check',
    '[aria-pressed="true"]',
    '.m3-segmented-button--vertical',
    ':focus-visible',
    ':disabled'
  ])
    assert.ok(source.includes(selector), selector);

  assert.match(source, /@media \(pointer: coarse\)[\s\S]*?\.m3-segmented-button__item/);
  assert.match(source, /@media \(prefers-reduced-motion: reduce\)[\s\S]*?\.m3-segmented-button__item/);
  assert.match(source, /@media \(forced-colors: active\)[\s\S]*?\.m3-segmented-button/);
});


test('Material 3 FABs expose small, regular, large and extended primary-action variants', () => {
  for (const declaration of [
    '--md-sys-component-fab-container-color: var(--md-sys-color-primary-container)',
    '--md-sys-component-fab-content-color: var(--md-sys-color-on-primary-container)',
    '--md-sys-component-fab-small-size: 2.5rem',
    '--md-sys-component-fab-regular-size: 3.5rem',
    '--md-sys-component-fab-large-size: 6rem',
    '--md-sys-component-fab-extended-height: 3.5rem',
    '--md-sys-component-fab-container-elevation: var(--md-sys-elevation-level3)'
  ])
    assert.ok(source.includes(declaration), declaration);

  for (const selector of [
    '.m3-fab {',
    '.m3-fab__icon',
    '.m3-fab__label',
    '.m3-fab--small',
    '.m3-fab--large',
    '.m3-fab--extended',
    ':focus-visible',
    ':disabled'
  ])
    assert.ok(source.includes(selector), selector);

  assert.match(source, /@media \(hover: hover\)[\s\S]*?\.m3-fab:hover/);
  assert.match(source, /@media \(pointer: coarse\)[\s\S]*?\.m3-fab--small/);
  assert.match(source, /@media \(prefers-reduced-motion: reduce\)[\s\S]*?\.m3-fab/);
  assert.match(source, /@media \(forced-colors: active\)[\s\S]*?\.m3-fab/);
});


test('Material 3 Snackbar tokens and layouts use the active semantic palette', () => {
  for (const token of [
    '--md-sys-component-snackbar-container-color: var(--md-sys-color-inverse-surface)',
    '--md-sys-component-snackbar-content-color: var(--md-sys-color-inverse-on-surface)',
    '--md-sys-component-snackbar-action-color: var(--md-sys-color-inverse-primary)',
    '--md-sys-component-snackbar-container-shape',
    '--md-sys-component-snackbar-elevation'
  ])
    assert.ok(source.includes(token), token);

  for (const selector of [
    '.m3-snackbar-host',
    '.m3-snackbar',
    '.m3-snackbar__message',
    '.m3-snackbar__actions',
    '.m3-snackbar__action',
    '.m3-snackbar__dismiss',
    '[data-variant="success"]',
    '[data-variant="warning"]',
    '[data-variant="error"]',
    '[data-layout="multi-line"]',
    '[data-placement$="-center"]'
  ])
    assert.ok(source.includes(selector), selector);

  assert.match(source, /@media \(max-width: 600px\)[\s\S]*?\.m3-snackbar-host/);
  assert.match(source, /@media \(prefers-reduced-motion: reduce\)[\s\S]*?\.m3-snackbar/);
  assert.match(source, /\.main-left\.navigation-rail:not\(\.navigation-rail--expanded\)[\s\S]*?\.active::before/);
  assert.match(source, /@media \(forced-colors: active\)[\s\S]*?\.m3-snackbar/);
});


test('Material 3 Navigation Rail uses semantic surface, indicator and adaptive layout tokens', () => {
  for (const declaration of [
    '--md-sys-component-navigation-rail-width: 5rem',
    '--md-sys-component-navigation-rail-expanded-width: 15rem',
    '--md-sys-component-navigation-rail-indicator-color: var(--md-sys-color-secondary-container)',
    '--md-sys-component-navigation-rail-active-color: var(--md-sys-color-on-secondary-container)'
  ])
    assert.ok(source.includes(declaration), declaration);
  for (const selector of [
    '.main-left.navigation-rail',
    '.main-left.navigation-rail.navigation-rail--expanded',
    '.navigation-rail-toggle',
    '.nav-label'
  ])
    assert.ok(source.includes(selector), selector);
  assert.match(source, /@media \(min-width: 769px\)[\s\S]*?navigation-rail--expanded/);
  assert.match(source, /\.main-left\.navigation-rail:not\(\.navigation-rail--expanded\)[\s\S]*?\.active::before/);
  assert.match(source, /@media \(max-width: 768px\)[\s\S]*?navigation-rail-toggle/);
  assert.match(source, /@media \(prefers-reduced-motion: reduce\)[\s\S]*?navigation-rail/);
});

test('theme typography uses the local system stack without bundled font binaries', () => {
  const theme = fs.readFileSync(path.join(root, 'less/theme.less'), 'utf8');
  const fonts = fs.readFileSync(path.join(root, 'less/fonts.less'), 'utf8');
  const base = fs.readFileSync(path.join(root, 'htdocs/luci-static/no0bmaterial3/css/base.css'), 'utf8');
  const admin = fs.readFileSync(path.join(root, 'htdocs/luci-static/no0bmaterial3/css/admin.css'), 'utf8');
  const outputs = fs.readFileSync(path.join(root, 'less/components/outputs.less'), 'utf8');
  const openclash = fs.readFileSync(path.join(root, 'less/pages/openclash.less'), 'utf8');

  assert.match(theme, /--font-family-sans-serif:\s*"Roboto",\s*"Noto Sans".*system-ui/s);
  assert.match(theme, /--font-family-brand:\s*var\(--font-family-sans-serif\)/);
  assert.doesNotMatch([fonts, base, admin, outputs, openclash].join('\\n'), /Google Sans|GoogleSans-Regular|TypoGraphica/);

  for (const asset of ['GoogleSans-Regular.woff2', 'TypoGraphica.woff2'])
    assert.equal(
      fs.existsSync(path.join(root, 'htdocs/luci-static/no0bmaterial3/fonts', asset)),
      false,
      asset + ' must not be bundled'
    );
});

# Developing No0bMaterial3

[简体中文](DEVELOPMENT_ZH.md) · [README](../README.md)

## Project identity

No0bMaterial3 is an OpenWrt LuCI theme package.

Package name: `luci-theme-no0bmaterial3`

Theme identifier: `no0bmaterial3`

The package has its own UCI configuration, RPC services, ACL definition,
menu entry, static resources and LuCI template namespace.

## Build with OpenWrt

Use an OpenWrt build tree with the LuCI feed configured.

When the package is integrated through the LuCI feed:

```sh
cd ~/openwrt-24.10
make menuconfig
make package/feeds/luci/luci-theme-no0bmaterial3/compile V=s
```

When the package source is placed directly under `package/`, use the
corresponding direct package path instead.

Select No0bMaterial3 under the LuCI theme package options in menuconfig.

Build outputs depend on the configured OpenWrt target, package manager,
SDK and feed revisions. An SDK build for another OpenWrt release does not
prove compatibility with every firmware version.

## Source tree

| Path | Purpose |
| --- | --- |
| `Makefile` | Package identity, dependencies and metadata |
| `less/material3-tokens.css` | Material 3 semantic color, typography, spacing, shape, elevation and motion token source |
| `htdocs/luci-static/no0bmaterial3/css/material3-tokens.css` | Packaged token stylesheet generated from the source above |
| `htdocs/luci-static/no0bmaterial3/` | Theme CSS, images, backgrounds and icons (system font stack; no bundled font binaries) |
| `htdocs/luci-static/resources/` | LuCI JavaScript modules and views |
| `ucode/template/themes/no0bmaterial3/` | LuCI theme templates |
| `root/etc/config/no0bmaterial3` | Default UCI configuration |
| `root/usr/libexec/rpcd/` | RPC service implementations |
| `root/usr/share/rpcd/acl.d/` | RPC, UCI and file permissions |
| `root/usr/share/luci/menu.d/` | LuCI menu registration |
| `root/usr/share/ucode/luci/` | Theme Ucode modules |
| `po/` | Translation catalogs |
| `tests/` | Automated tests |
| `tools/` | Theme asset generation |
| `.github/workflows/` | CI and release workflows |
| `.github/scripts/` | Validation and release scripts |

## Runtime configuration

The theme configuration is stored at `/etc/config/no0bmaterial3`.

The LuCI settings menu node is `admin/system/no0bmaterial3-config`.

The theme uses these RPC services:

- `luci.no0bmaterial3`
- `luci.no0bmaterial3_appearance`
- `luci.no0bmaterial3_branding`
- `luci.no0bmaterial3_wallpaper`

Static resources use `/www/luci-static/no0bmaterial3/`.

Ucode modules use the `luci.no0bmaterial3-*` namespace.

The default palette is Antique Celadon. Material 3 Default and custom primary
colors are available as alternatives, alongside Adaptive/Comfortable/Compact
density settings.
The selected density is exposed on the document root as `data-density`. Adaptive
density responds to viewport width; coarse-pointer controls retain a comfortable
touch target.

Keep new runtime interfaces consistent with these identities. Do not
reintroduce old Argon package, UCI, RPC or static-resource identifiers.

## Styles and theme assets

LESS sources maintain the theme styles. Generated stylesheets are shipped in
`htdocs/luci-static/no0bmaterial3/css/`.

After changing LESS files, rebuild the committed assets:

```sh
npm install --global less@4.1.3
sh tools/build-theme-assets.sh
```

Review `base.css`, `admin.css`, `cascade.css`, `material3-tokens.css` and `js-version`. The Material 3 token stylesheet is copied from `less/material3-tokens.css` by the build script. Do not edit the packaged copy instead of updating its source.

Page-specific LuCI and plugin adapters live in `less/pages/` and are
registered through `less/page-fix.less`. Keep shared components in
`less/components/`; page adapters should only handle markup or behavior that
is unique to a page or application. The `tests/page-adapters.test.js` check
ensures every page adapter is imported exactly once and that the adapter layer
remains between shared components and responsive rules.

Material 3 semantic component roles are authored in
`less/material3-tokens.css` and packaged as
`htdocs/luci-static/no0bmaterial3/css/material3-tokens.css`. Use those roles
for cards, forms, buttons, navigation, tabs, menus, dialogs, status feedback,
tables, tooltips and data-visualization series. Preserve plugin-specific DOM
and state markers, but map their presentation to the active palette where
possible.


### Material 3 range slider

The native LuCI `RangeSlider` widget renders `.cbi-range-slider` with an
`input[type="range"]`, a `cbi-range-slider-value` output, and optional
calculated output/unit elements. Keep that markup and LuCI's own input/change,
validation and submission behavior intact.

The theme styles the native control with Material 3 active/inactive rails,
a primary handle, a tonal value output, keyboard focus, disabled and
forced-color states. A small progressive-enhancement script updates only the
visual rail progress for dynamically inserted sliders; it does not own or
rewrite the slider value.

### Material 3 Navigation Rail

The desktop shell uses a single LuCI menu tree in `#mainmenu`. On desktop
(`min-width: 769px`), `.main-left.navigation-rail` starts as an 80px
icon-and-label rail. The `.navigation-rail-toggle` button expands it to the
full 240px sidebar and collapses it back. The expanded preference is stored
under `no0bmaterial3-navigation-rail` in local storage; storage failures fall
back to the compact rail for the current page.

Top-level items retain native links or buttons, translated text labels,
`title` tooltips, active-page semantics and submenu ARIA state. Selecting a
top-level group while the rail is compact first expands the rail so its child
items remain visible and operable. Submenu links and tab navigation continue
to be rendered by LuCI's existing menu tree; no duplicate menu is created.

At 768px and below, the rail toggle is hidden and the existing modal drawer
interaction remains in control. Reduced-motion and forced-color preferences
are respected. The rail is a progressive enhancement: if its JavaScript is
unavailable, the original expanded sidebar remains usable.

### Material 3 Snackbar

Use `window.No0bMaterial3Snackbar.show({ message, ...options })` for a
brief, non-blocking status message. The API creates a live-region host only
when the first message is shown; it does not replace or intercept LuCI's
native notifications.

Options include `variant` (`default`, `success`, `warning`, or `error`),
`placement` (`bottom-start`, `bottom-center`, `bottom-end`,
`top-start`, `top-center`, or `top-end`), `layout`
(`single-line`, `multi-line`, or automatic), `timeout` in milliseconds,
`dismissible`, `dismissLabel`, and an optional `action` object with
`label` and either `onClick` or a root-relative/HTTP(S) `href`. A timeout
of `0` keeps a message visible until it is dismissed. Messages pause their
timeout while hovered, focused, or the document is hidden. At most three
messages are shown per placement; older messages are removed when the stack
exceeds that limit.

Error messages use an assertive alert announcement; other variants use a
polite status announcement. Message strings are inserted as text, not HTML.
Pass a translated `dismissLabel` from the consuming view when localizing the
close control. Use Snackbar for concise feedback, not for critical decisions
or content that requires a modal confirmation.

### Material 3 floating action buttons

Use FABs sparingly for the single most important action in a view. Choose
`.m3-fab` for the regular icon button, with `.m3-fab--small`,
`.m3-fab--large`, or `.m3-fab--extended` for the corresponding size and
labelled variant. Put an icon inside `.m3-fab__icon`; extended FABs can add a
text node inside `.m3-fab__label`.

Use a native `button type="button"` for an in-place action or an `a` element
when the action navigates. Icon-only FABs need an accessible name
(`aria-label`); do not add redundant `role="button"` to native buttons or
links. Keep the placement and safe-area spacing owned by the page-level view
rather than fixing all FABs globally. The variants inherit the active
Material 3 semantic palette and elevation, with focus, disabled, coarse-pointer,
reduced-motion and forced-color treatments.

### Material 3 segmented buttons

Use a labelled `role="group"` wrapper with `.m3-segmented-button` and
native `button type="button"` children using `.m3-segmented-button__item`.
Expose each toggle state with `aria-pressed="true|false"`; the consuming
view owns the selection logic and updates this state. This supports both
single-choice and multi-choice groups without replacing native keyboard or
button behavior.

Optional children use `.m3-segmented-button__icon`,
`.m3-segmented-button__label`, and `.m3-segmented-button__check`.
Use `.m3-segmented-button--vertical` for a vertical group. Keep accessible
names on icon-only buttons and do not use this component as a replacement
for page navigation tabs. The component follows active semantic colors,
keyboard focus, disabled state, coarse-pointer touch targets, reduced-motion
preferences and forced-color mode.

### Material 3 progress indicators

Native LuCI upload progress remains compatible with `.cbi-progressbar`: the
parent `title` supplies the visible percentage label and its child element's
inline width is updated by LuCI's upload handler. Do not replace that native
markup or intercept its upload events.

Reusable progress markup uses `.m3-progress-linear` with a
`.m3-progress-linear__indicator` child. Determinate progress exposes
`role="progressbar"`, an accessible name, `aria-valuemin`,
`aria-valuemax` and `aria-valuenow`; set the indicator width to the current
percentage. Indeterminate progress uses
`.m3-progress-linear--indeterminate` and omits `aria-valuenow`.

Use `.m3-progress-circular` for a circular indeterminate indicator with
`role="progressbar"` and an accessible label. The components inherit the
active semantic palette and include RTL, reduced-motion and forced-color
treatments.

### Material 3 chips

Reusable chip markup uses the `.m3-chip` class with one variant modifier:

- `.m3-chip--assist` for contextual actions.
- `.m3-chip--filter` for selectable filters; expose selection with
  `aria-pressed="true|false"`.
- `.m3-chip--input` for entered values, with an optional avatar/icon and
  a separately focusable `.m3-chip__remove` button.
- `.m3-chip--suggestion` for suggested actions or query refinements.

Use `.m3-chip__label`, `.m3-chip__icon`, and `.m3-chip__avatar` for
consistent internal alignment. Use native buttons for interactive chips and
retain their native keyboard behavior. The component follows the active
semantic palette, density-independent 32px base height, coarse-pointer touch
targets, reduced-motion preferences and forced-color mode. This API is
additive; existing LuCI `.label`, `.badge` and `.cbi-badge` classes keep
their current meaning.

## LuCI templates and Ucode

Theme templates are stored in `ucode/template/themes/no0bmaterial3/`.
Ucode modules are installed under `root/usr/share/ucode/luci/` and use the
`luci.no0bmaterial3-*` namespace.

Keep imports, template paths and module names aligned. Login templates must
not import modules that are only available on authenticated admin pages.

Use a Ucode executable compatible with the target runtime and provide its
required shared libraries and modules. Host-side syntax checks do not replace
testing on the target firmware.

## Translations

Translation catalogs are stored in `po/<locale>/no0bmaterial3.po` and the
template catalog is `po/templates/no0bmaterial3.pot`.

Translation packages use the `luci-i18n-no0bmaterial3-*` naming scheme.

Validate catalogs with GNU gettext:

```sh
for file in po/*/no0bmaterial3.po; do
    msgfmt --check -o /dev/null "$file"
done
```

Keep the POT synchronized with source messages. Review untranslated and
fuzzy entries before a release.

## Automated checks

Run the JavaScript and Python tests from the theme source root:

```sh
node --test tests/*.test.js
python3 -m unittest discover -s tests -p 'test_*.py'
```

The CI check script also validates shell and Ucode syntax and compares
generated assets with committed files:

```sh
UCODE_BIN=/path/to/compatible/ucode sh .github/scripts/check_theme.sh
```

Ensure the selected Ucode binary can load the required runtime modules.
Run checks in a clean candidate copy and inspect their output.

## Release workflow

Stable releases use the repository's GitHub Actions workflows. The configured
workflow builds theme and translation packages using the SDK and package
formats defined in the workflow files, validates artifacts and publishes
a GitHub Release.

Release scripts update package version metadata, README release-status
markers and project release history. Preview releases do not update stable
release documentation.

Users download published packages from GitHub Releases and install them
with the firmware's native package manager. No in-router theme updater is
required.

Check workflow configuration before changing SDK versions, package formats,
release branches or release automation.

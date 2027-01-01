# No0bMaterial3 — Master Prompt Alignment Audit

**Audit date:** 2026-12-27  
**Candidate:** `0.1.1-r15`  
**Source branch:** `phase-2.4-prebuild-acceptance-audit`  
**Basis:** Master Prompt v2.0 retained in the project conversation/library, current No0bMaterial3 repository source, source CI run #102, and the read-only router package snapshot dated 2026-12-24.

## 1. Canonical project identity

The retained Master Prompt v2.0 still names the project `No0bMaterial`, package `luci-theme-no0bmaterial`, and theme ID `no0bmaterial`. The active repository and later project decision use:

- Product name: **No0bMaterial3**
- Package: `luci-theme-no0bmaterial3`
- Theme ID / static directory: `no0bmaterial3`
- Target: OpenWrt 24.10.8 x86/64
- Runtime: native LuCI templates, CSS, JavaScript and Ucode

For ongoing work, the repository identity is treated as the later canonical rename. The older Master Prompt text should not be copied literally into current package metadata or source identifiers.

## 2. Requirement traceability

| Master Prompt area | Current source evidence | Audit result |
|---|---|---|
| Native LuCI theme | OpenWrt package Makefile, custom immediate postinst registration, first-boot UCI defaults fallback, Ucode templates, menu and RPC registration | Source implementation and registration regression tests present; install/upgrade runtime QA remains pending |
| Preserve LuCI behavior | Native LuCI pages and widgets are styled/adapted; no replacement LuCI backend | Source intent present; live functional QA pending |
| Material 3 Expressive + Antique Celadon | Semantic token source, color/palette generator, component styles, 35-seed light/dark contrast regression and shared-component semantic color audit | Source and automated contrast/component token tests pass; visual/browser acceptance pending |
| Typography and asset redistribution | System stack uses local Roboto/Noto Sans/platform fallbacks; no WOFF2 binaries are bundled; unverified bg1.webp removed and replaced with project-created SVG; 40 inherited assets are blob-identical to Argon and 5 rebranded/3 project-only assets are recorded | Source and asset provenance regression tests added; browser typography/background QA pending |
| Light, Dark and System modes | Shared theme tokens and appearance RPC/UI | Source implementation and automated tests present |
| Adaptive Density | UCI default uses `adaptive`; token and settings tests cover adaptive/comfortable/compact | Source implementation and automated tests present |
| Adaptive Navigation | Existing LuCI menu tree, responsive sidebar/rail behavior, mobile drawer, focus restoration, locked CSS/JS 768px/769px boundary and safe-area handling with `viewport-fit=cover` | Source implementation, breakpoint and safe-area regressions passed on both OpenWrt targets in run #188; live viewport acceptance pending |
| Component library | Shared controls, forms, tables, overlays, chips, progress indicators, segmented buttons, FAB and Snackbar styles | Broad source coverage; page-by-page live QA pending |
| Dashboard / System Overview | `less/pages/dashboard.less`, `less/pages/overview.less`, and the native overview enhancement `no0bmaterial3-overview.js` are present | Source styling/enhancement exists; the Master Prompt requires browser testing of Dashboard and System Overview, so live desktop/mobile acceptance remains pending. The captured package list did not show an optional `luci-mod-dashboard` add-on. |
| Third-party integration | 69 page-specific LESS adapters plus shared LuCI compatibility styles; route-scoped adapters cover 3ginfo-lite, modemdata, AdGuard Home, Nikki, Internet Detector, SMS Tool JS, Tomato Tunnel, Bandix Plus, Crontab Wizard and Remote Pro | Partial: see `DEVICE-COMPATIBILITY-INVENTORY.md`; 15 of 16 recorded apps have dedicated source adapters. RAMFree has no rendered UI and no page adapter is applicable. Live page QA remains pending |
| Modem pages | `less/pages/3ginfo-lite.less` and `less/pages/modemdata.less`; adapters are scoped to their menu route families and use semantic tokens | Source adapters and regression tests added; live-browser acceptance and modemdata offline BTS-map behavior remain pending |
| AdGuard Home / Nikki | `less/pages/adguardhome.less` styles the native service-status output; `less/pages/nikki.less` styles the CBI editor and live log textareas | Source adapters and scoped regression tests added; live-browser acceptance remains pending |
| Internet Detector | `less/pages/internet-detector.less` adapts the native Overview status include to Material 3 success/error semantic roles | Source adapter and regression test added; live-browser acceptance remains pending |
| SMS Tool JS | `less/pages/sms-tool-js.less` styles modem-message table, command output and responsive layout | Source adapter and regression test added; live-browser acceptance pending |
| Crontab Wizard | `less/pages/crontab-wizard.less` adapts its five-field cron builder, multiselects, preview and actions | Source adapter and regression test added; live-browser acceptance pending |
| Tomato Tunnel | `less/pages/tomato-tunnel.less` maps the app's own panels, charts, status and logs to Material 3 semantic roles | Source adapter and regression test added; live-browser acceptance pending |
| Bandix Plus | `less/pages/bandix-plus.less` bridges both add-on theme classes to live Material 3 tokens | Source adapter and regression test added; live-browser acceptance pending |
| Accessibility | Automated tests cover keyboard/focus/ARIA behavior; tokens include reduced-motion, increased-contrast and forced-colors rules; read-only browser snapshot helper added | Source coverage present; real-browser and screen-reader acceptance pending |
| Performance | Vanilla LuCI modules and scoped DOM enhancement; build/check scripts perform syntax and behavior checks | Partial: no current live router CPU/RAM/polling profile is recorded |
| Offline operation | Local wallpaper option and local assets exist; online wallpaper RPC is optional and configured off by default in shipped UCI defaults | Source design supports offline core use; complete network-disabled runtime test pending |
| Backup and rollback | Theme configuration preservation, upgrade keep rules, idempotent immediate postinst registration and first-boot fallback tests exist; neither path changes the active theme | Source-level safety present; end-to-end install/upgrade/rollback validation pending |
| Documentation | README, development guide, release history, upstream-origin record, asset provenance, device compatibility, browser QA and pre-build acceptance documents | Present; continue updating as findings are closed |

## 3. Source lineage and independence

The repository has an independent package identity, UCI namespace, RPC services, static-resource namespace and LuCI template namespace. The package dependency list does not include `luci-theme-argon`, and the test suite explicitly checks that the old Argon package/configuration is not migrated or installed as a compatibility package.

However, source files still retain documented Argon provenance and historical compatibility identifiers. Examples include upstream copyright/provenance comments in LESS/Ucode templates, Argon-named DOM hooks and selectors, and the archived upstream history. `docs/UPSTREAM_ORIGIN.md` explicitly records inherited or adapted components/assets.

This is not evidence of a runtime dependency on the Argon package. It is evidence that the source history is not a completely clean-room implementation. Preserve all applicable license and copyright notices. Do not delete or rename compatibility hooks without proving their consumers and impact.

The latest available read-only router snapshot (2026-12-27) reports the active LuCI media path as `/luci-static/no0bmaterial3` and the installed package as `0.1.1-r11`. UCI also lists `NoobGlass` and `Argon` as registered theme choices; registration does not mean either is active. The same snapshot records `luci-theme-argon` and `luci-app-argon-config` as installed legacy packages. This candidate does not use NoobGlass design, source, templates, assets or dependencies, and the No0bMaterial3 package retains its separate package/UCI/RPC/static namespaces. Device installation is not inferred from source candidate progress: r15 has not been installed.


## 4. Router state clarification

The latest available device snapshot dated 2026-12-27 reports:
- Active theme path: `/luci-static/no0bmaterial3`.
- Installed No0bMaterial3 package: `0.1.1-r11`.
- `luci-theme-argon` and `luci-app-argon-config` remain installed.
- `NoobGlass` and `Argon` are registered in `luci.themes`, but are not the active `mediaurlbase` in that snapshot.
- No `luci-mod-dashboard` package was found in the captured installed-package list.

This is a dated snapshot, not a live query. It does not authorise router-side changes. Do not assume that r15 is installed.

## 5. Source CI evidence

GitHub Actions runs #106, #114, #170, #188 and final source run #200 verified the successive source-check batches:

- Run #106 added Material 3 semantic contrast checks across 35 palette seeds; both OpenWrt source/runtime jobs passed.
- Run #114 validated the font cleanup and refreshed cache fingerprints; both OpenWrt source/runtime jobs passed.
- Run #170 validated the 68-adapter source set, SMS global-style isolation and generated stylesheet parity; both OpenWrt source/runtime jobs passed. The package-build job was skipped by design.
- Run #188 validated safe-area viewport/layout support, all current LESS output and source regression tests on both OpenWrt targets; package-build remained skipped.
- Run #200 validated the final r15 source candidate, project-owned SVG wallpaper fallback, updated login/Bing tests, current generated assets and all source tests on both OpenWrt targets; package-build remained skipped.
- Run #208 validated the package-specific immediate theme-registration postinst and root-staging guard on both OpenWrt targets; package-build remained skipped.
- Run #197 (`52148021255`, PR-head commit `62d0689a05e6dad6d477531360d030d3054d57f5`) reran the current PR-head source/runtime checks successfully on OpenWrt 24.10.8 and 25.12.7; package-build remained skipped. This confirms source CI only, not live-browser or router acceptance.
- Package-build jobs were skipped by the explicit gate in both runs.

The source check script validates JavaScript syntax, shell and Ucode module compilation, generated stylesheet consistency, Node tests and Python tests. This is strong source-level evidence, but not browser screenshot evidence or a live router acceptance result.

## 6. Font provenance finding and resolution

The previous candidate bundled Google Sans and TypoGraphica WOFF2 files without
a repository-level record proving the exact binary source and matching
redistribution terms. Sharkshock's official licensing page says commercial
use requires a separate license; the Google Sans source project publishes
its font under the SIL Open Font License, but the exact former repository
binary could not be tied to a specific upstream build.

The current audit branch removes both binaries and their `@font-face`
declarations. It uses the local system stack `Roboto`, `Noto Sans`,
Microsoft Yahei/WenQuanYi and platform UI sans-serif fallbacks. Technical
outputs and OpenClash editors use a local monospace stack. This removes
remote-font dependence and avoids distributing font binaries whose exact
provenance was not documented.

The change is covered by a regression test and is subject to the source CSS
rebuild/consistency check in CI. If a bundled font is reintroduced later, add
its exact upstream version, license text and provenance before packaging.

## 7. Known work remaining before package build

1. Complete browser QA of Dashboard and System Overview, as explicitly required by the Master Prompt. Confirm native overview data and layout render correctly; do not invent static values or replace native LuCI behavior.
2. Remote Pro's installed route and rendered DOM are now documented, and its CSS adapter is implemented. Live visual/functional acceptance remains in Gate G; RAMFree has no rendered UI to theme.
3. Live-check all ten new route-scoped adapters (3ginfo-lite, modemdata, AdGuard Home, Nikki, Internet Detector, SMS Tool JS, Tomato Tunnel, Bandix Plus, Crontab Wizard and Remote Pro); confirm native page behavior, polling and RPC remain intact.
4. Complete browser visual QA across the viewport, appearance and density matrix.
5. Perform browser accessibility checks with keyboard, reduced motion and forced colors.
6. Capture actual router resource usage and polling behavior under representative dashboard and add-on pages.
7. Verify offline core operation with external access unavailable; online wallpaper should fail safely to a local fallback.
8. Verify backup/rollback procedures with an actual package candidate after the final build, not by inference from source-only tests.

## 8. Build policy

Do not build IPK or APK until the pre-build acceptance matrix items above have evidence and have been reviewed. The PR package-build job requires the explicit `build-packages` label. The package workflow's manual dispatch remains available for the final build stage. Do not add the label or dispatch the workflow during this audit.

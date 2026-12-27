# No0bMaterial3 — Master Prompt Alignment Audit

**Audit date:** 2026-12-27  
**Candidate:** `0.1.1-r14`  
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
| Native LuCI theme | OpenWrt package Makefile, Ucode theme templates, UCI defaults, menu and RPC registration | Source implementation present |
| Preserve LuCI behavior | Native LuCI pages and widgets are styled/adapted; no replacement LuCI backend | Source intent present; live functional QA pending |
| Material 3 Expressive + Antique Celadon | Semantic token source, color/palette generator, component styles, 35-seed light/dark contrast regression | Source and automated contrast tests pass; visual/browser acceptance pending |
| Typography and font redistribution | System stack uses Roboto/Noto Sans/platform sans-serif fallbacks; no WOFF2 fonts are bundled | Source decision implemented and regression test added; browser typography QA pending |
| Light, Dark and System modes | Shared theme tokens and appearance RPC/UI | Source implementation and automated tests present |
| Adaptive Density | UCI default uses `adaptive`; token and settings tests cover adaptive/comfortable/compact | Source implementation and automated tests present |
| Adaptive Navigation | Existing LuCI menu tree, responsive sidebar/rail behavior, mobile drawer behavior and navigation tests | Source implementation and automated tests present |
| Component library | Shared controls, forms, tables, overlays, chips, progress indicators, segmented buttons, FAB and Snackbar styles | Broad source coverage; page-by-page live QA pending |
| Overview / dashboard | Native LuCI overview styles and an optional `luci-mod-dashboard` adapter exist; the overview helper augments native interface counters | Partial: the 2026-12-27 package snapshot contains no `luci-mod-dashboard` entry, and source does not demonstrate a dedicated data-backed No0bMaterial3 dashboard with all requested memory/storage/CPU/uptime/interface cards and charts |
| Third-party integration | 59 page-specific LESS adapters plus shared LuCI compatibility styles | Partial: see `DEVICE-COMPATIBILITY-INVENTORY.md`; 10 of 16 packages from the recorded device snapshot have no clearly matching dedicated adapter |
| Modem pages | No clearly matching adapters for recorded `luci-app-3ginfo-lite` or `luci-app-modemdata` in current `less/pages/` inventory | Gap: inspect actual routes/DOM before adding scoped adapters |
| Accessibility | Automated tests cover parts of keyboard/focus/ARIA behavior; CSS includes reduced-motion and forced-colors rules | Source coverage present; real-browser accessibility acceptance pending |
| Performance | Vanilla LuCI modules and scoped DOM enhancement; build/check scripts perform syntax and behavior checks | Partial: no current live router CPU/RAM/polling profile is recorded |
| Offline operation | Local wallpaper option and local assets exist; online wallpaper RPC is optional and configured off by default in shipped UCI defaults | Source design supports offline core use; complete network-disabled runtime test pending |
| Backup and rollback | Theme configuration preservation, upgrade keep rules and non-destructive registration tests exist | Source-level safety present; end-to-end rollback validation pending |
| Documentation | README, development guide, release history, upstream-origin record and this audit matrix | Present; continue updating as findings are closed |

## 3. Source lineage and independence

The repository has an independent package identity, UCI namespace, RPC services, static-resource namespace and LuCI template namespace. The package dependency list does not include `luci-theme-argon`, and the test suite explicitly checks that the old Argon package/configuration is not migrated or installed as a compatibility package.

However, source files still retain documented Argon provenance and historical compatibility identifiers. Examples include upstream copyright/provenance comments in LESS/Ucode templates, Argon-named DOM hooks and selectors, and the archived upstream history. `docs/UPSTREAM_ORIGIN.md` explicitly records inherited or adapted components/assets.

This is not evidence of a runtime dependency on the Argon package. It is evidence that the source history is not a completely clean-room implementation. Preserve all applicable license and copyright notices. Do not delete or rename compatibility hooks without proving their consumers and impact.

The router's active theme at the 2026-12-24 audit snapshot was a separate theme. No NoobGlass design, source, template or asset is intentionally introduced by this candidate. The project must continue to use the active theme only as a temporary safety fallback and not copy its implementation.


## Router state clarification

The latest available device snapshot dated 2026-12-27 reports:
- Active theme path: `/luci-static/no0bmaterial3`.
- Installed No0bMaterial3 package: `0.1.1-r11`.
- `luci-theme-argon` and `luci-app-argon-config` remain installed.
- `NoobGlass` and `Argon` are registered in `luci.themes`, but are not the active `mediaurlbase` in that snapshot.
- No `luci-mod-dashboard` package was found in the captured installed-package list.

This is a dated snapshot, not a live query. It does not authorise router-side changes. Do not assume that r14 is installed.

## 4. Source CI evidence

GitHub Actions runs `52128315426` (#106) and `52129273862` (#114) verified the latest source-check batches:

- Run #106 added Material 3 semantic contrast checks across 35 palette seeds; both OpenWrt source/runtime jobs passed.
- Run #114 validated the font cleanup, regenerated LESS output and refreshed cache fingerprints; both OpenWrt source/runtime jobs passed.
- Package-build jobs were skipped by the explicit gate in both runs.

The source check script validates JavaScript syntax, shell and Ucode module compilation, generated stylesheet consistency, Node tests and Python tests. This is strong source-level evidence, but not browser screenshot evidence or a live router acceptance result.

## 5. Font provenance finding and resolution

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

## 5. Known work remaining before package build

1. Complete the dashboard/Overview decision: confirm whether native LuCI overview styling is sufficient or whether the Master Prompt's complete, data-backed dashboard is still required as a dedicated theme view. Do not use static placeholder values.
2. Inspect missing third-party pages from the device inventory, prioritizing 3ginfo-lite and modemdata.
3. Confirm every major adapter preserves native page behavior and remains within scoped selectors.
4. Complete browser visual QA across the viewport, appearance and density matrix.
5. Perform browser accessibility checks with keyboard, reduced motion and forced colors.
6. Capture actual router resource usage and polling behavior under representative dashboard and add-on pages.
7. Verify offline core operation with external access unavailable; online wallpaper should fail safely to a local fallback.
8. Verify backup/rollback procedures with an actual package candidate after the final build, not by inference from source-only tests.

## 6. Build policy

Do not build IPK or APK until the pre-build acceptance matrix items above have evidence and have been reviewed. The PR package-build job requires the explicit `build-packages` label. The package workflow's manual dispatch remains available for the final build stage. Do not add the label or dispatch the workflow during this audit.

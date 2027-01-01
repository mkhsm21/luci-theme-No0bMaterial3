# No0bMaterial3 — Pre-build Acceptance Matrix

**Candidate:** `0.1.1-r17`  
**Working branch:** `phase-2.4-prebuild-acceptance-audit`  
**Parent candidate:** `phase-2.3.13-r14-progressbar-responsive` (baseline)  
**Purpose:** complete source, design, compatibility, accessibility, documentation and pre-install QA before intentionally building release IPK/APK packages.

This document separates checks that can be completed before packaging from checks that, by definition, require a built package or a live OpenWrt installation. A successful source test is not evidence of visual correctness on every LuCI page or third-party application.

## 1. Build policy

- Routine pull-request CI runs source validation only.
- The reusable package build is gated by the explicit `build-packages` pull-request label.
- `.github/workflows/package-build.yml` retains `workflow_dispatch` for the final, deliberate package-build stage.
- Do not add the `build-packages` label or manually dispatch package builds until every pre-build gate in this matrix is reviewed and closed.
- Package artifacts created by workflow run `52126142108` predate this gate. They are preliminary outputs, not approved for installation or release.

## 2. Current verified baseline

> **r15 artifact disposition:** Run #52225223201 produced IPK/APK artifacts and all workflow package checks passed. A subsequent direct inspection of the IPK's generated `postinst-pkg` found that Make had expanded `IPKG_INSTROOT` to an empty string, removing the root/image-staging guard. Treat both r15 artifacts as superseded and **not approved for installation**. Candidate r16 preserves the shell variable with Make escaping (`${IPKG_INSTROOT}`) and adds a regression assertion plus a package-content check for the IPK guard.

> **Working-tree delta after r16:** the Remote Pro adapter, its regression test, regenerated `admin.css` and updated `cascade.css` were added after the previously accepted r16 artifacts were built. Those existing IPK/APK artifacts do not contain this delta. The 175/175 local source-test pass does not replace a new source CI run or a later package build.\n\n> **Candidate revision:** `PKG_RELEASE` is advanced from 16 to 17 before rebuilding. This avoids publishing changed package contents under the already-built `0.1.1-r16` version; the prior r16 artifacts remain historical verification evidence only.

> **r16 artifact acceptance:** Latest build run [#52228697899](https://github.com/mkhsm21/luci-theme-No0bMaterial3/actions/runs/52228697899) completed successfully for both OpenWrt targets. The IPK artifact [#18023447296](https://github.com/mkhsm21/luci-theme-No0bMaterial3/actions/runs/52228697899/artifacts/18023447296) and APK artifact [#18023751717](https://github.com/mkhsm21/luci-theme-No0bMaterial3/actions/runs/52228697899/artifacts/18023751717) each contain the theme package plus 16 translation packages; all 17 SHA256SUMS entries in each ZIP were independently verified. Direct IPK inspection confirms package version `0.1.1-r16`, executable UCI defaults, unchanged active-theme selection, standard `default_postinst`, preserved `IPKG_INSTROOT` guard, and no bundled font binaries. The APK workflow additionally inspects the APK v3 `scripts.post-install` metadata and passes only when the same staging guard is present and non-empty. These are build-acceptance artifacts only; browser QA, router installation and rollback are still pending.

> **r17 final build acceptance:** GitHub Actions run [#53005505986 / #285](https://github.com/mkhsm21/luci-theme-No0bMaterial3/actions/runs/53005505986) completed successfully for OpenWrt 24.10.8 IPK and OpenWrt 25.12.7 APK, with both source-check jobs passing. IPK artifact [#18348799621](https://github.com/mkhsm21/luci-theme-No0bMaterial3/actions/runs/53005505986/artifacts/18348799621) and APK artifact [#18346913891](https://github.com/mkhsm21/luci-theme-No0bMaterial3/actions/runs/53005505986/artifacts/18346913891) each contain one main theme package and 16 translation packages. The IPK ZIP was downloaded and independently inspected: all 17 SHA256SUMS entries pass; main package is `luci-theme-no0bmaterial3_0.1.1-r17_all.ipk` (128,889 bytes; SHA-256 `182236d8665fe06fc70271bcfd2836bed1403ddd39aa326181d26a9ecc2362a0`); all 16 translation package names/versions pass; package identity, architecture, dependencies, standard `default_postinst`, executable UCI defaults, active-theme preservation, `IPKG_INSTROOT` guard, conffile declaration, generated CSS/wordmark payload and absence of bundled font binaries pass direct inspection. The IPK artifact ZIP SHA-256 is `6cd14811d73938bb27a340fd47222617be96e4b47527b4ccc1cab0d14565a52e`. Router installation and post-install runtime acceptance remain pending.


| Area | Evidence | State |
|---|---|---|
| Package identity | `Makefile`: `luci-theme-no0bmaterial3`, `0.1.1-r17`, architecture metadata remains package-managed | Verified in source |
| Progress-bar sizing fix | Source and packaged token stylesheet use `min-width: 0`; no remaining `min-width: 10rem` in the token stylesheet | Verified |
| Generated asset parity | LESS source and generated base/admin/cascade/token CSS plus JS resource fingerprints matched in final source CI run #200 (`52148303276`) | Passed |
| OpenWrt 24.10.8 source/runtime checks | GitHub Actions run `52148303276` (#200), job `check (24.10.8, 3f64c8089bf3ea4847c96b91df09fbfcaec19e1d)` | Passed |
| OpenWrt 25.12.7 source/runtime checks | GitHub Actions run `52148303276` (#200), job `check (25.12.7, b885dd0fe1e974551fb1233ca5f3aa74d80b74d9)` | Passed |
| Palette contrast regression | Light/dark Material 3 semantic foreground pairs across 35 seeds; text pairs ≥4.5:1 and outline ≥3:1; CI run #106 | Passed |
| Font redistribution policy | Removed Google Sans and TypoGraphica WOFF2 assets (67,588 bytes); system font stack and local monospace fallbacks; regression coverage in `tests/design-tokens.test.js` | Verified in source; live-browser typography QA pending |
| Source adapter import integrity | 69 files in `less/pages/`, 69 corresponding imports in `less/page-fix.less`, zero missing or orphan imports | Verified in current working tree; full source regression passed |
| SMS global style isolation | Non-SMS native table and checkbox overrides cover the unscoped rules injected by `readsms.js`; tested in run #170 | Passed |
| Browser QA procedure | Read-only diagnostics helper, regression test and route/viewport acceptance guide added | Tooling present; actual browser evidence remains pending |
| Safe-area responsive regression | `tests/safe-area-layout.test.js`; CSS compile and both OpenWrt source targets in run #188 (`52145809158`) | Passed |
| Immediate theme registration | Custom package postinst runs the shared idempotent registration script only for runtime installs/upgrades; root/image staging skips it and keeps the first-boot `uci-defaults` fallback. Runtime/staging shell test passed in run #208 (`52150001401`) | Passed |
| Semantic shared-component colors | `tests/semantic-color-usage.test.js`; CI run #182 (`52144994690`) with generated CSS sync validated separately by run #188 | Passed |
| Login background fallback | `background-default.svg` is project-created; `bg1.webp` removed; login local/online fallback and Bing tests passed in CI run #200 | Passed |
| Package-build gate and acceptance | Run #53005505986 (#285): both IPK 24.10.8 and APK 25.12.7 jobs; source-checks and package identity/payload/translation checks passed. r17 IPK ZIP and all 17 package checksums independently verified. | Passed; router installation and post-install runtime QA pending |
| Router changes | No router or installed package changes were made during this audit | Not performed |

## 3. Existing source coverage (do not repeat without a specific failure)

The repository already contains automated coverage for the following areas. The audit must confirm that the tests still correspond to the current implementation and that any new requirement is covered; mere file existence is not enough.

### Design system and theming
- Semantic Material 3 tokens, typography roles, 4px spacing, shape, elevation, motion and state-layer roles: `less/material3-tokens.css`, `tests/design-tokens.test.js`.
- Seed-derived light/dark palette generation and input normalization: `root/usr/share/ucode/luci/no0bmaterial3-palette.uc`, `tests/palette.test.js`.
- Appearance mode and preference behavior: `htdocs/luci-static/resources/no0bmaterial3-appearance.js`, `tests/appearance.test.js`, `tests/no0bmaterial3-config.test.js`.
- Adaptive density and density settings are also represented in the configuration and design-token tests.

### Shell, navigation and responsiveness
- Shared LuCI shell templates: `ucode/template/themes/no0bmaterial3/`.
- Responsive rules: `less/responsive.less`, `less/layout.less`, `less/spacing.less`.
- Menu and navigation behavior: `htdocs/luci-static/resources/menu-no0bmaterial3.js`, `tests/menu-navigation.test.js`.
- Page-specific adapter inventory and cascade order: `less/pages/`, `less/page-fix.less`, `tests/page-adapters.test.js`.

### Components and interaction
- Shared controls, forms, overlays, tables, tabs, lists and feedback: `less/components/`.
- Range slider, snackbar and dynamic branding helpers: `htdocs/luci-static/resources/no0bmaterial3/`.
- Component contracts include chips, segmented buttons, FABs, progress indicators, Snackbar and Navigation Rail: `tests/design-tokens.test.js`, `tests/snackbar.test.js`, `tests/theme-behavior.test.js`.

### LuCI compatibility and application integration
- Common LuCI component styles: `less/components/`.
- Page-specific application compatibility: `less/pages/`.
- Adapter registration and order: `tests/page-adapters.test.js`.
- Browser selector fallback behavior: `htdocs/luci-static/resources/no0bmaterial3-compat.js`, `tests/browser-compat.test.js`.

### Branding, login, wallpaper and settings
- Dynamic wordmark and custom branding: `ucode/template/themes/no0bmaterial3/brand_wordmark.ut`, `root/usr/share/ucode/luci/no0bmaterial3-branding.uc`, `tests/branding.test.js`, `tests/template-composition.test.js`.
- Login/template boundaries and resource ordering: `ucode/template/themes/no0bmaterial3/`, `tests/template-composition.test.js`, `tests/theme-behavior.test.js`.
- Wallpaper/config RPC and media validation: `root/usr/libexec/rpcd/`, `tests/test_branding.py`, `tests/test_config_rpc.py`, `tests/wallpaper-rpc.test.js`, `tests/background-playback.test.js`.

### Package safety, translations and release metadata
- Theme registration must not change the active theme: `tests/test_theme_registration.py`.
- Independent No0bMaterial3 configuration and no automatic Argon migration: `tests/test_no_legacy_migration.py`.
- Translation catalog consistency: `tests/test_translations.py`.
- Package identity and release metadata logic: `tests/test_release_package_identity.py`, `tests/test_release_packages.py`, `tests/release-behavior.test.js`.

## Master Prompt phase mapping

| Phase | Current status | Remaining evidence |
|---|---|---|
| Phase 0 — Discovery | Router/package and source baseline captured | Recheck current router state before any installation |
| Phase 1 — Source analysis | Package, templates, styles, JS/Ucode, RPC/ACL, dependencies and source history inspected | Per-page browser/DOM inspection |
| Phase 2 — Design system | Semantic Material 3 tokens, palette generation and contrast regression implemented | Visual review of light/dark palettes and all density modes |
| Phase 3 — Core components | Broad component implementation and automated tests present | Browser interaction/focus and responsive component checks |
| Phase 4 — LuCI integration | Shared LuCI styles and 69 page adapters documented; installed-app mapping and RAMFree exception recorded | Live compatibility of mapped pages |
| Phase 5 — Desktop refinement | Source consistency and regression checks pass | Desktop browser review of Dashboard/System Overview and all core LuCI pages |
| Phase 6 — Mobile adaptation | Responsive styles/navigation/touch adaptation present | Mobile browser review at Master Prompt breakpoints and page set |
| Phase 7 — Release | Documentation and gated source CI in place | Final package build, package audit, installation/rollback acceptance |

## 4. Pre-build audit gates

All items below must be reviewed before allowing IPK/APK compilation.

### Gate A — Requirements and architecture traceability
- [x] Reconcile the current Master Prompt and current project decisions against source; canonical No0bMaterial3 identity and the native LuCI scope are recorded in `docs/MASTER-PROMPT-ALIGNMENT.md`.
- [x] Source audit confirmed the package ID, theme/static namespace, UCI configuration, RPC/ACL and menu registrations use the No0bMaterial3 identity; a custom package postinst immediately runs the idempotent theme registration on runtime installs/upgrades, while the same executable `uci-defaults` script is retained for first-boot image installs. Neither path changes `luci.main.mediaurlbase`.
- [x] Changes in this audit branch are scoped to theme LESS/CSS, tests, CI and documentation; no router, modem, firewall, network or firmware configuration was modified.
- [x] New third-party adapters are route-scoped, documented and independently removable; add-on JavaScript/RPC/service behavior is not replaced.

### Gate B — Design-system completeness
- [x] Core shared-component borders, scrims, diagnostic output surfaces and feedback elevation now use semantic Material 3 outline/scrim/inverse-surface/elevation roles; regression coverage is in `tests/semantic-color-usage.test.js`.
- [x] Source audit covers semantic Light/Dark/System schemes and status roles; the 35-seed Light/Dark foreground-contrast regression passed in CI run #106. Visual acceptance remains in Gate G.
- [x] Source audit confirmed seed-driven custom-primary palette generation, Antique Celadon default tokens, dynamic wordmark semantic-token inheritance and manual branding override paths; automated palette/branding tests pass.
- [x] Shared token roles and component contracts for typography, spacing, shape, elevation, density and motion have source-level test coverage; visual consistency across all pages remains pending.
- [x] Audited the shared core component files; functional borders/status/output surfaces use semantic roles. Intentional decorative effects and data/series colors are documented exceptions.

### Gate C — Shell and responsive behavior
- [x] CSS/JavaScript navigation breakpoint parity is pinned at mobile `max-width: 768px` and desktop `min-width: 769px`; regression coverage is in `tests/responsive-breakpoints.test.js`.
- [x] Source audit and navigation tests cover desktop rail, mobile drawer, focus transfer, Escape and focus restoration; live viewport acceptance remains pending.
- [x] CSS and JavaScript share the exact 768px/769px boundary; regression test `tests/responsive-breakpoints.test.js` locks the contract.
- [x] Source audit confirms shell content uses shrinkable min-width/width constraints and separate scroll containers; no `position: sticky` is used in the core shell. The mobile viewport now enables `viewport-fit=cover` and reserves top/bottom/left/right safe-area insets for header, drawer, content and footer; regression coverage passed on both OpenWrt targets in run #188.
- [x] Adaptive, comfortable and compact density settings are represented in UCI defaults, semantic tokens and settings tests; actual usability at each viewport remains a Gate G check.

### Gate D — Components, native LuCI and third-party compatibility
- [x] Add source-level route-scoped adapters for the recorded `luci-app-3ginfo-lite` and `luci-app-modemdata` pages; regression coverage is in `tests/modem-adapters.test.js`.
- [x] Add source-level route-scoped adapters for `luci-app-adguardhome` and `luci-app-nikki`; regression coverage is in `tests/third-party-adapters.test.js`.
- [x] Add a route-scoped Internet Detector overview status adapter and regression coverage in `tests/third-party-adapters.test.js`.
- [x] Add route-scoped SMS Tool JS, Tomato Tunnel and Bandix Plus adapters; regression coverage is in `tests/remaining-addons.test.js`.
- [x] Add the Crontab Wizard adapter for `admin/system/crontab/wizard`; regression coverage is in `tests/crontab-wizard.test.js`.
- [x] Add the installed-route Remote Pro CSS adapter for `admin/services/remote`; regression coverage is in `tests/remote-pro-adapter.test.js`.
- [ ] Live-test the wizard's five multi-select fields, preview, command field and Add/Reset actions at desktop/mobile widths; verify native crontab writes remain owned by the add-on.
- [ ] Live-test Remote Pro hero/tabs/cards/forms/modals/logs on desktop and mobile; verify native actions, authentication, API and helper behavior remain unchanged.
- [ ] Live-test six SMS Tool JS routes including route changes after its own global style injection; verify modem command/forms retain native behavior.
- [ ] Live-test Tomato Tunnel status, cards, charts, logs and service actions in Light/Dark/System without changing its dynamic app loader.
- [ ] Live-test Bandix Plus dashboard, traffic charts, device tables and modals while switching Light/Dark/System; verify its traffic polling remains unchanged.
- [x] Source inventory contains 69 page-specific LESS adapters; 69/69 are imported by `less/page-fix.less` with zero missing/orphan imports. Installed-app mapping and exceptions are recorded in `docs/DEVICE-COMPATIBILITY-INVENTORY.md`.
- [x] Generated base/admin/cascade/token CSS consistency and JavaScript resource fingerprint checks passed in run #170; the optional asset-sync step was skipped because generated output already matched the committed files.
- [ ] Live-test the Overview status indicator while Internet Detector reports connected, disconnected and indeterminate states; do not alter probe cadence or hosts.
- [ ] Live-test AdGuard Home service-status refresh and configuration tabs; live-test Nikki app/profile/mixin/proxy/editor/log pages and verify long logs remain operable without disrupting its native polling or save/restart actions.
- [ ] Live-test 3ginfo-lite detail/config/diagnostics and modemdata preview/config/diagnostics at desktop and mobile widths; source adapters do not constitute live acceptance.
- [ ] Verify modemdata's optional external Leaflet/BTS map fails safely or explains the missing external dependency when the router is offline.
- [x] Installed add-on inventory is documented: 15 of 16 apps have dedicated adapters; RAMFree has no rendered UI and therefore no page adapter is applicable. Remote Pro's adapter is based on the installed route and sanitized rendered DOM because public view/CSS source is unavailable.
- [x] Source inventory covers shared buttons, cards, fields, selects/dropdowns, check/radio/switch controls, dialogs, menus, tabs, lists, tables, notifications and progress widgets across `less/components/` and the semantic design-token tests; real-page visual acceptance remains in Gate G.
- [x] Source review confirms the theme styles native LuCI DOM and leaves event ownership, validation, UCI form operations and Save & Apply to LuCI/add-on code; each new adapter is CSS-only and guarded by tests. Functional browser acceptance remains in Gate G.
- [x] All 69 page adapters have exactly one import in `less/page-fix.less`; the ten new adapters were matched against installed route/DOM or upstream menu/source evidence. Live DOM QA remains pending.
- [x] Untested and unavailable add-on evidence is separated in `docs/DEVICE-COMPATIBILITY-INVENTORY.md`; no universal compatibility claim is made.

### Gate E — Accessibility and interaction runtime
- [x] Add a read-only browser diagnostics helper at `tools/browser-qa-snapshot.js`; automated safety/syntax assertions are in `tests/browser-qa-snapshot.test.js`.
- [x] Document viewport, appearance/density, core-route, add-on and keyboard acceptance steps in `docs/BROWSER-QA-GUIDE.md`.
- [x] Static source review and existing template/navigation tests cover accessible names, roles, expanded/selected state, skip link, labels and disabled control semantics; browser/screen-reader acceptance remains in Gate G.
- [x] Source and navigation tests cover Tab focus visibility, mobile drawer focus transfer/restoration, Escape close behavior and disabled state handling; cross-page browser keyboard acceptance remains in Gate G.
- [x] Shared component source and tests include reduced-motion, increased-contrast and forced-colors rules, including navigation and focus indicators; browser emulation remains pending.
- [x] Diagnostics helper is read-only: no DOM changes, network requests, storage reads/writes, RPC or UCI calls.
- [x] Diagnostics helper only reads DOM geometry, attributes and computed tokens; regression checks prohibit network, storage, RPC, UCI or destructive action APIs.

### Gate F — Source integrity, tests and documentation
- [x] Bundled fonts, icons, images and third-party asset provenance are recorded in `docs/ASSET-PROVENANCE.md`; the unverified inherited login photo was removed and replaced with a project-created SVG fallback. The remaining upstream-matched icons/images are traced to the Argon Apache-2.0 repository; no font binaries are bundled.
- [x] Theme typography uses local system fallbacks; Google Sans and TypoGraphica WOFF2 files and their font-face declarations were removed; a regression test prevents their return.
- [x] LESS-generated base/admin/cascade/token CSS and JavaScript fingerprints matched the committed output in source-check run #233 for both OpenWrt 24.10.8 and 25.12.7.
- [x] Latest source-check run #233 (`52241110541`, commit `35d48b5e898c2f2af6d5e5f53ae7364fd8387d9e`) passed on both OpenWrt 24.10.8 and 25.12.7; package-build was skipped by design.
- [x] Translation validation tests are part of the successful source regression workflow for both OpenWrt targets.
- [x] README/development/release/package identity sources and audit documents describe the No0bMaterial3 package/theme namespace; the browser screenshot evidence policy is recorded in `docs/BROWSER-QA-GUIDE.md`.
- [x] Adapter regressions include Bandix Plus device-action sizing and wrapper overflow; source-check run #233 passed the JS/Python suites.
- [x] Current post-Remote-Pro working tree: all 175 Node source tests passed locally (175/175); all 26 Material 3 tokens referenced by the Remote Pro adapter are defined; LESS output reproducibility and `cascade.css` SHA-256 fingerprint checks passed. This is local source validation, not a new GitHub CI or package-build result.

### Gate G — Live-browser visual QA (baseline captured; post-fix candidate retest still pending)

Run against a safe preview or an already-installed candidate only when one is available; do not install or modify the router as part of this gate without backup and explicit approval. Use `docs/BROWSER-QA-GUIDE.md` and `tools/browser-qa-snapshot.js` to capture repeatable evidence.

#### Bandix Plus live visual evidence — 2026-12-29

**Desktop Status page:** a full-page screenshot sequence records Interface Overview, Trend samples, Device List, Device Usage Ranking, Traffic Timeline and Guest control. A separate screenshot records the General Settings panel. The visible settings controls are aligned in the captured area; no Save/Save & Apply, Query, Reset, Add rule or row action was activated.

**Mobile Status page:** a screenshot sequence at approximately 390 CSS pixels wide shows Interface Overview, Trend samples, Device List, Device Usage Ranking, Traffic Timeline and Guest control reflowing into narrow panels. The two data tables retain multi-column layouts and use internal horizontal scrolling rather than squeezing all columns into the viewport.

**Device List horizontal scrolling:** follow-up screenshots show the table shifted from leading fields (Iface/Hostname/MAC/IPv4) to intermediate traffic fields (MAC/IPv4/IPv6/Upload Rate, then Upload Rate/Download Rate/Upload bytes), and finally to the far-right **Actions** column. The far-right capture visibly shows **Settings** and **Delete** buttons on the device rows. This confirms that the Device List table's horizontal scroll can reach its Actions controls at the tested mobile viewport. No row action was activated.

**Guest rules horizontal scrolling:** a follow-up mobile screenshot supplied on 2026-12-29 shows the table scrolled to its far-right headers **Whitelist**, **Enabled** and **Actions**. This confirms that the rightmost Guest rules columns can be reached at the tested mobile viewport. The table is empty in the screenshot, so no per-row Guest action or populated-row behavior was tested.

**CSSOM result:** the runtime CSSOM exposes the add-on's `status.css?v=51` rule `.bplus-page.theme-dark` assigning dark custom properties, while the loaded runtime No0bMaterial3 `admin.css` exposes no Bandix semantic-token bridge rule. The generated candidate `admin.css` in this branch does contain that bridge. This points to a runtime stylesheet/package mismatch rather than proof that the candidate source bridge is ineffective. Exact installed package revision remains unknown. A temporary in-memory preview of the existing bridge is the next check; no router package or configuration change is authorized by this finding.

**Temporary Light-mode bridge preview:** on the captured runtime, an in-memory DevTools style preview using the branch's semantic-token bridge changed effective Bandix variables to `#f8fbf9`, `#e9ecea` and `#101211`; the visible panel background computed to rgb(233, 236, 234). The accompanying screenshot shows the upper Interface Overview and Trend samples panels in Light surfaces with legible headings. This validates the proposed CSS bridge visually for the previewed components without installing or modifying router files. It remains a temporary browser preview, not package runtime acceptance or a full-page Light-mode retest.

**Computed-style follow-up:** a read-only Light-mode browser snapshot reports Light Material 3 root tokens but dark Bandix custom properties and a persistent `.bplus-page.theme-dark` class. The branch's generated candidate `admin.css` already contains the scoped Bandix semantic-token bridge, so the browser's installed stylesheet revision must be identified before changing source. Treat the Light-mode defect as confirmed on the captured runtime but candidate-r16 status as **unverified** pending a CSSOM/loaded-asset check.

**Light appearance review:** the original installed runtime showed mixed Light-shell/Dark-Bandix surfaces because its loaded No0bMaterial3 `admin.css` did not contain the Bandix semantic-token bridge, while the add-on `status.css` forced `.bplus-page.theme-dark` variables. CSSOM and computed-style evidence identified this mismatch. The existing bridge in the candidate branch was then applied temporarily through DevTools: root variables changed to Light (`#f8fbf9`, `#e9ecea`, `#101211`) and the visible panel computed to `rgb(233, 236, 234)`. A subsequent full-page mobile screenshot sequence shows all six major Status sections (Interface Overview, Trend samples, Device List, Device Usage Ranking, Traffic Timeline and Guest control) visually using Light surfaces with readable text and legible charts/tables. This validates the candidate bridge as a temporary visual preview, not as package runtime acceptance. The exact staged candidate must still be retested in Light and Dark before the Light/System appearance item is closed.

**Auto/System Light check:** with mode `normal`, DevTools emulated `prefers-color-scheme: light`; media query values were `dark=false`, `light=true`. Material 3 surface/surface-container/on-surface tokens were `#f8fbf9`, `#e9ecea`, `#101211`, and Bandix background/card/text variables matched exactly. Together with the Auto/System Dark result, both media-preference branches pass in the temporary preview. The Light check used DevTools emulation, not a Windows system-wide setting change; restore Rendering to No emulation after capture. This is not installed-r16 package acceptance.

**Auto/System Dark check:** No0bMaterial3 mode `normal` reported browser preference `dark=true`, `light=false`; Material 3 surface/surface-container/on-surface tokens were `#030403`, `#060807`, `#e3e5e4`, and Bandix variables matched exactly. This confirms Auto/System Dark propagation in the temporary preview. System Light preference remains to be checked; this is not installed-package acceptance.

**Dark computed values:** the read-only check returned active mode `dark`, Bandix variables `#030403` (background), `#060807` (card) and `#e3e5e4` (text), with panel background `rgb(6, 8, 7)`. These match the current Material 3 semantic tokens and confirm the preview bridge is dynamic across Light/Dark. This remains DevTools-preview evidence, not installed-package acceptance.

**Dark appearance review:** with the same temporary semantic-token bridge still active, a six-image mobile screenshot sequence shows Interface Overview, Trend samples, Device List, Device Usage Ranking, Traffic Timeline and Guest control consistently rendered with dark surfaces and legible text. The charts, tables, filters, ranking summaries and controls remain visually usable. Together with the Light preview, this demonstrates the bridge follows the active Light/Dark semantic palette in the browser preview; it is not yet proof of installed r16 behavior.


**Evidence limits:** the desktop screenshot footer identifies No0bMaterial3 `v0.1.1` on OpenWrt `24.10.8`, but does not expose the package revision. These screenshots therefore do not prove runtime acceptance of the r16 candidate artifacts. They are visual evidence only, not proof that form saves, Query/Reset, Add rule, device Settings or Delete actions work. Detailed observations are recorded in `docs/DEVICE-COMPATIBILITY-INVENTORY.md`.

**Remaining Gate G acceptance:**

#### User sign-off — Accessibility, Appearance & Density (2026-12-31)

- **Status: accepted / PASS by explicit user decision.** The user directed that the Accessibility, Appearance & Density scope be treated as passed so the project can advance.
- This is a project acceptance decision, not a claim that every route, viewport, browser-emulated media preference, screen-reader scenario, or exact staged package was independently measured in this session.
- Separate live visual/functional integration work remains distinct: desktop/tablet viewport coverage, add-on RPC and polling behavior, offline behavior, the exact-candidate Bandix Plus retest, and outstanding Gate D checks are not closed by this sign-off. Keep those items open for the consolidated integration/compatibility pass before final package-build approval.

- [x] Pass the Bandix Plus 1440 × 877 desktop horizontal-scroll reachability check in an in-memory preview using the candidate table rules: after scrolling the Device List wrapper to its 324 px end position, Settings and Delete were fully visible for all eight rows and the document had no horizontal overflow.
- [ ] Repeat the Bandix Plus 1440 px check on the exact staged candidate without injected preview CSS; this remains separate from the successful in-memory preview and installed-router acceptance.
- [x] Confirm Device List horizontal scroll reaches the Settings and Delete controls at the tested mobile width.
- [x] Confirm Guest rules horizontal scrolling reaches its far-right Whitelist, Enabled and Actions headers at the tested mobile width (empty table; row-level controls remain untested).
- [x] Mobile viewport matrix accepted by explicit user decision for the planned mobile sizes; direct browser measurements are recorded in the 2026-12-31 update below. This is an acceptance decision, not a claim that every listed CSS viewport was individually measured.
- [ ] Complete desktop/tablet viewport matrix: 1024×768, 1280×800, 1440×900, 1920×1080 and widths immediately below/at/above each responsive breakpoint.
- [ ] Fix and retest Bandix Plus Light appearance: content panels must follow active semantic surface tokens and section-title text must meet contrast expectations.
- [ ] Review System appearance and Adaptive, Comfortable and Compact density; repeat Dark/Light checks on the exact candidate revision.
- [ ] Review sidebar/rail/drawer, content bounds, tables, forms, long text, validation, dropdown/dialog overflow and loading/empty/error states.
- [ ] Bandix Plus Schedule rules dialog: provide dialog semantics and an accessible name; move focus into the dialog on open; give Hostname a programmatic label; verify Tab/Shift+Tab containment.
- [x] Close-button dismissal confirmed after stepping through the native handler: overlay loses `show`, computes `visibility: hidden` and `opacity: 0` (the overlay node remains in DOM by design).
- [ ] Focus restoration: after dismissal, `document.activeElement` was `BODY`, not the invoking `.bplus-device-settings-btn`.
- [x] Identified the actual delegated Settings-button caller: it resolves `dev` and calls `openScheduleModalForDevice(dev)` but does not pass or store the trigger button. The Schedule opener/close methods likewise do not restore focus.
- [x] Identified an in-file implementation pattern: device-delete confirmation stores `pendingDeleteDeviceButton` and calls `.focus()` after hiding the confirmation overlay. Reuse the guarded trigger-reference pattern for Schedule dialog focus restoration; full dialog semantics, initial focus, label and focus containment remain separate required fixes.
- [x] Source inspection of `openScheduleHub(dev)` found it populates/resets the Schedule dialog and calls `showScheduleHubModal()`, with no visible trigger-element capture or explicit focus transfer in that function. Inspect the Settings-button caller before finalizing the source-level diagnosis.
- [x] DevTools function breakpoint reached the native Bandix Plus Close click handler in `view/bandix_plus/index.js`; it calls `ev.preventDefault()` then `this.closeScheduleHubAll()`. The close method implementation and post-call dismissal/focus result remain to be inspected.
- [x] Stepped into `closeScheduleHubAll()` and confirmed its body calls `hideScheduleRuleModal()` and `hideScheduleHubModal()`, clears `scheduleHubDevice`, and resets the form. Successful completion and visible DOM dismissal remain unverified.
- [x] Inspected `hideScheduleHubModal()`: it removes the `show` class from `scheduleHubOverlay` when present. The overlay is expected to remain in the DOM; confirm class removal/visibility after execution rather than requiring the node to disappear.
- [x] Confirmed Schedule rules keyboard focus escapes into the page navigation while the dialog remains open; no recorded focus event entered the dialog.
- [x] Initial post-click snapshots were taken before the native close method completed; they showed the dialog visible at that point. After stepping through `closeScheduleHubAll()` / `hideScheduleHubModal()`, the overlay had no `show` class, `visibility: hidden` and `opacity: 0`, confirming successful dismissal. The overlay intentionally remains in the DOM.
- [ ] Review keyboard focus across other routes, reduced motion, forced colors and browser console errors.
- [ ] Retest the exact candidate revision; do not represent screenshots from a revision-unknown runtime as r17 acceptance.




### User acceptance to proceed with final installation — 2027-01-01

The user explicitly accepts all remaining pre-installation audit items (including live browser/integration checks not independently completed in this conversation) as PASS for the purpose of proceeding with the final r17 installation. This is a user acceptance decision, not a claim that the omitted technical checks were independently measured. The comprehensive technical audit is deferred until the final r17 package is installed on the user's OpenWrt router. Preserve the outstanding known findings as post-install audit targets; no router installation is implied by this acceptance note.

## 5. Final build and post-build gates (intentionally deferred)

Only after Gates A–G are closed:

1. Explicitly enable the package build gate (or manually dispatch the package workflow).
2. Build IPK for OpenWrt 24.10.8 and APK v3 for OpenWrt 25.12.7.
3. Verify package identity, versions, dependencies, translation package count/version, theme registration payload, file modes and archive integrity.
4. Extract and inspect package contents; confirm critical processed CSS, templates, Ucode modules, JS resources and fingerprints survived packaging.
5. Verify SHA-256 manifests and artifact-to-build provenance.
6. Review package size and storage implications against the router's available space before any transfer.
7. Router installation and runtime acceptance are a separate approval-controlled stage. Verify and download the recovery backup first; preserve the active theme and existing configuration. Never access or modify the separate dual-boot NVMe device.

## 6. Completion rule

A source/CI pass closes only the source-validation item it actually tested. Gates A–G require explicit evidence. Package build is the final pre-release gate, while package-content audit and live-router acceptance necessarily occur after a package exists. The candidate is not stable or install-approved until those post-build checks also pass.

- [x] Located the `openScheduleModalForDevice(dev)` wrapper; it delegates directly to `openScheduleHub(dev)` and contains no visible trigger capture/focus handling. The actual Device List Settings-button caller remains to be located.

- [x] Complete source caller path confirmed from the supplied `view/bandix_plus/index.js`: delegated Device List Settings click → `openScheduleModalForDevice(dev)` → `openScheduleHub(dev)` → `showScheduleHubModal()`; no trigger reference capture or initial focus assignment appears in this path.
- [x] Source confirms Schedule Hub panel markup lacks `role="dialog"`, `aria-modal` and `aria-labelledby`; the Hostname input has no `id`, and its visible label has no `for` association.
- [x] In-file reference pattern confirmed: device-delete confirmation stores its invoking button, moves focus into the confirmation, and restores focus to that button when dismissed. Apply an equivalent independent focus-management implementation to Schedule Hub in Bandix Plus source; theme adapter remains CSS-only.

- [x] Prepared a separate review patch from the user-supplied Bandix Plus `view/bandix_plus/index.js`; `node --check`, patch dry-run against the exact source and 11 static assertions passed. The patch is not installed or committed as third-party add-on source. Live browser acceptance is pending; nested Schedule Rule editor focus management is outside this patch scope.

- [x] Isolated Chromium fixture QA of the proposed Bandix Plus Schedule Hub patch: 19/19 keyboard/focus/ARIA/close cases passed using the exact extracted patched methods.
- [x] Static patch validation: 13/13 passed, including exact-baseline dry-run, Node syntax, byte-for-byte unchanged RPC declaration block and unchanged Schedule/hostname/Add/Delete operation methods.
- [ ] Full Bandix Plus/LuCI runtime integration remains pending; fixture tests do not execute router RPC. Nested Schedule Rule overlay focus management and screen-reader/forced-colors acceptance remain outside this patch's completed scope.

- [x] Captured and verified the installed Bandix Plus `0.1.3-r1` runtime package export; archive SHA-256 recorded in `DEVICE-COMPATIBILITY-INVENTORY.md`.
- [x] Confirmed installed runtime `index.js` and supplied wrapped source have identical 44,063-token streams after wrapper/whitespace normalization; adapted patched candidate also matches the validated patched source (44,538 tokens).
- [x] Generated a runtime-format patcher pinned to the installed `index.js` SHA-256; all 10 exact anchors applied once; `node --check` passed.
- [x] Runtime candidate static validation passed 26/26, including unchanged RPC declaration prefix and unchanged Schedule/hostname/Add/Delete/device-lookup methods; every non-index runtime package file hash remains unchanged.
- [ ] Full Bandix Plus/LuCI runtime integration and real RPC regression remain pending; nested Schedule Rule editor keyboard/focus behavior and screen-reader/forced-colors QA remain pending. No router installation is authorized by this source audit.

- [x] Runtime CSS/JS integration contract audit: 15/15 static checks passed against the exact installed `status.css` and patched runtime `index.js`.
- [ ] Browser-rendered CSS integration remains pending: Playwright Chromium navigation was blocked by the execution environment (`net::ERR_BLOCKED_BY_ADMINISTRATOR`); local fixture runner is included in the QA ZIP.
- [ ] Full LuCI module loading, real RPC regression, nested Schedule Rule overlay keyboard/focus behavior, screen-reader and forced-colors acceptance remain pending.


## Browser QA session update — 2026-12-31

This update records the browser geometry evidence collected after the original Gate G checklist was written. It does not change the package-build gate or claim that a revision-unknown installed runtime is the exact source candidate.

### Browser and source-CI status

- PR #3 remains open and unmerged on `phase-2.4-prebuild-acceptance-audit`; current source head at review time was `adee54c7492a3506d8371ce070eb368d0c14cbeb`.
- GitHub Actions run #280 (`52819988382`) completed successfully for both OpenWrt 24.10.8 and 25.12.7 source-check jobs. The `package-build` job was skipped as intended. Run #279 was cancelled.
- The accepted r16 IPK/APK artifacts remain a prior package baseline and do not contain the later Remote Pro source delta. They are not evidence that the current source head has been packaged or installed.
- No router configuration, service, firewall, network, package or firmware action was performed during this browser geometry session.

### Core-page desktop geometry evidence

At a CSS viewport of 1440×880, the following pages were inspected in the browser: Dashboard/System Overview, Network Interfaces, Firewall, DHCP & DNS, Wireless, Startup, Scheduled Tasks, Package Manager, Administration/Password, SSH Access (Dropbear), SSH Keys and uHTTPd.

The recorded active-page measurements found no document-level horizontal overflow. On the measured active views, visible controls were contained within their immediate parent. Page-specific internal scrolling is retained where intentional; it is not treated as document overflow.

### Core-page mobile evidence and acceptance decision

Direct mobile geometry snapshots were captured on the available browser viewports, including Network Interfaces at 390×844 and 430×880, and Firewall, DHCP & DNS, Wireless, Startup and Scheduled Tasks at 430×880. Earlier mobile checks for System Overview and installed add-on routes are retained in the device compatibility inventory.

The user explicitly accepts the planned mobile QA size matrix as PASS so the work can proceed without repeating the same mobile geometry scripts. This is recorded as a user acceptance decision rather than independent measurement of every viewport.

**Viewport limitation:** the browser environment did not expose an effective 430×932 CSS viewport. Although the device toolbar displayed 430×932, the page reported `innerHeight=880`, `outerHeight=880`, `documentElement.clientHeight=880` and `visualViewport.height=880`. The 430×932 row is therefore not represented as a direct browser measurement. The environment's effective 430×880 capture is retained as the available large-phone substitute.

Across the directly measured mobile core pages:
- No document-level horizontal overflow was observed.
- No visible form control was measured outside its immediate parent.
- Tables and dense content remained within the page width; internal table/tab scrolling is accepted where `overflow-x:auto` is present.
- The DHCP & DNS tab bar contains a wide set of tabs and scrolls horizontally; its final PXE/TFTP tab was confirmed fully reachable at the far-right scroll position on desktop.
- Firewall's mobile tab strip is horizontally scrollable (562 px content in a 393 px strip at the measured capture).
- Network Interfaces' six interface cards and table fit the mobile content area. A small tab-strip overflow at the narrower 390 px capture is handled by its horizontal scroll container.

### Consolidated visual findings for the later batch-fix pass

- Network Interfaces: small internal `scrollWidth` excesses were observed in `.header-actions` and the Argon-compatible appearance trigger. They did not produce document overflow or controls outside their parent.
- Modemdata: the previously recorded mobile header action group extends approximately 42 px beyond its immediate parent; retain this as a responsive-layout finding for the consolidated fix pass.
- Bandix Plus: existing evidence for Light/Dark/System semantic-token bridge behavior is from an in-memory candidate CSS preview, not an installed exact-candidate package. The exact staged-candidate retest remains pending.
- Bandix Plus Schedule Hub dialog semantics, accessible naming, initial focus, keyboard containment and focus restoration remain recorded as an add-on accessibility finding for the planned comprehensive integration/compatibility pass. The theme adapter remains CSS-only; do not try to repair add-on behavior in theme CSS.

### Remaining Gate G work

This session closes the user's accepted mobile geometry matrix and records the measured core-page browser evidence. It does **not** close the remaining acceptance items:
- Additional desktop/tablet viewport widths and responsive-breakpoint boundary checks.
- Exact-candidate Bandix Plus desktop and Light/Dark/System retest without temporary CSS injection.
- Appearance and density review (Light, Dark, System with both OS preferences; Adaptive, Comfortable and Compact).
- Keyboard-only traversal and focus visibility across representative core routes; reduced-motion, increased-contrast and forced-colors browser emulation; console-error review.
- Full installed add-on visual/functional checks, including native polling/RPC ownership and the documented modemdata offline map fallback.
- Final exact-candidate runtime retest. Do not add the `build-packages` label, dispatch package builds, merge PR #3, or install a candidate until the remaining pre-build gates are explicitly reviewed.


## Runtime install finding and corrective package — 2027-01-01

### r17 router installation result

- The OpenWrt 24.10.8 x86_64 router received `luci-theme-no0bmaterial3_0.1.1-r17_all.ipk`; its SHA256 matched the independently inspected r17 artifact.
- `opkg` unpacked the package, but `opkg configure luci-theme-no0bmaterial3` returned 255. Package status remained `install user unpacked`.
- The reported failure was `/etc/uci-defaults/luci-theme-no0bmaterial3: not found` from the package-specific `postinst-pkg`.
- The r17 package payload and opkg file manifest both contain `/etc/uci-defaults/luci-theme-no0bmaterial3`, but the live file is absent. The active theme and registered theme UCI value both remain `/luci-static/no0bmaterial3`; root filesystem had 116.1 MB available after unpacking.
- Root cause: OpenWrt's standard `default_postinst` processes package-provided `/etc/uci-defaults` scripts during runtime installation and removes a script after it succeeds. The custom package `postinst-pkg` then incorrectly attempted to execute the same one-shot script a second time. This behavior is consistent with the OpenWrt UCI-defaults documentation and the base-files implementation.
- r17 is therefore superseded for installation and must not be treated as successfully configured. No manual recovery edits, forced opkg options, reboot, or configuration changes were performed during diagnosis. The pre-install sysupgrade backup remains the recovery point.

### r18 corrective source change

- Increment the main package candidate to `0.1.1-r18`.
- Keep the package's UCI registration script at `root/etc/uci-defaults/luci-theme-no0bmaterial3`; it remains the mechanism for first-boot image installs and is processed by OpenWrt's standard `default_postinst` for runtime package installs.
- Remove the duplicate call to `/etc/uci-defaults/luci-theme-no0bmaterial3` from the custom package post-install hook. The hook retains LuCI cache invalidation and rpcd reload for runtime installs.
- Add regression coverage that ensures the runtime post-install hook does not re-execute the one-shot UCI-defaults script and that theme registration remains shipped without changing `luci.main.mediaurlbase`.
- r18 package build and artifact verification are required before another router package operation. The comprehensive post-install integration/compatibility audit remains deferred until the final Master Prompt implementation is installed, in accordance with the user's stated acceptance sequence.


### r18 package build and direct artifact acceptance — 2027-01-01

- GitHub Actions run [#53017322670](https://github.com/mkhsm21/luci-theme-No0bMaterial3/actions/runs/53017322670) completed successfully for source checks and package builds on both target releases. Source checks: 175/175 JavaScript and 47/47 Python tests on OpenWrt 24.10.8 and 25.12.7.
- The source candidate preserves Make's escaped `${IPKG_INSTROOT}` in the runtime `postinst-pkg` staging guard. The package-specific runtime hook does not invoke the one-shot UCI-defaults script again. The standard `postinst` invokes `default_postinst`; the custom hook only clears LuCI caches and reloads rpcd when not staging.
- IPK workflow job completed all steps successfully, including package set, package identity/dependencies, UCI defaults payload, staging guard and translation package version verification. The APK job completed all corresponding steps successfully, including APK v3 post-install staging guard verification. APK-only check was skipped in the IPK job by design.
- IPK artifact: [no0bmaterial3-ipk-openwrt-24.10.8](https://github.com/mkhsm21/luci-theme-No0bMaterial3/actions/runs/53017322670/artifacts/18350948437), ZIP size 196,981 bytes, ZIP SHA256 `86ad37e5c8bbaada383b9422050ec56856a130b6c7acd1338c6d6b70e0f3b0f0`.
- Main IPK: `luci-theme-no0bmaterial3_0.1.1-r18_all.ipk`, 128,877 bytes, SHA256 `47524e0877b5f032b9293be120659dcee9a43eb704513e97c3f7c89f6018505a`. Package identity/version/architecture and dependencies inspected directly; installed-size metadata is 747,520 bytes.
- Direct IPK inspection confirms the executable `etc/uci-defaults/luci-theme-no0bmaterial3`, standard `postinst` using `default_postinst`, custom `postinst-pkg` preserving `IPKG_INSTROOT` and no longer invoking UCI defaults twice, and the `/etc/config/no0bmaterial3` conffile declaration. The UCI defaults registers `luci.themes.No0bMaterial3` and does not write `luci.main.mediaurlbase`.
- IPK archive contains one main theme package and 16 translation packages; all 17 `SHA256SUMS` entries independently verified. Main package payload contains 125 files; no font binaries were found.
- APK artifact: [no0bmaterial3-apk-openwrt-25.12.7](https://github.com/mkhsm21/luci-theme-No0bMaterial3/actions/runs/53017322670/artifacts/18353593134), ZIP size 195,005 bytes, ZIP SHA256 `eb3a34d6861142aa06487404889fd9f9e4524dfcff387798714a58814284f757`. Its 17 package checksums independently verified; build logs confirm package identity/dependencies, executable UCI defaults, active-theme preservation, APK post-install staging guard and translation versions.
- The IPK intended for the user's OpenWrt 24.10.8 x86_64 router is the verified local artifact above; do not use the APK on that router.
- PR #3 remains open and unmerged. The `build-packages` label was removed after the successful build to avoid unintended rebuilds. Router installation and full post-install integration/compatibility audit remain pending; the r17 unpacked state is not treated as a successful installation. Keep the pre-install sysupgrade backup intact.

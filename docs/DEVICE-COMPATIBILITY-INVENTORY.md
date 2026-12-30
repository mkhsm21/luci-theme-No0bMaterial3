# No0bMaterial3 — Router Add-on Compatibility Inventory

**Evidence source:** read-only device audit captured on 2026-12-24, OpenWrt 24.10.8 x86/64.  
**Repository candidate:** `phase-2.4-prebuild-acceptance-audit`.  
**Purpose:** map installed LuCI applications to repository page adapters without claiming compatibility from CSS existence alone.

## Router theme/package baseline

A separate read-only check dated 2026-12-27 records:
- Active `luci.main.mediaurlbase`: `/luci-static/no0bmaterial3`.
- Installed `luci-theme-no0bmaterial3`: `0.1.1-r11`.
- `luci-theme-argon` and `luci-app-argon-config` are also installed; this is coexistence evidence, not a runtime dependency of No0bMaterial3.
- UCI has registered theme options `NoobGlass` and `Argon`, but the active theme path in the same snapshot is No0bMaterial3.
- No `luci-mod-dashboard` entry was found in the captured installed-package list.

The application-version table below comes from the earlier 2026-12-24 package inventory; do not conflate its package versions with a live current-state check.

Remote Pro source availability was broadened by checking four public repository mirrors. Their default-branch trees contain no `.js` view, CSS, LESS, menu or template files beyond repository metadata and, in one mirror, a prebuilt IPK. A subsequent read-only inspection of the installed package and live route supplied the missing runtime contract; the adapter is now implemented from that device evidence rather than guessed upstream markup.

## Status definitions

- **Dedicated adapter present:** a matching page-specific LESS adapter exists in the repository. This is source-level evidence only; it does not prove the live page has passed visual or functional QA.
- **Possible mapping:** a similarly named adapter exists, but the exact application route/DOM has not been confirmed.
- **No dedicated adapter found:** the current source tree has no clearly matching page-specific adapter. Generic LuCI styling may still apply, but that is not an application-specific compatibility claim.
- **Live QA pending:** the page has not been confirmed against the live application version and browser DOM.

## Installed application inventory

The versions below are those captured in the read-only audit snapshot, not a claim about current versions after that date.

| Installed package | Recorded version | Source adapter evidence | Audit status |
|---|---|---|---|
| `luci-app-3ginfo-lite` | `1.0.78` | `less/pages/3ginfo-lite.less`; scoped to `admin/modem/3ginfo-lite/*`, covers native two-column status tables, signal badges and `.cbi-progressbar` widgets | Dedicated source adapter present; live browser QA pending |
| `luci-app-adguardhome` | `2.0.0.3-r1` | `less/pages/adguardhome.less`; scoped to `admin/services/adguardhome`, maps Running/Not running status output to semantic success/error containers | Dedicated source adapter present; live browser QA pending |
| `luci-app-bandix-plus` | `0.1.3-r1` | `less/pages/bandix-plus.less`; scoped to `admin/network/bandix_plus`, bridges the add-on's `theme-light`/`theme-dark` variables to active Material 3 tokens | Dedicated source adapter present; live browser QA pending |
| `luci-app-crontab-wizard` | `1.0.3-r20250921` | `less/pages/crontab-wizard.less`; scoped to `admin/system/crontab/wizard`, styles native five-field cron builder, multiselects, preview, command and actions | Dedicated source adapter present; live browser QA pending |
| `luci-app-diskman` | `0.2.13-r4` | `less/pages/diskman.less` | Dedicated adapter present; live QA pending |
| `luci-app-internet-detector` | `1.7.0-r1` | `less/pages/internet-detector.less`; scoped to the Overview status include `.id-connected`/`.id-disconnected`, maps status colors to semantic success/error roles | Dedicated source adapter present; live browser QA pending |
| `luci-app-modemdata` | `1.0.32` | `less/pages/modemdata.less`; scoped to `admin/modem/modemdata/*`, maps connection/signal states, interface cards, diagnostics output and modal surfaces to Material 3 tokens | Dedicated source adapter present; live browser QA pending |
| `luci-app-nikki` | `1.26.2-r1` | `less/pages/nikki.less`; scoped to `admin/services/nikki/*`, styles native CBI text editor/log views with a responsive monospace control | Dedicated source adapter present; live browser QA pending |
| `luci-app-openclash` | `0.48.002` | `less/pages/openclash.less` | Dedicated adapter present; live QA pending |
| `luci-app-ramfree` | `1.0-r3` | Upstream `view/ramfree.js` runs `sync` and `sysctl -w vm.drop_caches=3` in `load()`, then redirects to LuCI root; no rendered theme-owned UI | No page adapter applicable; do not add theme styling or change the add-on's memory-clearing behavior |
| `luci-app-remote-pro` | `2.0.0` | `less/pages/remote-pro.less`; scoped to `admin/services/remote` / `body[data-page="admin-services-remote"]`; adapts the installed page's hero, tabs, cards, forms, metadata, logs and modal UI using Material 3 semantic tokens | Dedicated CSS-only source adapter present; live browser QA pending |
| `luci-app-sms-tool-js` | `2.0.41` | `less/pages/sms-tool-js.less`; scoped to six modem messaging routes, adapts SMS table, command output, progress and narrow-screen layout | Dedicated source adapter present; live browser QA pending |
| `luci-app-tailscale` | `1.2.6-r1` | `less/pages/tailscale.less` | Dedicated adapter present; live QA pending |
| `luci-app-tomato-tunnel` | `1.8.2-r1` | `less/pages/tomato-tunnel.less`; scoped to `admin/services/tomato-tunnel`, maps its own cards, tiles, charts, status and logs to Material 3 tokens | Dedicated source adapter present; live browser QA pending |
| `luci-app-ttyd` | `26.209.74111~9268532` | `less/pages/ttyd.less` | Dedicated adapter present; live QA pending |
| `luci-app-package-manager` | `26.209.74111~9268532` | `less/pages/package-manager.less` and `package-manager-legacy.less` | Dedicated adapter present; live QA pending |

## Existing adapter coverage outside the installed-app snapshot

The source tree also contains adapters for other LuCI or third-party pages, including firewall, interfaces, wireless, DHCP/DNS, DDNS, Docker, EasyTier, file management, MWAN3, nftables, nlbwmon, OpenVPN, Passwall, SmartDNS, Samba, SSH keys, VLAN, WoL and related pages.

Their presence is not evidence that those packages are installed on this router or that each page has passed runtime QA.

## Required compatibility work

1. Capture the exact LuCI route and DOM structure for each installed application whose page is not yet mapped.
2. Test the generic CBI/theme layer first. Add a scoped adapter only when an actual visual or interaction defect is demonstrated.
3. Preserve each application's native form handling, RPC calls, polling, navigation and JavaScript behavior.
4. Add regression coverage for each new adapter, including desktop/mobile layout and long/dynamic content.
5. Record source-level adapter presence separately from live-browser acceptance.

## Priority queue

1. **3ginfo-lite, modemdata, AdGuard Home, Nikki and Internet Detector:** live-check each adapter separately. These pages use different DOM and styling contracts; do not assume one adapter covers another.
2. **AdGuard Home and Nikki:** live-check the new route-scoped status/editor adapters, especially service-state refresh, tab behavior and log/editor usability.
3. **Remote Pro:** live-check the new adapter against the installed `admin/services/remote` page in desktop/mobile, including tabs, forms, dialogs, logs and native actions. RAMFree has no rendered UI to theme.
4. **Existing adapters:** live-check Diskman, OpenClash, Tailscale, ttyd, Package Manager and the probable Bandix/Crontab mappings.

## Remote Pro installed route/DOM audit

Read-only inspection of the installed `luci-app-remote-pro` package identified:

- Controller: `/usr/lib/lua/luci/controller/remote.lua`.
- Page route: `admin/services/remote`.
- The controller's `view_page()` invokes `/usr/bin/remote-access-core view remote` and renders the returned HTML with `luci.template.render_string()`.
- Sanitized rendered markup exposed the `.r-hero`, `.r-pill`, `.r-tabs-bar`, `.r-tab`, `.r-card`, `.r-field`, `.r-switch`, `.r-meta-grid`, `.r-log-box` and `.ra-modal-*` / `.ra-m-*` component families.
- `less/pages/remote-pro.less` adapts those confirmed elements using the active Material 3 semantic color and shape tokens. It includes narrow-screen layout, focus-visible, reduced-motion and forced-colors rules.
- `tests/remote-pro-adapter.test.js` verifies route scoping, import registration, semantic token mapping, component coverage, accessibility/responsive rules and that application behavior is not taken over by the theme.

The adapter is presentation-only. The Lua controller, generated HTML, helper binary, tabs/actions, authentication, JavaScript and API behavior remain owned by Remote Pro. This is source-level integration evidence, not live visual or functional acceptance.

## Modem add-on source audit

The upstream source audit confirmed the following page contracts:

- 3ginfo-lite uses native LuCI `form.JSONMap`, `.table`/`.tr`/`.td.left`, `ifacebadge`, and native `.cbi-progressbar` elements for signal metrics. Its new adapter is limited to the matching menu route family and does not replace the native view or progress update code.
- Modemdata injects its own status and diagnostics CSS, assumes a `data-darkmode` root marker, renders connection/signal badges and interface cards, and applies a grid layout to diagnostics tables with inline `!important` declarations. Its new adapter overrides only the matching modemdata route, maps colors to No0bMaterial3 semantic roles, and leaves the add-on's polling, RPC, configuration and diagnostic commands untouched.
- Modemdata's optional BTS map dynamically loads Leaflet from an external CDN and map tiles from external providers. This is add-on functionality, not a No0bMaterial3 dependency. Its offline behavior still requires live testing.

The automated test `tests/modem-adapters.test.js` checks route scoping, semantic token use, shrinkable progress bars and that the adapters do not take ownership of polling/RPC behavior.

## AdGuard Home and Nikki source audit

The source inspection found:
- AdGuard Home uses the official LuCI `form.Map` / `TypedSection` form and one `admin/services/adguardhome` route. Its status value is raw HTML with inline success/error color variables and polls service state. The new adapter restyles only the status output using semantic Material 3 roles; it does not touch service polling or config save/validation.
- Nikki has six service routes (app config, profile, mixin, proxy, editor and log) and uses native LuCI CBI sections/tabs, plus `form.TextValue` for a file editor and polled logs. The new adapter gives those text areas a local monospace stack, non-wrapping code/log display, focus-visible outline and bounded responsive scrolling. It does not change file writes, log polling, RPC, Save & Apply or service actions.

The Nikki source was inspected from `nikkinikki-org/OpenWrt-nikki`. AdGuard Home view structure was inspected from the official `openwrt/luci` repository. The exact commits for the older installed packages were not captured in the router package inventory; therefore source inspection is structural evidence, not proof that the installed package files are byte-for-byte identical to the inspected upstream versions.

Automated adapter assertions are in `tests/third-party-adapters.test.js`.


## Internet Detector source audit

The captured upstream `luci-app-internet-detector` source adds a status include to the LuCI overview page. Its JavaScript injects global CSS variables for connected/disconnected colors, targets `:root[data-darkmode="true"]`, and emits `.id-connected`, `.id-disconnected` and `.id-label-status` elements. The new adapter is scoped to the overview route, overrides the add-on's inherited color variables and maps the two status states to Material 3 semantic success/error containers. It does not modify the add-on's ping hosts, probe behavior or configured check interval.

Automated coverage is included in `tests/third-party-adapters.test.js`.


## SMS Tool JS, Tomato Tunnel and Bandix Plus source audit

- **SMS Tool JS:** upstream menu registers six pages beneath `admin/modem/luci-app-sms-tool-js`: received messages, send messages, call log, USSD, AT commands and configuration/support. The received-message view injects global `th, td` rules and a `data-darkmode` selector; command pages render status output and modem controls. The new `less/pages/sms-tool-js.less` scopes the theme treatment to those routes, styles `#smsTable`, command output, progress bars and mobile table overflow. The add-on also injects unscoped `th, td` and `td input[type=checkbox]` rules into `document.head`; the theme now neutralizes those two rules on non-SMS native tables so they do not leak into other LuCI pages after client-side navigation. It does not execute modem commands, change SMS RPC, or own form actions. Live navigation-away testing is still required.
- **Tomato Tunnel:** upstream menu uses `admin/services/tomato-tunnel`. Its view loads a dynamic `app.js` and a separate `tt.css`; the add-on owns service operations, logs, charts and status. The new `less/pages/tomato-tunnel.less` maps the confirmed `.tt-*` component classes to semantic surfaces, status roles, chart colors and responsive sizing. No service, RPC or dynamic-loader behavior was changed.
- **Bandix Plus:** upstream menu routes to `admin/network/bandix_plus/index` and `settings`. Its view injects layout CSS, loads an external status stylesheet and derives a `theme-light`/`theme-dark` class from a theme detector that does not recognize the No0bMaterial3 root mode attribute. The new `less/pages/bandix-plus.less` overrides the add-on's `--bplus-*` semantic variables for both classes using live Material 3 tokens, with route-scoped layouts for its existing cards, panels, tables and modal components. Polling, charts, data APIs and preference storage remain add-on-owned.

Automated assertions for these adapters are in `tests/remaining-addons.test.js`.


## Crontab Wizard source audit

The upstream package menu registers `admin/system/crontab/wizard` with view `system/crontab_wizard`. The upstream README explicitly states that its layout is intended for `luci-theme-bootstrap`. The source builds five multi-select fields (minute/hour/day/month/weekday), a cron preview, command field, human-readable description, generated expression and Add/Reset actions. It injects its own CSS using `:root[data-darkmode="true"]`, including hard-coded light/dark multiselect and badge colors.

The new `less/pages/crontab-wizard.less` is scoped to the wizard route, bridges the add-on's custom variables to active Material 3 tokens, styles each cron-field header with semantic container roles, and keeps multiselects, preview and action buttons responsive. It does not alter the add-on's cron generation, preview state, file read/write or Add action.

Automated coverage is in `tests/crontab-wizard.test.js`. The router snapshot's installed package version is older than the current upstream source; live validation must confirm the exact route and DOM on the installed build.

## Live browser evidence — 2026-12-28

### Bandix Plus desktop baseline

A read-only browser session captured the installed device's Bandix Plus pages at a 1440 × 877 CSS-pixel viewport, device-pixel ratio 2, dark appearance, Antique Celadon palette and adaptive density.

| Route | Visible focusable controls | Unnamed focusable controls | Document horizontal overflow | Broken images | Visible overflow candidates |
|---|---:|---:|---:|---:|---:|
| `admin-network-bandix_plus-index` | 80 | 0 | 0 px | 0 | 9 |
| `admin-network-bandix_plus-settings` | 33 | 2 | 0 px | 0 | 1 |

Dashboard DOM inspection identified eight controls matching `.bplus-device-delete-btn` whose bounding boxes extended beyond the content boundary in the 1440 px baseline capture (right edge approximately 1462 px). The initial full-page desktop screenshot series supplied on 2026-12-29 showed a **Settings** control followed by an ellipsis-like mark at the narrow right edge. A later far-right mobile table capture clearly shows separate **Settings** and **Delete** buttons in the Actions column. The mobile capture is the clearest evidence of the actual row actions. The earlier measured edge overflow is a control-reachability concern at 1440 px, even though the document `scrollWidth` remained 1440 px.

The Settings route reported two focusable inputs without an accessible name according to the read-only helper. Their labels and intended accessible names must be inspected in the rendered DOM before classifying them as application defects or helper limitations.

The visible tooltip at approximately x = -10000 px is an off-canvas helper element also seen on other LuCI pages; it is not counted as document horizontal overflow. The supplied DevTools screenshots showed no console errors or warnings on the captured Bandix Plus views. No modal/dialog state was captured, and no controls were activated.

**Evidence boundary:** the footer showed theme version `v0.1.1`; it did not expose the package revision. The separately recorded installed router package baseline is `0.1.1-r11`. These browser results therefore must not be represented as runtime acceptance of the r16 candidate artifacts. Mobile, light/system appearance, keyboard-only operation, dialog layout and final-candidate retesting remain pending.


### Bandix Plus Status — full-page desktop capture, 2026-12-29

A five-image screenshot sequence supplied on 2026-12-29 documents the Bandix Plus **Status** tab from top to bottom. The visible section order is:

1. **Interface Overview** — interface card, inbound/outbound counters, IPv4/IPv6 summaries and the interface gear/settings control.
2. **Trend samples** — interface, device and traffic-type filters plus upload/download line chart.
3. **Device List** — interface, period and display-mode filters; an eight-row device table; an online-device indicator; and an Actions column displaying **Settings** plus a three-dot (`…`) control on each visible row.
4. **Device Usage Ranking** — interface/traffic filters, start/end date fields, quick-range controls, Query/Reset controls and ranked usage bars.
5. **Traffic Timeline** — date filters, aggregation/device selectors, upload/download chart and total-usage summaries.
6. **Guest control** — Guest rules table in its empty state and an Add rule control.

The supplied captures show the charts, table rows, ranking bars and empty Guest rules state rendered. In the far-right mobile capture supplied on 2026-12-29, the Device List Actions column visibly contains separate **Settings** and **Delete** buttons. In the additional Guest rules capture, the visible far-right headers are Whitelist, Enabled and Actions; the table is empty, so no row-level Guest action is present to inspect. No row action, Query, Reset, Add rule, Save or Save & Apply control was activated.

The far-right mobile screenshot confirms that Settings and Delete are reachable after horizontally scrolling the Device List table. This closes the mobile horizontal-scroll reachability check for these two visible Actions controls. It does not close the separate 1440 px desktop candidate retest, and it does not prove the package revision running on the router is r16. The Guest rules screenshot separately confirms reachability of its far-right Whitelist, Enabled and Actions headers; because the table is empty, per-row Guest actions remain untested.

The footer identifies the theme as No0bMaterial3 `v0.1.1` and the platform as OpenWrt `24.10.8`. The screenshot does not expose the package revision, so this evidence must not be represented as proof that the r16 package candidate is installed. The capture is visual evidence only; it does not prove the data queries, chart filtering, ranking date controls, row menus or Guest rule actions operate correctly.

**Correction to the QA instructions:** the earlier request to look for a Delete button directly in the Interface Overview was incorrect. The gear beside the interface card is its settings control. The Device List is a separate section farther down the Status page; its row actions are separate Settings and Delete buttons.

### Bandix Plus device-settings modal

A follow-up read-only capture opened the **Schedule rules** dialog from a Device List row at the same 1440 × 877 desktop viewport. The screenshot shows the dialog centered over a dimmed page, with its heading, device details, hostname field, scheduled-rate-limit section, empty state and Close action all visible. No dialog edge or content clipping is apparent in this desktop capture. Device IP/MAC values from the screenshot are intentionally not reproduced in this inventory.

The accompanying browser snapshot reported:
- Route `admin-network-bandix_plus-index`; dark appearance, Antique Celadon palette and adaptive density.
- 84 visible focusable controls and one unnamed focusable input (`.cbi-input-text`).
- The reported active element remained the invoking `.bplus-device-settings-btn`, not an element inside the dialog.
- Document horizontal overflow remained 0 px.
- The dashboard's eight off-boundary `.bplus-device-delete-btn` candidates remained present in the snapshot.

The focus result raises an accessibility concern: the dialog may not move keyboard focus into itself when opened. The unnamed input is likely associated with the visible Hostname control, but its accessible name must be verified from the actual label/ARIA relationship before marking it as a defect. These are **investigation items**, not yet confirmed implementation failures. A DOM-only check of dialog semantics, focusable descendants, label association and panel geometry is the next step; do not save or activate any dialog action during that inspection.


### Bandix Plus actions-column diagnosis and source remediation — 2026-12-28

A read-only DOM/ancestor inspection at 1440 × 877 CSS pixels confirmed the cause of the eight off-boundary Delete buttons:

- The Device List table and wrapper were each 1116 px wide. The Actions cell occupied x = 1291.5–1393 px (101.5 px wide), but reported a 191 px scroll width and `overflow-x: hidden`.
- Its Settings and Delete buttons together required approximately 191 px. The Delete button's right edge reached x = 1462.2 px, beyond the Actions cell and the `#view` right edge at x = 1410 px.
- The document itself still reported 0 px horizontal overflow. This was therefore a cell-level clipping/column-sizing problem, not evidence that the page was horizontally overflowing.

The route-scoped adapter now gives `.bplus-table--devices` intrinsic table layout, assigns the `.bplus-device-actions` cell a 12rem minimum width with visible overflow and no wrapping, and keeps `.table-wrapper` constrained to its parent with horizontal scrolling available. The fix does not alter Bandix Plus JavaScript, RPC behavior or device settings.

The generated `admin.css` and cascade fingerprint were synchronized with the CI-generated stylesheet. Their Git blob hashes match the run #231 generated-asset artifact exactly. The Bandix Plus layout regression tests and both OpenWrt source-check jobs then passed in [workflow run #233](https://github.com/mkhsm21/luci-theme-No0bMaterial3/actions/runs/52241110541); package-build was skipped.

**Browser recheck remains pending.** The current screenshots and DOM measurements are pre-fix evidence from the installed r11 theme, not runtime proof of this source correction. Recheck the Device List at desktop width and in the mobile viewport matrix only on a safe preview or staged candidate. Confirm that the action controls remain inside the wrapper or are reachable through its horizontal scroll area, and that no document-level horizontal overflow is introduced.



#### Device List horizontal-scroll gesture follow-up — 2026-12-29

Two additional mobile screenshots were supplied after a horizontal swipe within the Device List table. The first shifted the visible table window from the leading columns to the MAC, IPv4, IPv6 and Upload Rate columns. A further swipe shifted it again to show Upload Rate, Download Rate and Upload bytes. This confirms that the table's horizontal scrolling is functioning and exposes additional middle/right-side columns without requiring page-level horizontal scrolling.

A subsequent far-right mobile screenshot supplied on 2026-12-29 reached the Actions column and visibly shows separate **Settings** and **Delete** buttons on the rows. This closes the Device List horizontal-scroll reachability check for the visible Actions controls: the user successfully scrolled from the leading columns through intermediate traffic columns to the far-right Actions area. No row action was activated. The screenshot does not separately establish that every final download-byte/limit field was inspected.


### Bandix Plus Light appearance — desktop and mobile visual capture, 2026-12-29

Four screenshots were supplied after switching No0bMaterial3 to Light appearance. The set includes the upper Status page on desktop, the mobile upper Status page, the mobile Device List and the lower mobile chart/Guest control region.

**Observed mismatch:**
- The shared No0bMaterial3 shell responds to Light appearance: sidebar/navigation, page background, tabs and form controls use light surfaces.
- Bandix Plus content panels (including Interface Overview, Trend samples, Device List, Device Usage Ranking, Traffic Timeline and Guest control) remain visibly dark navy.
- Section-title chips switch to very pale surfaces while their title text remains very pale/low-contrast, making headings difficult to read.
- Several controls are light while the surrounding Bandix panels remain dark, producing mixed light/dark surfaces within a single page.
- The Delete action remains visually distinguishable as a red button with white text in the captured Device List area.

This is a confirmed **Light appearance visual-consistency and heading-contrast defect** in the captured Bandix Plus page. It appears in both desktop and mobile captures. The evidence does not yet identify whether the responsible rule is an add-on style loaded after the theme adapter, a selector/class mismatch, or an incorrect semantic-token value at the affected element. No CSS source change is made on the basis of the screenshots alone.

No Save, Save & Apply, Query, Reset, Add rule, Settings or Delete action was activated. The screenshots do not expose a package revision; they must not be represented as r16 runtime acceptance. Follow-up must inspect computed background/color values and the winning stylesheet rule for the root .bplus-page, panel/card/section containers, and section-title elements while Light mode is active, then compare the same values in Dark mode. The repair should keep Bandix Plus surfaces and title text bound to the active Material 3 semantic roles rather than hard-coding light/dark hex values.


#### Light-mode computed-style diagnostic — 2026-12-29

A read-only browser diagnostic on `admin-network-bandix_plus-index` while No0bMaterial3 was set to Light reported:
- `documentElement[data-argon-mode]`: `light`; legacy `data-darkmode`: absent.
- `.bplus-page` class: `bplus-page theme-dark`.
- Material 3 tokens were Light (`--md-sys-color-surface: #f8fbf9`, `--md-sys-color-surface-container: #e9ecea`, `--md-sys-color-on-surface: #101211`).
- The effective Bandix variables remained dark (`--bplus-bg: #131720`, `--bplus-card: #1d2431`, `--bplus-text: #e5e7eb`); the visible panel computed background was rgb(19, 23, 32), with light-on-dark text.

The candidate branch source and generated `htdocs/luci-static/no0bmaterial3/css/admin.css` both contain the route-scoped rule that maps the Bandix variables to the active Material 3 semantic tokens, including for both `.theme-light` and `.theme-dark` add-on classes. The generated candidate CSS therefore contains the intended bridge. Since the browser screenshot does not identify the installed package revision, this diagnostic cannot yet distinguish an older installed stylesheet from a candidate cascade/runtime defect. Do not change the source based only on this snapshot. Next, identify the actual loaded No0bMaterial3 stylesheet URL/revision and verify whether its CSSOM contains the route-scoped Bandix bridge rule. Then compare computed values on the exact candidate runtime before changing selectors or tokens.


#### Bandix Light mode stylesheet/CSSOM confirmation — 2026-12-29

A follow-up read-only CSSOM inspection identified the cascade/runtime boundary:
- The page loaded No0bMaterial3 `base.css`, `admin.css` and `material3-tokens.css`, plus add-on stylesheet `/luci-static/resources/bandix_plus/status.css?v=51`.
- The CSSOM scan returned the Bandix variable definitions from the add-on stylesheet, including `.bplus-page.theme-dark` setting `--bplus-bg: #131720`, `--bplus-card: #1d2431` and `--bplus-text: #e5e7eb`.
- The effective variables remained those dark values while `data-argon-mode="light"`.
- Crucially, the CSSOM result contained **no route-scoped No0bMaterial3 Bandix bridge rule** from the runtime-loaded `admin.css`.
- The current audit branch's generated candidate `admin.css` was separately inspected and **does contain** the route-scoped bridge that maps the Bandix variables and panel surfaces to the active semantic Material 3 tokens.

This distinguishes the observed runtime defect from the candidate source: the browser's loaded No0bMaterial3 stylesheet does not include the bridge already present in the current branch CSS. The screenshot/URL does not expose the package revision, so do not infer or state the exact installed revision from this CSSOM alone. The next safe check is a temporary, in-memory DevTools style preview of the existing candidate bridge; do not install packages or alter router configuration merely to perform this visual confirmation.


#### Bandix Plus Light semantic-token bridge — temporary browser preview, 2026-12-29

A temporary in-memory DevTools style preview applied the same route-scoped semantic mapping already present in the audit branch's Bandix adapter, plus the existing panel/card/section surface treatment. This preview did not modify router files, package contents, configuration or Git-tracked CSS.

The preview returned:
- `--bplus-bg: #f8fbf9`
- `--bplus-card: #e9ecea`
- `--bplus-text: #101211`
- First visible `.bplus-panel` computed background: `rgb(233, 236, 234)`

The accompanying mobile screenshot shows Interface Overview and Trend samples using light panels, with their headings now visibly readable and the previous dark-panel/light-shell mismatch removed in the previewed area. This confirms that applying the candidate semantic-token bridge overrides the add-on's persistent `.theme-dark` custom-property values while the root No0bMaterial3 mode is Light.

**Evidence boundary:** this was an injected DevTools preview on the existing runtime, not an installed package or a complete retest of every Bandix Plus section. It proves the intended CSS mapping works for the inspected root variables and visible panels, but does not yet constitute r16 package runtime acceptance. The temporary preview style should be removed before continuing unrelated browser QA; refresh also removes it.


#### Bandix Plus Light semantic-token bridge — full-page mobile preview, 2026-12-29

A further five-image sequence was supplied with the temporary DevTools bridge still active, covering the lower Bandix Plus Status page at the mobile viewport. The images show:

- **Trend samples:** the panel, toolbar and graph surface use the Light semantic surface; axis labels and upload/download traces remain distinguishable.
- **Device List:** the panel and table headers/rows use light surfaces with readable dark text. The multi-column table remains internally scrollable rather than being compressed into unreadable columns.
- **Device Usage Ranking:** filters, dates, preset-range controls and ranking rows use light surfaces; the ranking badges and upload/download totals remain distinguishable.
- **Traffic Timeline:** the date/filter controls, aggregation/device selectors, chart container and usage summary cards use light surfaces. The orange/cyan series remain visible against the chart background.
- **Guest control:** the guest rules panel and table use Light surfaces; its empty-state row remains readable, with the internal horizontal-scroll affordance still present.

The preview therefore visually covers all six major Status sections across the earlier upper-page screenshot and this lower-page sequence. The previously observed mixed dark-panel/light-shell appearance is absent in the previewed sections. No form, query, reset, add-rule, device-settings or delete action was activated.

**Acceptance boundary:** this is still a temporary in-memory stylesheet preview, not an installed r16 package or proof of backend/action behavior. It validates the candidate semantic bridge visually across the captured mobile Status page, but Gate G still requires retesting the exact candidate revision after packaging/staging, desktop 1440 px action reachability, other viewport sizes, Dark/System appearance, and keyboard/accessibility checks.

#### Bandix Plus Dark appearance — full-page mobile preview, 2026-12-29
A follow-up read-only computed-style check in Dark mode returned `data-argon-mode="dark"`, `--bplus-bg: #030403`, `--bplus-card: #060807`, `--bplus-text: #e3e5e4` and panel background `rgb(6, 8, 7)`. These values match the active No0bMaterial3 Dark semantic palette rather than the add-on's original hard-coded dark values (`#131720`, `#1d2431`, `#e5e7eb`). This provides computed-value confirmation that the same bridge follows the Dark tokens as well as the earlier Light values.


After changing No0bMaterial3 to Dark while keeping the same temporary semantic-token bridge active, a six-image mobile screenshot sequence was supplied. The captured Status sections include Interface Overview, Trend samples, Device List, Device Usage Ranking, Traffic Timeline and Guest control.

All six sections render with dark surfaces and legible light text. The line and bar charts remain visible against their dark chart backgrounds; table headers, rows, filters, date fields, ranking summaries and action controls remain readable. The multi-column Device List and Guest rules areas retain their internal horizontal table layout.

Together with the Light preview sequence, this visually demonstrates that the same semantic-token bridge follows both Light and Dark root palettes without a hard-coded palette switch. No device Settings/Delete, Query, Reset, Add rule, Save or Save & Apply action was activated.

**Acceptance boundary:** both mode checks were performed using an in-memory DevTools style injection against the existing router runtime. They validate the candidate CSS behavior visually, but do not prove the same CSS is installed as part of the r16 package. Exact candidate runtime retesting, 1440 px desktop checks, System appearance, remaining viewport matrix and keyboard/accessibility checks remain pending.


#### Bandix Plus Auto/System — dark preference check, 2026-12-29

With No0bMaterial3 mode set to `normal` (Auto), the browser reported `prefers-color-scheme: dark = true` and `light = false`. The active Material 3 tokens were `surface #030403`, `surface-container #060807` and `on-surface #e3e5e4`. The Bandix bridge variables matched those values exactly: background `#030403`, card `#060807`, text `#e3e5e4`.

This confirms Auto/System Dark propagation through the temporary semantic-token bridge. The complementary System Light preference check is still pending. This remains browser-preview evidence, not installed r16 package acceptance.


#### Bandix Plus Auto/System — Light preference check, 2026-12-29

With No0bMaterial3 mode left at `normal` (Auto), DevTools Rendering emulated `prefers-color-scheme: light`. The browser reported `dark=false` and `light=true`. Material 3 tokens were `surface #f8fbf9`, `surface-container #e9ecea` and `on-surface #101211`; Bandix variables matched exactly: background `#f8fbf9`, card `#e9ecea`, text `#101211`.

Together with the earlier Auto/System Dark check (`dark=true`, `light=false`, Bandix values matching `#030403`, `#060807`, `#e3e5e4`), this confirms both media-preference branches propagate through the same temporary semantic-token bridge while the theme mode remains Auto. The Light test used DevTools media emulation; it does not represent a change to the Windows system-wide appearance setting.

**Acceptance boundary:** these are browser-preview checks using the in-memory bridge, not runtime tests of an installed r16 package. Restore DevTools Rendering to **No emulation** and remove the temporary preview style after completing the capture. Exact staged-candidate acceptance remains pending.

### Bandix Plus Settings route — live visual capture

A subsequent screenshot of the **Settings** tab was supplied during the browser QA follow-up. The selected tab and visible General panel establish the route as `admin-network-bandix_plus-settings`.

The desktop screenshot shows the General settings surface with traffic collection, interface selection, log level, TC backend, persistence storage, host, port and data-directory controls. The visible form controls and helper text appear aligned, and no horizontal clipping is apparent in the captured region. The bottom action area shows Save & Apply, Save and Reset; **none of these actions was activated** during the capture.

This capture is visual evidence only. It does not prove that saving, validation, backend selection, persistence or service restart works, and it is not evidence for mobile layout, keyboard navigation or accessible-name acceptance. The screenshot does not expose the package revision, so it must not be treated as an r16 runtime retest. No configuration values from the screenshot are reproduced here.

The Settings tab does not show a Delete action. The earlier request to locate a Delete button on the Status/Interface Overview screenshot was incorrect; the visible gear button there is the interface Settings control. Do not use the Settings screenshot to infer device-row actions or the Dashboard table's reachability.


### Bandix Plus Status — mobile viewport capture, 2026-12-29

A five-image browser screenshot sequence was supplied at a responsive mobile viewport of approximately 390 CSS pixels wide. The capture covers the Status page from the upper interface/trend area through Device List, Device Usage Ranking, Traffic Timeline and Guest control.

Observed layout:

- **Interface Overview:** the interface card fits within the single-column content area. Counter values are visually abbreviated/truncated in their small statistic cells, while the IPv4/IPv6 and inbound/outbound summary rows remain arranged within the card.
- **Trend samples:** filter controls stack vertically. The heading, entry-count indicator and chart legend share a compact header area; the chart is constrained to the panel width.
- **Device List:** the section heading and filters stack vertically. The table keeps its desktop-style multi-column layout. Follow-up horizontal swipes successively expose MAC/IPv4/IPv6/Upload Rate, then Upload Rate/Download Rate/Upload bytes, and finally the far-right Actions column. The far-right capture visibly shows per-row **Settings** and **Delete** buttons. This confirms internal table scrolling and action reachability at the tested mobile width.
- **Device Usage Ranking:** the filters, date fields, query/reset controls and quick-range buttons reflow into a vertical layout. The ranking rows fit the content width, with metadata and totals compactly arranged.
- **Traffic Timeline:** filters, date fields, quick-range buttons, aggregation and device selectors stack into a single-column flow. The chart and three usage summary cards fit within the panel.
- **Guest control:** the table retains its multi-column structure. A later horizontal-scroll screenshot reaches the far-right headers **Whitelist**, **Enabled** and **Actions**. The table is empty in the capture, so this confirms header/column reachability but does not test per-row controls.

No Save, Query, Reset, Add rule, Device Settings or row-menu action was activated. These images are visual evidence, not confirmation of functional data queries or backend behavior. The capture footer from the corresponding desktop sequence identifies No0bMaterial3 `v0.1.1` on OpenWrt `24.10.8`, but does not identify the package revision; therefore it is not proof of r16 runtime acceptance.

**Mobile reachability result:** horizontal swipes confirmed that the Device List reaches the Settings and Delete row controls, and Guest rules reaches its far-right Whitelist, Enabled and Actions headers. The Guest rules table is empty, so row-level Guest actions remain untested. No controls were activated. Internal horizontal table scrolling is acceptable when the columns remain reachable without page-level horizontal overflow; do not force dense multi-column tables into unreadable squeezed columns merely to make every field fit at once.

## Evidence limitations

This inventory is derived from the 2026-12-24 package snapshot and the current candidate Git tree. It does not prove the router's packages or routes are unchanged today. Live QA requires a browser session on the router and must be performed without changing network, modem, firewall or system-service settings.

### Bandix Plus Device List desktop horizontal-scroll preview — 2026-12-29

A follow-up in-memory DevTools preview used the same route-scoped table layout rules present in the candidate stylesheet, at a CSS viewport of **1440 × 877**. The wrapper geometry and all eight populated Device List rows were measured after explicitly scrolling the Device List wrapper to its rightmost position.

Observed result:
- Device List wrapper: 1116 px client width, 1440 px scroll width, 324 px maximum horizontal scroll; final `scrollLeft` reached 324 px.
- Document: 1440 px client width and 1440 px scroll width; no document-level horizontal overflow.
- All eight rows exposed both **Settings** and **Delete** buttons fully inside the table wrapper and the viewport after the horizontal scroll.
- At the final scroll position the Settings buttons occupied x = 1221–1299 px and Delete buttons x = 1304–1371 px.

This passes the **desktop horizontal-scroll reachability check in the temporary CSS preview**. The initial left-edge position naturally left the Actions column outside the visible wrapper; after scrolling to the end, all action controls were visible. No Settings or Delete action was activated.

**Evidence limit:** this was an in-memory DevTools preview, not a test of the exact staged r16 package loaded without injected CSS, and not proof of installed-router runtime acceptance. Keep the exact candidate/package runtime retest as a separate pending item.

### Bandix Plus Schedule rules dialog — initial accessibility audit, 2026-12-29

**Keyboard follow-up:** a document-level `keydown`/`focusin` trace recorded Tab and Shift+Tab navigation while the Schedule rules dialog remained open. Focus traversed the page's navigation and dashboard controls before entering the dialog (Hostname, Save, Add rule, Close), then continued to footer links outside the dialog. Shift+Tab from the footer returned to Close, then traversed Add rule, Save and Hostname; from Hostname it could move to the page-level Add rule control outside the dialog. Further Tab/Shift+Tab traces continued to cross the dialog boundary. This confirms that the dialog does **not** contain keyboard focus (no focus trap), and that focus can escape to background content while the dialog remains open.

The final recorded active element was Close inside the dialog. This is the focus state at the time the audit was stopped, not proof of initial focus placement or focus restoration after close. The earlier DOM snapshot independently showed focus remained on the invoking Settings button immediately after the dialog was found. The audit listener was read-only; no Save or Add rule action was activated. Focus restoration after activating Close remains untested.


A read-only DOM inspection was performed while the Device List **Schedule rules** dialog was open. The visible dialog container was `.bplus-modal-panel.bplus-modal-panel--hub` (a DIV) with `tabindex="-1"`, but no `role`, `aria-modal`, `aria-label` or `aria-labelledby` attribute was present. The panel therefore did not expose an accessible dialog role or accessible name in the inspected DOM.

The active element remained the invoking **Settings** button outside the dialog (`insideDialog: false`), rather than moving focus into the newly opened panel. Four visible focusable descendants were found in this order: Hostname input, Save, Add rule and Close.

The Hostname text input has no id/name, no associated `<label>`, no `aria-label` and no `aria-labelledby`; its placeholder is **Device hostname**. A placeholder alone does not provide the persistent programmatic label expected for a form field. The input was therefore confirmed to have no accessible name in the inspected DOM.

**Confirmed initial findings:** missing dialog semantics/name; focus not moved into the dialog on open; Hostname input has no accessible name. These are browser-observed accessibility defects for the inspected live dialog. Keyboard Tab/Shift+Tab containment and focus restoration after closing have not yet been tested. No Save, Add rule or Close action was activated during the DOM inspection.

**Ownership boundary:** the Bandix Plus theme adapter in `less/pages/bandix-plus.less` is presentation-only CSS. It can style the panel but cannot assign dialog semantics, provide a programmatic input label, or implement focus management. These behaviors belong to the Bandix Plus dialog implementation. Do not attempt to mask the defect with CSS or claim that a visual adapter fixes it. Any behavioral repair needs the add-on's actual source and a separate, route-scoped implementation with keyboard regression tests; do not change its save, rule, RPC or configuration behavior as part of this visual adapter.

#### Keyboard traversal follow-up — Schedule rules dialog, 2026-12-29

A document-level `keydown` / `focusin` event monitor was used while the Schedule rules dialog remained open. The test sequence was five forward Tab presses followed by two Shift+Tab presses. The recorder's initial active element was the document BODY; the event stream first showed focus on the page's Skip to content link, followed by the No0b WRT brand link, navigation rail toggle, Status/System/Modem/Services/Network navigation buttons and the Interfaces link. Reverse traversal returned through the page navigation to Skip to content.

No `focusin` event targeted a descendant of `.bplus-modal-panel--hub`. The modal's Hostname, Save, Add rule and Close controls did not receive keyboard focus during this sequence. Focus traversed the background page while the dialog was open, confirming that keyboard focus is not trapped or contained by the dialog.

The recorder's initial active element differed from the earlier DOM snapshot (Settings button outside the dialog); the stop snapshot reported BODY. Despite that initial-focus discrepancy, the actual event stream consistently shows that all recorded focus destinations were outside the dialog. This is sufficient evidence of failed focus containment, but this sequence does not verify the expected first/last focus wrapping behavior from a correctly initialized modal focus state.

**Next check:** use the visible Close button once, without activating Save or Add rule, then inspect whether focus returns to the originating Device Settings button. Focus restoration remains untested.


#### Close-button follow-up — Schedule rules dialog, 2026-12-29

After the user attempted to dismiss the dialog using its visible **Close** button, the read-only snapshot returned `activeTag: BODY`, `isSettingsButton: false` and `dialogStillExists: true`. The dialog container was therefore still present at the time of inspection, and focus was not on the invoking Device Settings button. This result does **not** demonstrate successful dialog dismissal or focus restoration. It is not yet possible to distinguish whether the Close activation was not received, the dialog intentionally remained mounted, or dismissal failed; a follow-up should verify the visible dialog state after a deliberate Close-button click before testing restoration. No Save or Add rule action was activated.


#### Close retry confirmation — Schedule rules dialog, 2026-12-29

A second read-only snapshot after the user attempted the visible **Close** action again returned `dialogStillExists: true`, `dialogVisible: true`, `activeTag: BODY` and `isSettingsButton: false`. The Schedule rules panel therefore remained visibly present in the DOM after the retry, and focus was still on BODY rather than the invoking Settings button. This confirms that the attempted Close interaction did not result in an observed dismissal. The evidence does not establish why the click was ineffective (for example, whether the button event was received or the add-on's close handler failed). Focus restoration cannot be tested until dismissal succeeds. No Save or Add rule action was activated.


#### Close control DOM inspection — Schedule rules dialog, 2026-12-29

A read-only inspection of the three dialog buttons found **Save**, **Add rule** and **Close**. All three are enabled `type="button"` controls. The Close control has class `.btn.cbi-button.cbi-button-reset`, with no `aria-label`, `title` or inline `onclick` attribute. The absence of an inline handler does not prove that no JavaScript listener is attached; framework/delegated event handling remains possible. This DOM snapshot alone does not explain why the dialog stayed visible after the user's Close attempts. Do not activate Save or Add rule while investigating.


#### Close click-listener inspection — Schedule rules dialog, 2026-12-29

Chrome DevTools `getEventListeners()` reports one non-capturing, non-passive, non-once `click` listener directly on the Close button. The dialog element and its immediate parent report no listeners in this inspection. The button's `onclick` property remains null, which is consistent with an `addEventListener`-registered handler. This narrows the investigation: a click listener is attached to Close, so the earlier null inline `onclick` attribute was not evidence of a missing handler. The listener's behavior and whether it executes successfully are not yet known. No handler was invoked programmatically; Save/Add rule were not activated.


#### Close click-event capture — Schedule rules dialog, 2026-12-29

A temporary capture-phase listener was attached to the Close button and the user then clicked Close once through the normal UI. The recorder captured exactly one `click` event with both `target` and `currentTarget` equal to the Close button (`button.cbi-button-reset`); `defaultPrevented` was `false`. The subsequent DOM check still reported the dialog present and visible. This confirms that the click event reached the Close button and that it was not observed as default-prevented by the capture-phase recorder. It does not prove whether the add-on's registered listener ran to completion, whether it attempted a state update, or whether another rendering/state mechanism kept the dialog mounted. The cause remains unresolved; no Save or Add rule action was used.


#### Bandix Plus native Close handler identified — 2026-12-29

Using a DevTools function breakpoint on the button's registered click listener, the debugger stopped in the installed Bandix Plus view source (`view/bandix_plus/index.js`). The visible handler is registered on `this.el.scheduleHubCloseBtn` and executes `ev.preventDefault()` followed by `this.closeScheduleHubAll()`. This confirms the correct add-on Close handler was reached; earlier pauses on `document.click` belonged to the theme appearance controller and were unrelated. The screenshot shows execution paused at `ev.preventDefault()`; the close method body and its resulting DOM/focus behavior have not yet been inspected. Do not infer a defect in `closeScheduleHubAll()` until its implementation is examined and the call is allowed to complete. No Save or Add rule action was activated.


#### Close-all method body inspected — 2026-12-29

Stepping into the native `closeScheduleHubAll()` method shows this ordered sequence: `hideScheduleDeleteConfirm()`, `hideScheduleRuleModal()`, `hideScheduleHubModal()`, set `scheduleHubDevice = null`, then `resetScheduleForm()`. The method therefore explicitly attempts to hide both the Schedule rules dialog and its Schedule hub parent. The screenshot shows execution paused at the first statement; it does not yet establish that the method completed or that `hideScheduleHubModal()` successfully changed the visible DOM state. The implementation of that hide method and the post-execution result remain to be checked. No Save or Add rule action was activated.


#### Bandix Plus hub hide implementation inspected — 2026-12-29

Stepping into `hideScheduleHubModal()` shows that it checks `this.el.scheduleHubOverlay` and, when present, removes the CSS class `show` from that overlay via `classList.remove('show')`. The overlay element is expected to remain in the DOM; therefore `dialogStillExists: true` alone is not evidence of failed dismissal. The decisive post-close checks are whether the overlay loses `show` and whether it becomes visually hidden, followed by whether focus returns to the originating Settings control. The screenshot shows the debugger paused at the method's condition before confirming that the class removal executed. No Save or Add rule action was activated.


#### Close execution and post-dismissal focus result — 2026-12-29

After stepping through `closeScheduleHubAll()` and `hideScheduleHubModal()`, the read-only post-execution snapshot reported the Schedule rules panel still present in the DOM but hidden: the panel computed `visibility: hidden`; its `.bplus-modal-overlay` ancestor had `visibility: hidden`, `opacity: 0` and no `show` class. The overlay remained a DOM node by design, so this is a successful visual dismissal, not a close failure. The active element after dismissal was `BODY`, not the invoking `.bplus-device-settings-btn`. Therefore, dismissal is confirmed for this tested interaction, while focus restoration to the invoking Settings control failed. This result supersedes the earlier provisional interpretation that the dialog remained visibly open; earlier snapshots were captured before the close method had been stepped through to completion. No Save or Add rule action was activated.


#### Bandix Plus Schedule dialog opener inspected — 2026-12-29

The DevTools search results show `showScheduleHubModal()` is called from `openScheduleHub(dev)`. The visible body of `openScheduleHub(dev)` sets `scheduleHubDevice`, hides the nested Schedule Rule modal, resets the form, fills the form from the selected device, renders the rules list, sets the dialog title to `Schedule rules`, and calls `showScheduleHubModal()`. No save of the previously focused trigger element and no explicit focus transfer into the dialog are visible in this function body. This is consistent with the observed initial focus remaining outside the dialog and the post-dismissal focus landing on BODY. The exact Settings-button listener that invokes `openScheduleHub(dev)` has not yet been inspected, so this is a strong source-level lead rather than a complete caller-path audit.


#### Bandix Plus Schedule opener wrapper traced — 2026-12-29

The second `openScheduleHub` search result identifies `openScheduleModalForDevice(dev)`, whose body simply delegates to `this.openScheduleHub(dev)`. This is an intermediate wrapper, not yet the actual Device List row Settings button event binding. The visible wrapper does not capture the active trigger or manage focus. The immediate caller / Settings button registration still needs to be located before completing the caller-path audit.


#### Device List Settings caller and focus-restoration comparison — 2026-12-29

The complete user-supplied installed `view/bandix_plus/index.js` identifies the actual caller. A delegated click listener on `this.el.deviceBody` (around line 3738) finds `.bplus-device-settings-btn`, calls `ev.preventDefault()`, resolves the device from the button's `data-bplus-mac` and `data-bplus-iface`, then calls `this.openScheduleModalForDevice(dev)`. The `btn` reference is not passed to the opener or saved to a Schedule-specific trigger property. `openScheduleModalForDevice(dev)` only delegates to `openScheduleHub(dev)`, and `openScheduleHub(dev)` populates the dialog and calls `showScheduleHubModal()` without visible focus transfer. The Close path hides the overlay but does not restore focus. This source path matches the browser evidence: focus did not move into the dialog on open and was BODY after dismissal.

A useful in-file comparison exists in the device-delete confirmation path: `deleteDevice(dev, button)` stores `button` in `pendingDeleteDeviceButton`; `hideDeviceDeleteConfirm()` stores that reference locally, removes the overlay's `show` class, clears the pending state, then calls `button.focus()` if the button remains in the document. The Schedule dialog can use the same trigger-reference pattern, with its own state property and guarded focus restoration, without changing RPC/save/rule behavior. A complete accessible-dialog fix also needs initial focus placement, dialog role/name/modal semantics, a Hostname label, and Tab/Shift+Tab containment; these are separate from CSS styling.


#### Complete Bandix Plus Schedule dialog caller-path audit — 2026-12-29

The installed `view/bandix_plus/index.js` supplied for this audit confirms the full path. The Device List uses one delegated `click` listener on `this.el.deviceBody`; it identifies `.bplus-device-settings-btn`, prevents the default action, resolves the selected device, and calls `openScheduleModalForDevice(dev)`. That wrapper calls `openScheduleHub(dev)`, which populates the form and calls `showScheduleHubModal()`; the latter only adds the overlay's `show` class. No trigger button is passed to or retained by the Schedule dialog path, and no initial focus is assigned there. `closeScheduleHubAll()` hides the nested rule modal and hub overlay, clears the selected device and resets the form; `hideScheduleHubModal()` only removes the `show` class and does not restore focus.

The Schedule Hub markup is missing dialog semantics: its panel is created as a plain `div` with class `bplus-modal-panel bplus-modal-panel--hub`, without `role="dialog"`, `aria-modal="true"` or `aria-labelledby`. Its heading exists as `scheduleHubTitle`, but is not programmatically connected to the panel. The Hostname field is created as an input with only class, type and placeholder; it has no `id` or associated `for` binding, while the adjacent visible label is created without `for`. This matches the live DOM accessibility snapshot.

The same file contains an implementation precedent for the required behavior: device deletion stores the trigger in `pendingDeleteDeviceButton`, focuses the confirmation button on open, then restores focus to the saved trigger after hiding the confirmation overlay (guarded by `document.documentElement.contains(button)`). The Schedule dialog should use its own saved trigger reference, move focus into the dialog on open, implement keyboard containment/Escape handling as appropriate, and restore focus on close. These are Bandix Plus add-on source changes, not theme CSS work. Keep the No0bMaterial3 adapter CSS-only and do not change Schedule RPC, save, rule or configuration behavior.


#### Proposed Bandix Plus Schedule Hub accessibility patch — 2026-12-29

A separate review patch was prepared from the complete user-supplied `view/bandix_plus/index.js` snapshot; it is not committed as add-on source in this theme repository and has not been applied to the router. It passes `node --check`, a unified-patch dry run against the exact uploaded source, and 11 static assertions. The proposed changes retain the Settings trigger reference, add dialog/name/modal semantics, associate the Hostname label, move initial focus into the hub, contain Tab/Shift+Tab, close on Escape and restore focus to the original trigger if it remains connected and enabled. Existing RPC declarations and Schedule operations are unchanged in the patch. Runtime browser acceptance remains pending. The nested Schedule Rule editor opened by Add rule is a separate overlay and is explicitly outside this patch's focus-management scope.


#### Isolated Chromium validation of Schedule Hub accessibility patch — 2026-12-29

The proposed patch was extracted to an isolated development workspace and tested in headless Chromium using a small DOM fixture that imports the exact patched implementations of `getScheduleHubFocusableElements`, `handleScheduleHubKeydown`, `showScheduleHubModal`, `hideScheduleHubModal`, `openScheduleHub`, `openScheduleModalForDevice` and `closeScheduleHubAll`. **19/19 browser-fixture checks passed**, covering initial hidden/ARIA state, dialog role/name/modal semantics, Hostname label association, overlay open/close, initial focus, Chromium accessibility-tree naming, delegated Settings trigger/device handoff, forward/reverse Tab wrapping (including panel focus and empty-focusable fallback), Escape, focus restoration, disconnected trigger safety, Save/Add fixture controls and absence of uncaught browser errors.

Static validation passed **13/13 checks**: patch dry-run against the exact supplied baseline at the expected relative path; `node --check`; byte-for-byte preservation of the full RPC declaration block; unchanged `submitSchedule`, `submitScheduleHubHostname`, `openScheduleRuleModalAdd`, `runDeleteScheduleConfirmed`, `runDeleteDeviceConfirmed`, `deleteDevice` and `findDeviceForScheduleClick` methods; no No0bMaterial3 RPC namespace added; expected Schedule Hub focus/ARIA hooks present. SHA-256 baseline: `40c59cec108b817431411f83d0ed84262141c4a481e8eafedaf80403c1e19be8`. SHA-256 patched view: `f0e33846da2237d69c1d9080448f35166d86fe49ce6dff5c17582be4c6b418ac`.

**Evidence boundary:** these are isolated Chromium DOM-fixture tests using the exact patched methods, not a full LuCI/Bandix Plus page integration. The fixture does not execute actual router RPC operations; Save/Add fixture callbacks only confirm controls remain operable, while the source-level Schedule submit/add/delete functions are separately verified unchanged. Real add-on runtime testing, actual Save/Add/delete operations, the nested Schedule Rule editor's separate focus behavior, and screen-reader/forced-colors QA remain pending. No router/add-on/UCI/theme files were modified.


#### Installed Bandix Plus runtime package export and patch adaptation — 2026-12-29

The user exported the installed `luci-app-bandix-plus` package from the OpenWrt router. `opkg status` identifies version `0.1.3-r1`, status `install user installed`, architecture `all`, dependencies `libc`, `luci-base`, `luci-lib-jsonc`, `curl` and `bandix-plus`. The archive integrity check passed on the router and the received archive SHA-256 independently matched: `f8247574350be493bb5d7e5aad4b9503b90e62b4cba0b30134dbc68b3c32c1b1`.

The export contains the live `index.js`, `status.css`, `settings.js`, RPC helper, menu JSON, ACL JSON and status descriptor, plus opkg metadata/scripts. The installed `index.js` SHA-256 is `0ccd48fbf606dc1bae9a57a71af1affb686be4f1302890cc1c966fe0561d32a2`. The prior complete wrapped source and the exported runtime file have identical JavaScript token streams after removing the outer LuCI wrapper and ignoring whitespace/comments (44,063/44,063). The prior patched source and a runtime-format adaptation likewise match (44,538/44,538). The original unified diff could not directly apply to the compact runtime representation, so a guarded runtime patcher was generated against the exact installed-file SHA; it requires all 10 replacement anchors exactly once and writes a separate candidate file.

The installed-runtime candidate `index.js` SHA-256 is `5422e8d8790b60266c4fe4122a746f4b09c992a8bba527581fe9d73effe5b2c2`. Runtime-specific validation passed 26/26 checks, including `node --check`, unchanged RPC declaration prefix, byte-for-byte unchanged Schedule submit/hostname/Add/Delete and device lookup methods, presence of the new ARIA/focus hooks, and SHA verification that every other captured runtime package file is unchanged. The source-level Chromium fixture remains 19/19 and source static validation 13/13. This candidate is an unpacked development bundle, not a rebuilt IPK/APK or live-router integration test. Actual RPC operations, full LuCI page integration, nested Schedule Rule overlay focus behavior and screen-reader/forced-colors QA remain pending.

The opkg file manifest also listed `/etc/uci-defaults/40_luci-bandix-plus`, but this one-time defaults script was absent on the live filesystem at export time, so it was not included. All other listed runtime payload files were present and archived.


#### Runtime CSS/JS integration contract audit — 2026-12-29

The exact installed `status.css` and patched runtime `index.js` were checked together against a representative Schedule Hub DOM contract. **15/15 static integration checks passed**: overlay fixed positioning and hidden base state (`visibility:hidden`, `opacity:0`, `pointer-events:none`); `.show` state (`visible`, `opacity:1`, pointer events enabled); Hub panel 560px width cap, viewport-relative max-height and scrollable overflow; nested overlay stack z-index; shared Hub/Guest width selector; JS show/hide hooks and dialog ARIA semantics. A Playwright Chromium rendering run using the actual CSS and representative DOM fixture was attempted, but this execution environment blocked both `file://` and loopback HTTP navigation with `net::ERR_BLOCKED_BY_ADMINISTRATOR`; no computed-style browser-rendering result is claimed. The runnable fixture and scripts are included in the updated QA ZIP for local execution. Full LuCI module loading, real RPC, Schedule Rule nested overlay behavior and screen-reader/forced-colors QA remain pending.

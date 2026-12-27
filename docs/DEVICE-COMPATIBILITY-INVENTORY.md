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
| `luci-app-bandix-plus` | `0.1.3-r1` | `less/pages/bandix.less` exists | Possible mapping; confirm route and DOM before claiming coverage |
| `luci-app-crontab-wizard` | `1.0.3-r20250921` | `less/pages/crontab.less` and `crontabhelper.less` exist | Possible mapping; confirm exact page coverage |
| `luci-app-diskman` | `0.2.13-r4` | `less/pages/diskman.less` | Dedicated adapter present; live QA pending |
| `luci-app-internet-detector` | `1.7.0-r1` | `less/pages/internet-detector.less`; scoped to the Overview status include `.id-connected`/`.id-disconnected`, maps status colors to semantic success/error roles | Dedicated source adapter present; live browser QA pending |
| `luci-app-modemdata` | `1.0.32` | `less/pages/modemdata.less`; scoped to `admin/modem/modemdata/*`, maps connection/signal states, interface cards, diagnostics output and modal surfaces to Material 3 tokens | Dedicated source adapter present; live browser QA pending |
| `luci-app-nikki` | `1.26.2-r1` | `less/pages/nikki.less`; scoped to `admin/services/nikki/*`, styles native CBI text editor/log views with a responsive monospace control | Dedicated source adapter present; live browser QA pending |
| `luci-app-openclash` | `0.48.002` | `less/pages/openclash.less` | Dedicated adapter present; live QA pending |
| `luci-app-ramfree` | `1.0-r3` | No clearly matching adapter found | No dedicated adapter found; live QA pending |
| `luci-app-remote-pro` | `2.0.0` | No clearly matching adapter found | No dedicated adapter found; live QA pending |
| `luci-app-sms-tool-js` | `2.0.41` | No clearly matching adapter found | No dedicated adapter found; live QA pending |
| `luci-app-tailscale` | `1.2.6-r1` | `less/pages/tailscale.less` | Dedicated adapter present; live QA pending |
| `luci-app-tomato-tunnel` | `1.8.2-r1` | No clearly matching adapter found | No dedicated adapter found; live QA pending |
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
3. **RAMFree, Remote Pro, SMS Tool JS and Tomato Tunnel:** inspect exact installed page markup before writing adapters. Bandix Plus and Crontab Wizard remain probable mappings needing route/DOM confirmation.
4. **Existing adapters:** live-check Diskman, OpenClash, Tailscale, ttyd, Package Manager and the probable Bandix/Crontab mappings.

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

## Evidence limitations

This inventory is derived from the 2026-12-24 package snapshot and the current candidate Git tree. It does not prove the router's packages or routes are unchanged today. Live QA requires a browser session on the router and must be performed without changing network, modem, firewall or system-service settings.

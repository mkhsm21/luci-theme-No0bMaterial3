# No0bMaterial3 — Browser QA Guide

This guide defines how to record real browser evidence for the pre-release candidate. Source regression tests are not a substitute for this procedure.

## Important version boundary

The latest available router snapshot reports No0bMaterial3 `0.1.1-r11` installed. The current audit branch contains newer source adapters and has not been built or installed. Therefore:

- The already-installed r11 UI may be used for baseline checks of the existing shell and shared components.
- New r14 CSS adapters cannot be considered browser-tested until the final package or an equivalent isolated preview is served.
- Do not install or replace the router's theme as part of this guide. Installation requires the verified recovery backup and explicit approval.

## 1. Capture a baseline

Open LuCI in the browser and verify that the theme is active. Record the current route, appearance and density visible in the page. Do not include passwords, public IPs, modem identifiers, phone numbers, SIM details, private hostnames or user-specific configuration values in screenshots or reports.

In browser DevTools Console, run the contents of `tools/browser-qa-snapshot.js`. It returns a read-only JSON object with:
- Current route, appearance, palette and density.
- Viewport and document dimensions, including horizontal overflow.
- Main content bounds.
- Visible focusable control count and controls without an accessible name.
- Reduced-motion, increased-contrast and forced-colors preferences.
- Key Material 3 semantic color tokens.
- Failed image count and visible elements extending beyond the viewport.

The helper does not change the DOM, read input values, issue network requests, call RPC, write UCI or persist data. Copy the returned JSON into the QA record after removing any route or element details that could disclose private configuration. The default login fallback is now the project-created `img/background-default.svg`; verify uploaded local images/videos and online provider fallback still take precedence as configured.

## 2. Viewport matrix

Test these viewport sizes in the browser's responsive/device toolbar. Use the CSS viewport size, not the physical screen resolution.

| Class | Viewport |
|---|---:|
| Small phone | 360×800 |
| Phone | 375×812 |
| Common phone | 390×844 |
| Large phone | 430×932 |
| Small tablet | 768×1024 |
| Landscape tablet | 1024×768 |
| Desktop | 1280×800 |
| Desktop | 1440×900 |
| Large desktop | 1920×1080 |

Also test one width immediately below and above each breakpoint in `less/responsive.less` and the menu navigation module. Record the exact CSS viewport width in each result. On devices with display cutouts or a home indicator, verify the header, drawer controls, content margins and footer remain inside the safe area; on standard desktops, confirm the safe-area fallback adds no spacing.

## 3. Appearance and density matrix

For representative pages, capture:
- Light appearance.
- Dark appearance.
- System appearance with the operating-system preference set to Light, then Dark.
- Adaptive density.
- Comfortable density.
- Compact density.

Do not infer that System mode works merely because the explicit Light and Dark selections work.

## 4. Required core LuCI pages

Test at least:
- Dashboard / System Overview.
- Network / Interfaces.
- Firewall.
- DHCP and DNS.
- Wireless.
- System / Startup and Scheduled Tasks.
- System / Software or Package Manager.
- System / Administration / Save & Apply.

For each page, verify page bounds, form labels, tables, dropdowns, tabs, dialogs, long text, empty/error states and native Save & Apply behavior. The theme must not intercept, duplicate or bypass native LuCI actions.

## 5. Installed add-on pages

Use `docs/DEVICE-COMPATIBILITY-INVENTORY.md` as the authoritative route list for the recorded device snapshot.

Prioritize the source adapters added during this audit:
- 3ginfo-lite: Details, Diagnostics and Configuration.
- Modemdata: Preview, Diagnostics, Modem Configuration and Package Configuration.
- AdGuard Home: service status and configuration.
- Nikki: App Config, Profile, Mixin Config, Proxy Config, Editor and Log.
- Internet Detector: Overview connected/disconnected status.
- SMS Tool JS: Received Messages, Send Messages, Call Log, USSD, AT Commands, Configuration and Support.
- Tomato Tunnel: status/cards, charts, logs, settings and service actions.
- Bandix Plus: Status, Settings, traffic charts, device tables and dialogs.
- Crontab Wizard: five multiselect fields, preview, command, description and Add/Reset actions.

Verify that app-owned polling, RPC, command execution and Save/Apply actions remain owned by the original add-on. For SMS Tool JS, navigate away and verify that its unscoped table/checkbox rules do not leak into other LuCI routes. For Tomato Tunnel, verify its dynamic stylesheet/view loader. For modemdata, verify the optional external BTS map fallback when network access is unavailable.

Remote Pro remains blocked from source-specific styling because the public mirrors inspected do not provide its view/CSS source. Capture its route and rendered DOM during device QA before proposing an adapter. RAMFree has no rendered theme-owned UI in the inspected source.

## 6. Accessibility checks

Use keyboard only:
- Tab and Shift+Tab move through visible controls in a logical order.
- Enter and Space activate the expected native controls.
- Escape closes the theme's own drawer/overlay and returns focus to its trigger.
- LuCI dialogs retain their own Escape and focus behavior.
- Focus indicators remain visible on links, buttons, inputs, selects and textareas.
- Disabled controls remain visibly disabled and cannot be activated.

Also emulate:
- `prefers-reduced-motion: reduce`.
- `prefers-contrast: more`.
- `forced-colors: active`.

Check that text, status badges and chart series remain distinguishable without relying only on hue. A browser snapshot with zero unnamed controls is a diagnostic signal, not a substitute for screen-reader testing.

## 7. Browser console and evidence record

For every failure, record:
- Page route (remove private query parameters).
- Browser and version.
- Exact viewport width × height.
- Appearance and density.
- Reproduction steps using non-sensitive sample data.
- Console error and relevant computed style.
- Screenshot with private values redacted.

Do not mark an app compatible based only on a screenshot of its landing page. Check at least one functional interaction and a return navigation to another LuCI page.

## 8. Acceptance rule

A browser test is complete only when an actual No0bMaterial3 candidate page is loaded in a browser and the result is recorded. The diagnostic helper, automated CI and existing screenshots are supporting tools; they are not evidence that an uninstalled r14 adapter has passed visual acceptance.

# No0bMaterial3

**A modern, adaptive OpenWrt LuCI theme.**

No0bMaterial3 is a LuCI theme with its own package identity, configuration,
RPC services, static assets and templates. It provides responsive desktop
and mobile layouts, light and dark appearance modes, customizable colors,
login layouts, wallpapers and branding.

<!-- NO0BMATERIAL3_RELEASE_STATUS_START -->
Release information: see the [No0bMaterial3 GitHub Releases](https://github.com/mkhsm21/luci-theme-No0bMaterial3/releases) page.
<!-- NO0BMATERIAL3_RELEASE_STATUS_END -->

[English](README.md) · [简体中文](README_ZH.md)

## Features

- Responsive LuCI interface.
- Light, dark and system-following appearance.
- Antique Celadon is the default palette; Material 3 Default and custom primary colors are also available.
- Seed-derived Material 3 semantic colors for light and dark appearances.
- Adaptive, Comfortable and Compact interface density settings.
- Classic and centered login layouts.
- Adjustable corner radius and glass effects.
- Local image/video backgrounds and supported online wallpaper sources.
- Custom browser icon and login branding.
- LuCI and third-party application layout adaptations.

## Installation

Download the package matching your router architecture, firmware release
and native package manager from the
[No0bMaterial3 GitHub Releases](https://github.com/mkhsm21/luci-theme-No0bMaterial3/releases).

Use packages built for your firmware and do not mix IPK and APK formats.

### OPKG / IPK

```sh
opkg update
opkg install ./luci-theme-no0bmaterial3_*.ipk
```

### APK v3

```sh
apk add --allow-untrusted ./luci-theme-no0bmaterial3-*.apk
```

Install a matching `luci-i18n-no0bmaterial3-*` translation package when it is
available in the same release and package format.

The package includes an executable UCI-default script which OpenWrt's standard
post-install hook applies automatically. It registers **No0bMaterial3** in
LuCI's theme list without changing the currently active theme. Select it in LuCI's design
settings when you are ready to switch. Open **System → No0bMaterial3 Settings**
to configure the theme.

## Configuration

The theme configuration is stored at:

```text
/etc/config/no0bmaterial3
```

Available settings include appearance mode, primary colors, login layout,
corner radius, glass effects, transparency and wallpaper preferences.

Local image and video backgrounds are supported. Online wallpaper sources
may require their own API credentials.

## Existing Argon installations

No0bMaterial3 uses separate configuration and resource namespaces. It does
not automatically import, migrate, overwrite or delete existing Argon
configuration.

Back up your router configuration before changing themes. Recreate required
appearance settings manually in No0bMaterial3.

## Development and attribution

See the [development guide](docs/DEVELOPMENT.md).

Historical upstream release notes are preserved in
[docs/upstream-history](docs/upstream-history/). See
[UPSTREAM_ORIGIN.md](docs/UPSTREAM_ORIGIN.md) and [LICENSE](LICENSE).

## Project links

- [Source repository](https://github.com/mkhsm21/luci-theme-No0bMaterial3)
- [Releases](https://github.com/mkhsm21/luci-theme-No0bMaterial3/releases)
- [Issue tracker](https://github.com/mkhsm21/luci-theme-No0bMaterial3/issues)
- [Release history](RELEASE.md)

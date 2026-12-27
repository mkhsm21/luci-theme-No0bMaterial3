## Installation and upgrades / 安装与升级

Download the package matching your router architecture, firmware release
and native package manager from the
[No0bMaterial3 GitHub Releases](https://github.com/mkhsm21/luci-theme-No0bMaterial3/releases).

Do not mix IPK and APK package formats. Use a theme package and matching
translation packages from the same release.

### OPKG / IPK

```sh
opkg update
opkg install ./luci-theme-no0bmaterial3_*.ipk
```

### APK v3

```sh
apk add --allow-untrusted ./luci-theme-no0bmaterial3-*.apk
```

Install a matching `luci-i18n-no0bmaterial3-*` package when it is available
for the same release and package format.

The package includes an executable UCI-default registration script. OpenWrt's
standard package post-install hook applies it immediately after installation.
It registers **No0bMaterial3** in LuCI's theme list without changing
`luci.main.mediaurlbase`, so the theme already
active on the router remains active. Select **No0bMaterial3** in LuCI design
settings only when you are ready to switch. Open **System → No0bMaterial3
Settings** to configure the theme.

### Configuration and existing Argon installations / 配置与现有 Argon 安装

No0bMaterial3 stores its configuration separately at
`/etc/config/no0bmaterial3`. Existing Argon configuration is not automatically
imported, migrated, overwritten or deleted.

Back up your router configuration before changing themes. Recreate any
required appearance settings manually in No0bMaterial3.

No0bMaterial3 使用独立的配置文件：`/etc/config/no0bmaterial3`。
现有 Argon 配置不会被自动导入、迁移、覆盖或删除。
切换主题前请备份路由器配置，并在 No0bMaterial3 中手动重新设置所需的外观选项。

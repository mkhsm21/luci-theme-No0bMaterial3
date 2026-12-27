# No0bMaterial3

**现代化、响应式的 OpenWrt LuCI 主题。**

No0bMaterial3 是一个具有独立软件包标识、配置命名空间、RPC 服务、
静态资源目录和主题模板的 LuCI 主题。它提供适配桌面与移动设备的界面、
亮色和暗色外观、自定义配色、登录布局、壁纸及品牌资源管理。

<!-- NO0BMATERIAL3_RELEASE_STATUS_START -->
发行信息请参阅 [No0bMaterial3 GitHub Releases](https://github.com/mkhsm21/luci-theme-No0bMaterial3/releases)。
<!-- NO0BMATERIAL3_RELEASE_STATUS_END -->

[English](README.md) · **简体中文**

## 功能特性

- 适配桌面和手机屏幕的响应式 LuCI 界面。
- 亮色、暗色及跟随系统的外观模式。
- 自定义主色和暗色配色。
- 经典侧栏与居中卡片登录布局。
- 可调整界面圆角和毛玻璃效果。
- 本地图片、视频背景及受支持的在线壁纸源。
- 自定义浏览器图标和登录品牌资源。
- LuCI 页面及第三方应用布局适配。

## 安装

请从 [No0bMaterial3 GitHub Releases](https://github.com/mkhsm21/luci-theme-No0bMaterial3/releases)
下载与路由器架构、固件版本及原生包管理器匹配的软件包。

### OPKG / IPK

```sh
opkg update
opkg install ./luci-theme-no0bmaterial3_*.ipk
```

### APK v3

```sh
apk add --allow-untrusted ./luci-theme-no0bmaterial3-*.apk
```

如有对应语言包，请安装同次发行、相同包格式的
`luci-i18n-no0bmaterial3-*`。不要混用 IPK 和 APK 格式。

安装程序只会将 **No0bMaterial3** 注册为可选主题，不会自动切换当前主题。准备切换时，请在 LuCI 的设计设置中手动选择它。

打开 **系统 → No0bMaterial3 Settings** 配置主题。

## 配置

主题配置文件位于：

```text
/etc/config/no0bmaterial3
```

可配置外观模式、主色、登录布局、圆角、毛玻璃效果、透明度及壁纸偏好。

支持本地图片和视频背景。部分在线壁纸服务可能需要单独的 API 凭据。

## 已有 Argon 安装

No0bMaterial3 使用独立的配置和资源命名空间。
它不会自动导入、迁移、覆盖或删除已有的 Argon 配置。

切换主题前请备份路由器配置。需要的外观设置请在 No0bMaterial3 中手动重新配置。

## 开发与来源说明

请参阅[开发文档](docs/DEVELOPMENT_ZH.md)。

上游历史发行记录保存在
[docs/upstream-history](docs/upstream-history/)。
来源及版权信息请参阅 [UPSTREAM_ORIGIN.md](docs/UPSTREAM_ORIGIN.md)
和 [LICENSE](LICENSE)。

## 项目链接

- [源码仓库](https://github.com/mkhsm21/luci-theme-No0bMaterial3)
- [发行版本](https://github.com/mkhsm21/luci-theme-No0bMaterial3/releases)
- [问题反馈](https://github.com/mkhsm21/luci-theme-No0bMaterial3/issues)
- [版本历史](RELEASE_ZH.md)

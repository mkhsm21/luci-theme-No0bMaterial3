# No0bMaterial3 开发指南

[English](DEVELOPMENT.md) · [README](../README_ZH.md)

## 项目标识

No0bMaterial3 是一个 OpenWrt LuCI 主题软件包。

软件包名称：`luci-theme-no0bmaterial3`

主题标识：`no0bmaterial3`

该软件包拥有独立的 UCI 配置、RPC 服务、
静态资源目录和主题模板的 LuCI 主题。它提供适配桌面与移动设备的界面、
亮色和暗色外观、自定义配色、登录布局、壁纸及品牌资源管理。

## 使用 OpenWrt 构建

请使用已配置 LuCI feed 的 OpenWrt 构建环境。

当软件包通过 LuCI feed 集成时：

```sh
cd ~/openwrt-24.10
make menuconfig
make package/feeds/luci/luci-theme-no0bmaterial3/compile V=s
```

如果源码直接放在 `package/` 目录下，请改用对应的直接软件包路径。

在 `menuconfig` 的 LuCI 主题软件包选项中选择 No0bMaterial3。

构建产物取决于 OpenWrt target、包管理器、SDK 和 feed 修订版本。
针对其他 OpenWrt 版本的 SDK 构建，不能证明与所有固件版本兼容。

## 源码目录

| 路径 | 用途 |
| --- | --- |
| `Makefile` | 软件包标识、依赖及元数据 |
| `htdocs/luci-static/no0bmaterial3/` | 主题 CSS、图片、字体、背景和图标 |
| `htdocs/luci-static/resources/` | LuCI JavaScript 模块和视图 |
| `ucode/template/themes/no0bmaterial3/` | LuCI 主题模板 |
| `root/etc/config/no0bmaterial3` | 默认 UCI 配置 |
| `root/usr/libexec/rpcd/` | RPC 服务实现 |
| `root/usr/share/rpcd/acl.d/` | RPC、UCI 和文件权限 |
| `root/usr/share/luci/menu.d/` | LuCI 菜单注册 |
| `root/usr/share/ucode/luci/` | 主题 Ucode 模块 |
| `po/` | 翻译目录 |
| `tests/` | 自动化测试 |
| `tools/` | 主题资源生成工具 |
| `.github/workflows/` | CI 和发行工作流 |
| `.github/scripts/` | 验证及发行脚本 |

## 运行时配置

主题配置文件：

`/etc/config/no0bmaterial3`

LuCI 设置菜单节点：

`admin/system/no0bmaterial3-config`

主题使用以下 RPC 有务：

- `luci.no0bmaterial3`
- `luci.no0bmaterial3_appearance`
- `luci.no0bmaterial3_branding`
- `luci.no0bmaterial3_wallpaper`

静态资源路径：

`/www/luci-static/no0bmaterial3/`

Ucode 模块使用 `luci.no0bmaterial3-*` 命名空间。

新增运行时接口时，必须保持这些标识一致。不要重新引入旧 Argon
软件包、UCI、RPC 或静态资源标识。
## 样式与主题资源

LESS 源码用于维护主题样式。生成后的样式表随主题一起保存在：

`htdocs/luci-static/no0bmaterial3/css/`

修改 LESS 文件后，重新生成已提交的资源：

```sh
npm install --global less@4.1.3
sh tools/build-theme-assets.sh
```

检查 `base.css`、`admin.css`、`cascade.css` 和 `js-version`。不要直接修改生成的 CSS，而应更新对应的 LESS 源码。

## LuCI 模板与 Ucode

主题模板位于 `ucode/template/themes/no0bmaterial3/`。

Ucode 模块安装在 `root/usr/share/ucode/luci/`，并使用 `luci.no0bmaterial3-*` 命名空间。

保持模块导入、模板路径和模块名称一致。登录模板不得导入仅在已认证后台页面中可用的模块。

使用与目标运行时兼容的 Ucode 可执行文件，并提供所需的共享库和模块。主机端语法检查不能替代在目标固件上的测试。

## 翻译

翻译目录位于 `po/<locale>/no0bmaterial3.po`，模板目录为 `po/templates/no0bmaterial3.pot`。

语言包使用 `luci-i18n-no0bmaterial3-*` 命名方式。

使用 GNU gettext 检查翻译目录：

```sh
for file in po/*/no0bmaterial3.po; do
    msgfmt --check -o /dev/null "$file"
done
```

保持 POT 文件与源码中的消息同步。发行前检查未翻译和 fuzzy 条目。

## 自动化检查

在主题源码根目录运行 JavaScript 和 Python 测试：

```sh
node --test tests/*.test.js
python3 -m unittest discover -s tests -p 'test_*.py'
```

CI 检查脚本还会验证 shell 与 Ucode 语法格通知够加载运行时需要的模块。请在已凃服免置：检查不能替代在目标固件上的测试结果。

```sh
UCODE_BIN=/path/to/compatible/ucode sh .github/scripts/check_theme.sh
```

确保所选 Ucode 程序能够加载运行时需要的模块。请在干净的候选副本中执行检查，并核对所有测试结果。

## 发布流程

稳定版通过仓库的 GitHub Actions 工作流发布。工作流使用其配置的 SDK 和软件包格式构建主题及对应语言包，验证构建产物后发布 GitHub Release。

发行脚本会更新软件包版本元数据、README 中的发行状态标记，以及项目自身的版本历史。预览版不会更新稳定版发行文档。

用户从 GitHub Releases 下载与固件匹配的软件包，并使用固件原生包管理器安装。本项目不需要运行在路由器上的主题更新器。

更改 SDK 版本、软件包格式、发行分支或自动发布行为前，请先检查对应的工作流配置。

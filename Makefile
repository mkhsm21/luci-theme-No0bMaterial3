#
# Copyright (C) 2008-2019 Jerrykuku
#
# This is free software, licensed under the Apache License, Version 2.0.
#

include $(TOPDIR)/rules.mk

# Explicit package identity: do not derive package name from CURDIR.
LUCI_NAME:=luci-theme-no0bmaterial3
LUCI_TYPE:=theme
LUCI_TITLE:=No0bMaterial3 Theme
LUCI_URL:=https://github.com/mkhsm21/luci-theme-No0bMaterial3
LUCI_BASENAME:=no0bmaterial3
PKG_NAME:=luci-theme-no0bmaterial3

# Runtime dependencies:
# - jshn: JSON support for RPC services
# - downloader and CA bundle: optional online wallpaper service
# - jsonfilter: API response parsing
# - math: dynamic Oklab palette
# - BusyBox flock applet: wallpaper worker synchronization (enabled by default on supported targets)
# - timeout: wallpaper worker request limits
# - coreutils parent: compatibility with older SDK package menus
LUCI_DEPENDS:=\
	+luci-base \
	+jshn \
	+USE_APK:uclient-fetch \
	+wget-ssl \
	+ca-bundle \
	+jsonfilter \
	+ucode-mod-math \
	+coreutils \
	+coreutils-timeout

PKG_VERSION:=0.1.1
PKG_RELEASE:=19
PKG_LICENSE:=Apache-2.0 MIT

# Keep translation package versions deterministic.
ifneq ($(CONFIG_USE_APK),)
PKG_PO_VERSION:=$(PKG_VERSION)-r$(PKG_RELEASE)
else
# Retain the version prefix for opkg translation package upgrades.
PKG_PO_VERSION:=v$(PKG_VERSION)
endif

# Ship template source for stable and snapshot runtimes.
CONFIG_LUCI_CSSTIDY:=
CONFIG_LUCI_UTMIN:=
LUCI_MINIFY_UT:=0

define Package/luci-theme-no0bmaterial3/conffiles
/etc/config/no0bmaterial3
endef

# The package manager's default_postinst applies package /etc/uci-defaults
# scripts on runtime installs and removes them after successful execution.
# Image/root staging leaves the script for the normal first-boot boot flow.
# Do not invoke the one-shot UCI defaults script a second time here.
define Package/luci-theme-no0bmaterial3/postinst
#!/bin/sh
[ -n "$${IPKG_INSTROOT}" ] || {
	rm -f /tmp/luci-indexcache.*
	rm -rf /tmp/luci-modulecache/
	/etc/init.d/rpcd reload 2>/dev/null
	exit 0
}
endef

include $(TOPDIR)/feeds/luci/luci.mk

# call BuildPackage - OpenWrt buildroot signature

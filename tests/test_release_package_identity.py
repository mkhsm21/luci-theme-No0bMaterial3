"""Release artifacts must use No0bMaterial3 package identities only."""

from pathlib import Path
import unittest

ROOT = Path(__file__).resolve().parents[1]


class ReleasePackageIdentityTests(unittest.TestCase):
    def test_main_package_identity_is_native(self):
        makefile = (ROOT / "Makefile").read_text(encoding="utf-8")
        self.assertIn("LUCI_NAME:=luci-theme-no0bmaterial3", makefile)
        self.assertIn("LUCI_BASENAME:=no0bmaterial3", makefile)
        self.assertIn("PKG_NAME:=luci-theme-no0bmaterial3", makefile)
        self.assertIn("PKG_RELEASE:=19", makefile)

    def test_flock_uses_busybox_applet_without_extra_package_dependency(self):
        makefile = (ROOT / "Makefile").read_text(encoding="utf-8")
        self.assertIn("BusyBox flock applet", makefile)
        self.assertNotIn("\t+flock \\", makefile)

    def test_runtime_postinst_does_not_reexecute_one_shot_uci_defaults(self):
        makefile = (ROOT / "Makefile").read_text(encoding="utf-8")
        start = makefile.index("define Package/luci-theme-no0bmaterial3/postinst")
        end = makefile.index("endef", start)
        postinst = makefile[start:end]
        self.assertNotIn(
            "/etc/uci-defaults/luci-theme-no0bmaterial3 || exit 1", postinst
        )
        self.assertIn("rm -f /tmp/luci-indexcache.*", postinst)
        self.assertIn("rm -rf /tmp/luci-modulecache/", postinst)
        self.assertIn("/etc/init.d/rpcd reload", postinst)

    def test_runtime_theme_registration_is_still_shipped_as_uci_defaults(self):
        defaults = ROOT / "root/etc/uci-defaults/luci-theme-no0bmaterial3"
        self.assertTrue(defaults.is_file())
        content = defaults.read_text(encoding="utf-8")
        self.assertIn("uci set luci.themes.No0bMaterial3=", content)
        self.assertNotIn("uci set luci.main.mediaurlbase", content)

    def test_release_workflow_builds_native_theme_and_translations(self):
        workflow = (ROOT / ".github/workflows/release.yml").read_text(encoding="utf-8")
        self.assertIn("sdk/package/luci-theme-no0bmaterial3/", workflow)
        self.assertIn("CONFIG_PACKAGE_luci-theme-no0bmaterial3=m", workflow)
        self.assertIn("luci-i18n-no0bmaterial3-", workflow)
        self.assertIn("no0bmaterial3-i18n-packages.txt", workflow)
        self.assertNotIn("luci-theme-argon", workflow)
        self.assertNotIn("luci-app-argon-config", workflow)
        self.assertNotIn("luci-i18n-argon-config-", workflow)

    def test_compatibility_package_and_old_update_feed_are_absent(self):
        self.assertFalse((ROOT / "compat/luci-app-argon-config").exists())
        self.assertFalse((ROOT / ".github/workflows/publish_updates.yml").exists())
        self.assertFalse((ROOT / ".github/scripts/generate_update_site.py").exists())
        self.assertFalse((ROOT / ".github/scripts/publish_update_branch.py").exists())

    def test_release_metadata_scripts_only_update_main_package(self):
        for rel in (
            ".github/scripts/update_release_docs.sh",
            ".github/scripts/prepare_release_commit.sh",
        ):
            text = (ROOT / rel).read_text(encoding="utf-8")
            self.assertNotIn("compat/luci-app-argon-config", text)

    def test_release_package_fixture_uses_native_translation_identity(self):
        fixture = (ROOT / "tests/test_release_packages.py").read_text(encoding="utf-8")
        self.assertIn("PACKAGE = 'luci-i18n-no0bmaterial3-zh-cn'", fixture)
        # The legacy name remains only as a deliberately rejected negative fixture.
        self.assertIn("name='luci-i18n-argon-config-ru'", fixture)
        self.assertIn("got luci-i18n-argon-config-ru", fixture)


if __name__ == "__main__":
    unittest.main()

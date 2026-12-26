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

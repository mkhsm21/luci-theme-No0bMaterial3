"""The first No0bMaterial3 release must not migrate or overwrite Argon state."""

from pathlib import Path
import unittest

ROOT = Path(__file__).resolve().parents[1]
PACKAGE_ROOT = ROOT / "root"


class NoLegacyMigrationPolicyTests(unittest.TestCase):
    def test_native_no0bmaterial3_config_is_shipped(self):
        self.assertTrue((PACKAGE_ROOT / "etc/config/no0bmaterial3").is_file())

    def test_automatic_argon_uci_migration_is_not_shipped(self):
        self.assertFalse((PACKAGE_ROOT / "etc/uci-defaults/30_luci-theme-argon").exists())

    def test_legacy_compatibility_package_is_not_shipped(self):
        self.assertFalse((ROOT / "compat/luci-app-argon-config").exists())

    def test_argon_configuration_is_not_bundled_as_theme_config(self):
        self.assertFalse((PACKAGE_ROOT / "etc/config/argon").exists())


if __name__ == "__main__":
    unittest.main()

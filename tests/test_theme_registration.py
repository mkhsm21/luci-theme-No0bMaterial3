"""The theme is registered on install without changing LuCI's active theme."""

from pathlib import Path
import os
import subprocess
import tempfile
import unittest

ROOT = Path(__file__).resolve().parents[1]
DEFAULTS = ROOT / "root/etc/uci-defaults/luci-theme-no0bmaterial3"


class ThemeRegistrationTests(unittest.TestCase):
    def run_registration(self, existing=""):
        with tempfile.TemporaryDirectory() as temporary:
            directory = Path(temporary)
            bindir = directory / "bin"
            bindir.mkdir()
            log = directory / "uci.log"
            uci = bindir / "uci"
            uci.write_text("""#!/bin/sh
printf '%s\\n' "$*" >> "$UCI_LOG"
if [ "$1" = "-q" ] && [ "$2" = "get" ]; then
    case "$3" in
        luci.themes.No0bMaterial3)
            [ -n "$THEME_VALUE" ] || exit 1
            printf '%s\\n' "$THEME_VALUE"
            exit 0
            ;;
        luci.main.mediaurlbase)
            printf '%s\\n' "/luci-static/bootstrap"
            exit 0
            ;;
    esac
fi
exit 0
""", encoding="utf-8")
            uci.chmod(0o755)
            env = os.environ.copy()
            env.update({
                "PATH": str(bindir) + os.pathsep + env.get("PATH", ""),
                "UCI_LOG": str(log),
                "THEME_VALUE": existing,
            })
            result = subprocess.run(
                ["sh", str(DEFAULTS)], env=env, capture_output=True, text=True, check=False
            )
            self.assertEqual(result.returncode, 0, result.stderr)
            return log.read_text(encoding="utf-8").splitlines() if log.exists() else []

    def test_registers_theme_and_never_changes_active_mediaurlbase(self):
        calls = self.run_registration()
        self.assertIn("-q get luci.themes.No0bMaterial3", calls)
        self.assertIn("set luci.themes.No0bMaterial3=/luci-static/no0bmaterial3", calls)
        self.assertIn("commit luci", calls)
        self.assertFalse(any("luci.main.mediaurlbase" in call for call in calls))

    def test_registration_is_idempotent_when_theme_is_already_registered(self):
        calls = self.run_registration("/luci-static/no0bmaterial3")
        self.assertEqual(calls, ["-q get luci.themes.No0bMaterial3"])

    def test_uses_openwrt_default_postinst_instead_of_a_custom_hook(self):
        makefile = (ROOT / "Makefile").read_text(encoding="utf-8")
        self.assertIn("include $(TOPDIR)/feeds/luci/luci.mk", makefile)
        self.assertFalse((ROOT / "ipkg/postinst").exists())

    def test_package_and_registration_files_are_installed_executable(self):
        makefile = (ROOT / "Makefile").read_text(encoding="utf-8")
        self.assertRegex(makefile, r"(?m)^PKG_RELEASE:=\d+$")
        self.assertTrue(DEFAULTS.is_file())
        self.assertTrue(os.access(DEFAULTS, os.X_OK))


if __name__ == "__main__":
    unittest.main()

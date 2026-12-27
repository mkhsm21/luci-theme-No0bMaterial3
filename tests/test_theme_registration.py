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

    def test_runtime_postinst_registers_theme_immediately_but_skips_root_staging(self):
        makefile = (ROOT / "Makefile").read_text(encoding="utf-8")
        self.assertIn("define Package/luci-theme-no0bmaterial3/postinst", makefile)
        self.assertIn('[ -n "${IPKG_INSTROOT}" ] || {', makefile)
        self.assertIn("/etc/uci-defaults/luci-theme-no0bmaterial3 || exit 1", makefile)
        self.assertIn("rm -f /tmp/luci-indexcache.*", makefile)
        self.assertIn("/etc/init.d/rpcd reload", makefile)
        self.assertIn("include $(TOPDIR)/feeds/luci/luci.mk", makefile)
        self.assertLess(makefile.index("define Package/luci-theme-no0bmaterial3/postinst"), makefile.index("include $(TOPDIR)/feeds/luci/luci.mk"))
        self.assertFalse((ROOT / "ipkg/postinst").exists())

    def test_postinst_runs_registration_immediately_only_outside_root_staging(self):
        makefile = (ROOT / "Makefile").read_text(encoding="utf-8")
        start = makefile.index("define Package/luci-theme-no0bmaterial3/postinst")
        end = makefile.index("\\nendef", start)
        macro = makefile[start:].split("\\n", 1)[1]
        macro = macro[:macro.index("\\nendef")]
        script = macro.replace("$", "$")

        with tempfile.TemporaryDirectory() as temporary:
            directory = Path(temporary)
            log = directory / "postinst.log"
            register = directory / "register-theme"
            register.write_text(
                '#!/bin/sh\\nprintf "theme-registered\\\\n" >> "$POSTINST_LOG"\\n',
                encoding="utf-8",
            )
            register.chmod(0o755)
            script = script.replace(
                "/etc/uci-defaults/luci-theme-no0bmaterial3", str(register)
            )
            script = script.replace(
                "rm -f /tmp/luci-indexcache.*",
                'printf "index-cache-cleared\\\\n" >> "$POSTINST_LOG"',
            )
            script = script.replace(
                "rm -rf /tmp/luci-modulecache/",
                'printf "module-cache-cleared\\\\n" >> "$POSTINST_LOG"',
            )
            script = script.replace(
                "/etc/init.d/rpcd reload 2>/dev/null",
                'printf "rpcd-reloaded\\\\n" >> "$POSTINST_LOG"',
            )

            staging_env = os.environ.copy()
            staging_env.update({
                "IPKG_INSTROOT": str(directory / "image-root"),
                "POSTINST_LOG": str(log),
            })
            staged = subprocess.run(
                ["sh", "-c", script],
                env=staging_env,
                capture_output=True,
                text=True,
                check=False,
            )
            self.assertEqual(staged.returncode, 0, staged.stderr)
            self.assertFalse(log.exists(), "image staging must not change the build host")

            runtime_env = os.environ.copy()
            runtime_env.update({"IPKG_INSTROOT": "", "POSTINST_LOG": str(log)})
            runtime = subprocess.run(
                ["sh", "-c", script],
                env=runtime_env,
                capture_output=True,
                text=True,
                check=False,
            )
            self.assertEqual(runtime.returncode, 0, runtime.stderr)
            self.assertEqual(
                log.read_text(encoding="utf-8").splitlines(),
                ["theme-registered", "index-cache-cleared", "module-cache-cleared", "rpcd-reloaded"],
            )

    def test_registration_defaults_remain_available_for_first_boot_images(self):
        self.assertTrue(DEFAULTS.is_file())
        self.assertTrue(os.access(DEFAULTS, os.X_OK))

    def test_package_and_registration_files_are_installed_executable(self):
        makefile = (ROOT / "Makefile").read_text(encoding="utf-8")
        self.assertRegex(makefile, r"(?m)^PKG_RELEASE:=\d+$")
        self.assertTrue(DEFAULTS.is_file())
        self.assertTrue(os.access(DEFAULTS, os.X_OK))


if __name__ == "__main__":
    unittest.main()

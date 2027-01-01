#!/bin/sh
set -eu

cd "$(dirname "$0")/../.."

tmpdir="$(mktemp -d)"
trap 'rm -rf "$tmpdir"' EXIT HUP INT TERM

# Check every LuCI JavaScript resource.
find htdocs/luci-static/resources -type f -name '*.js' \
        -exec node --check '{}' \;

# Some package trees do not contain uci-defaults. Check only directories
# and files that actually exist.
for directory in root/etc/uci-defaults root/usr/libexec/rpcd; do
        [ -d "$directory" ] || continue
        find "$directory" -type f -exec sh -n '{}' \;
done

ucode_bin="${UCODE_BIN:-ucode}"
template_dir="ucode/template/themes/no0bmaterial3"
template_count=0

for template in "$template_dir"/*.ut; do
        [ -f "$template" ] || continue
        "$ucode_bin" -T, -s \
                -cno-interp,dynlink=fs,dynlink=uci,dynlink=luci.core,dynlink=luci.no0bmaterial3-branding,dynlink=luci.no0bmaterial3-palette \
                -o "$tmpdir/$(basename "$template").uc" "$template"
        template_count=$((template_count + 1))
done

[ "$template_count" -gt 0 ] || {
        echo "No No0bMaterial3 Ucode templates were found." >&2
        exit 1
}

# Compile importing entry points to verify the packaged Ucode module names.
# Include both the Ucode root and its LuCI module subdirectory.
ucode_module_paths="$PWD/root/usr/share/ucode/*.uc"
ucode_luci_module_paths="$PWD/root/usr/share/ucode/luci/*.uc"

"$ucode_bin" \
        -L "$(dirname "$ucode_bin")/*.so" \
        -L "$ucode_module_paths" \
        -L "$ucode_luci_module_paths" \
        -cno-interp,dynlink=fs \
        -o "$tmpdir/no0bmaterial3-branding.uc" \
        -e 'import { get_branding } from "luci.no0bmaterial3-branding";'

"$ucode_bin" \
        -L "$(dirname "$ucode_bin")/*.so" \
        -L "$ucode_module_paths" \
        -L "$ucode_luci_module_paths" \
        -cno-interp,dynlink=math \
        -o "$tmpdir/no0bmaterial3-palette.uc" \
        -e 'import { dark_palette } from "luci.no0bmaterial3-palette";'

# Rebuild assets into an isolated directory and compare every shipped file.
sh tools/build-theme-assets.sh "$tmpdir/no0bmaterial3"

# Preserve the generated static assets when the caller requests diagnostic output.
# This is source QA evidence only; it does not build IPK/APK packages.
if [ -n "${NO0BMATERIAL3_ASSET_OUTPUT:-}" ]; then
        mkdir -p "$NO0BMATERIAL3_ASSET_OUTPUT"
        cp -R "$tmpdir/no0bmaterial3/." "$NO0BMATERIAL3_ASSET_OUTPUT/"
fi

for asset in css/base.css css/admin.css css/cascade.css css/material3-tokens.css js-version; do
        cmp \
                "htdocs/luci-static/no0bmaterial3/$asset" \
                "$tmpdir/no0bmaterial3/$asset"
done

UCODE_BIN="$ucode_bin" node --test tests/*.test.js
python3 -m unittest discover -s tests -p 'test_*.py'

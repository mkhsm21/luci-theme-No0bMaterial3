#!/usr/bin/env python3
"""Translate release tags into GitHub and OpenWrt package versions."""

import argparse
import re

# No0bMaterial3 uses an independent package identity and revision sequence.


def resolve(tag):
    match = re.fullmatch(
        r"v?([0-9]+(?:\.[0-9]+){1,3})(?:-(alpha|beta|rc)\.([1-9][0-9]*))?", tag
    )
    if not match:
        raise ValueError("Use a version such as v0.1.1 or v0.1.2-beta.1.")

    base, stage, number = match.groups()
    version = tag.removeprefix("v")
    revision = 1
    apk_version = f"{base}_{stage}{number}" if stage else base
    # A tilde sorts preview builds before the final version in opkg.
    # Include a non-default rebuild revision in the IPK package version.
    ipk_version = (f"{base}~{stage}{number}-{revision}" if stage else
                   f"{base}-{revision}" if revision > 1 else base)
    return {
        "tag": tag,
        "version": version,
        "prerelease": "true" if stage else "false",
        "package_release": str(revision),
        # APK only accepts named suffixes separated by an underscore.
        "apk_version": apk_version,
        "ipk_version": ipk_version,
        "apk_i18n_version": f"{apk_version}-r{revision}",
        # Keep the v prefix used by LuCI's IPK translation package convention.
        "ipk_i18n_version": f"v{ipk_version}",
    }


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("tag")
    parser.add_argument("--field", choices=resolve("v0.1.1").keys())
    args = parser.parse_args()
    try:
        metadata = resolve(args.tag)
    except ValueError as error:
        parser.error(str(error))
    if args.field:
        print(metadata[args.field])
    else:
        for key, value in metadata.items():
            print(f"{key}={value}")

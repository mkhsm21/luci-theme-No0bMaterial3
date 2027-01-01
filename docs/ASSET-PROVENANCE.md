# No0bMaterial3 — Static Asset Provenance Audit

**Audit date:** 2026-12-28  
**Candidate branch:** `phase-2.4-prebuild-acceptance-audit`  
**Comparison source:** `jerrykuku/luci-theme-argon` default branch tree and the matching paths under the No0bMaterial3 namespace.

This inventory compares Git blob SHA values and byte sizes for the bundled static image assets. A matching blob is strong evidence that the file is identical to the referenced upstream file; it does not by itself establish the upstream file's third-party licence.

## 1. Project licence and upstream source

- The repository contains the Apache License 2.0 text.
- The upstream Argon repository also publishes an Apache License 2.0 file.
- No0bMaterial3 retains file-level notices and the upstream-origin record for inherited/adapted code.
- Asset path comparison used:
  - Upstream: `htdocs/luci-static/argon/`
  - Current: `htdocs/luci-static/no0bmaterial3/`

## 2. Binary/asset comparison result

A tree comparison of the current candidate branch against the upstream Argon tree found **48 image/icon assets** in the current `htdocs/luci-static/no0bmaterial3/` namespace:

- **40 assets remain byte-identical** to their corresponding Argon upstream paths after removal of the unverified wallpaper.
- **5 assets are modified** in the current tree and carry No0bMaterial3 branding: `favicon.ico`, `icon/android-icon-192x192.png`, `icon/apple-icon-144x144.png`, `icon/favicon-16x16.png` and `icon/favicon-32x32.png`.
- **3 assets have no upstream counterpart**: `icon/no0bmaterial3.svg`, `img/no0bmaterial3.svg` and the project-created `img/background-default.svg`. They are project-branded/original assets.

The 40 identical assets include the 28-icon SVG catalogue, the volume control icons and the blank fallback image. The inherited wallpaper is no longer present. Their matching current/upstream SHA-1 blob IDs were compared through the Git trees; the comparison is recorded here as source provenance, not as a new cryptographic licence attestation.

## 3. Icon catalogue

`htdocs/luci-static/no0bmaterial3/icon/font-icons.json` records that the 28 visible outline icons were exported from the former `argon.woff2` icon font. The catalogue records:
- source name: `argon.woff2`
- source included: `false`
- source SHA-256: `a2b317e0113b0e5eb3ffe4ec7559d784564f02e8624ba29bbc44d7afd74585a4`
- 33 glyphs in the font, 28 visible icon outlines exported to SVG.

The source font is not bundled at runtime. The SVG outlines are identical to the upstream Argon icon SVG paths in the compared tree. Keep the catalogue's source attribution and the repository's applicable Apache licence/provenance notices.

## 4. Login wallpaper — unresolved upstream asset removed

Former asset (removed from the candidate):
- `htdocs/luci-static/no0bmaterial3/img/bg1.webp`
- size: 112,246 bytes
- upstream blob SHA-1: `ca515721023e7d9886bc1d9b6b1cead5eeab7455`

The blob matched upstream `htdocs/luci-static/argon/img/bg1.webp`. Upstream commit `e2476f6f5e93bcb087fda525e427202112e6c2c4` (2026-10-16) replaced the earlier `bg1.jpg` file with the WebP version. The candidate no longer contains this photo; its local fallback/poster is the original `img/background-default.svg`.

**Evidence limitation and resolution:** the upstream files and history examined do not identify the exact photographer, Unsplash photo URL, image ID or file-level licence record. The generic Unsplash comment was insufficient to assert the individual image's licence chain. The inherited WebP has therefore been removed from the candidate. A project-created abstract celadon SVG now provides the local default fallback and video poster. User-uploaded local images/videos and the explicitly configured online wallpaper providers remain supported; no user configuration or router asset was changed.

## 5. Font assets

The previous Google Sans and TypoGraphica WOFF2 binaries have been removed because exact binary provenance/redistribution terms were not established for the files in this repository. The theme uses local system sans-serif and monospace fallbacks and does not request remote fonts. A regression test prevents these binaries and old family names from being reintroduced without a reviewed licence record.

## 6. Release acceptance status

| Asset group | Evidence | Status |
|---|---|---|
| Upstream-matched icons and non-wallpaper images | 40/48 blob matches against Argon paths; the unverified photo has been removed; repository Apache-2.0 and upstream-origin record retained | Source origin recorded; third-party sub-licences remain subject to upstream notices |
| Custom No0bMaterial3 logos and favicons | 5 modified brand/app icons plus 2 project-only SVG logos | Project assets |
| Old webfonts | WOFF2 binaries removed; system font fallback tested | Resolved |
| Former `bg1.webp` login fallback | Removed; replaced with project-created `background-default.svg` | Resolved for candidate distribution |

This audit is read-only. No router packages, background files or user-uploaded branding were changed.

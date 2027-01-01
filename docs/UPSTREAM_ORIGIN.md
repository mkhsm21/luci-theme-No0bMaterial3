# Upstream origins and attribution

No0bMaterial3 has its own OpenWrt package identity, UCI configuration
namespace, RPC service names, static asset namespace and LuCI template
namespace.

The repository also retains applicable upstream copyright notices,
license information and provenance records for components or assets
that were inherited or adapted. These notices must not be removed merely
to make project branding uniform.

The SVG icon catalog documents 28 visible icon outlines exported from the
former `argon.woff2` icon font. This is historical asset provenance; it
does not describe a runtime dependency on the Argon package or font.

Historical upstream Argon release notes are preserved separately:

- [Archived English release history](upstream-history/ARGON_RELEASE.md)
- [Archived Chinese release history](upstream-history/ARGON_RELEASE_ZH.md)

These archived documents describe upstream history only. They are not
No0bMaterial3 release records.

Retain the repository's LICENSE file and all applicable file-level
copyright and license notices when modifying or distributing the source.

## Font asset policy

The theme uses a local system font stack (`Roboto`, `Noto Sans`, and platform
sans-serif fallbacks) and does not bundle webfont binaries. The former
TypoGraphica asset was removed because the font foundry states that commercial
use requires a separate license; the former Google Sans binary was also
removed because its exact upstream build and matching license notice could not
be established from repository provenance. The upstream Google Sans project
publishes its source under the SIL Open Font License, but a project-level
license statement alone does not identify the provenance of an arbitrary
binary already in this repository. No CDN or remote font request is required.
If a bundled font is proposed in future, include its exact upstream version,
license text, copyright notice, and redistribution verification before adding
the binary.

License references reviewed on 2026-12-27:
- TypoGraphica: https://www.sharkshock.net/license.html
- Google Sans source project: https://github.com/googlefonts/googlesans
- Google Fonts Google Sans OFL text: https://github.com/google/fonts/tree/main/ofl/googlesans

## Default login background

The inherited Argon `img/bg1.webp` file was identical to the upstream Argon asset, but the examined upstream history did not record an individual photographer/photo URL. The upstream stylesheet only contained a generic Unsplash reference. To avoid redistributing a photograph whose individual licence chain could not be verified, No0bMaterial3 removes that image and now uses the project-created `img/background-default.svg` as its neutral login fallback/poster. Users can still select local image/video backgrounds or configured online providers; those existing override flows remain unchanged.

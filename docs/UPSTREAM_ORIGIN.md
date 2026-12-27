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
sans-serif fallbacks) and does not bundle webfont binaries. This avoids an
unverified redistribution grant for the former TypoGraphica asset and avoids
relying on a Google Sans binary whose exact upstream build could not be
established from the repository provenance. No CDN or remote font request is
required. If a bundled font is proposed in future, include its exact upstream
version, license text, copyright notice, and redistribution verification
before adding the binary.

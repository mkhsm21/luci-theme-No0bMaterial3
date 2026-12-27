#!/usr/bin/env bash

set -euo pipefail

input_version="${1:-}"
if [ -z "${input_version}" ]; then
	echo "Version is required." >&2
	exit 1
fi

tag="${input_version}"
case "${tag}" in
	v*) ;;
	*) tag="v${tag}" ;;
esac

metadata_script="$(dirname "$0")/release_metadata.py"
prerelease="$(python3 "${metadata_script}" "${tag}" --field prerelease)"
if [ "${prerelease}" = true ]; then
	echo "For previews, tag the theme repository directly; do not update stable release metadata." >&2
	exit 1
fi
version="${tag#v}"

repo="${GITHUB_REPOSITORY:?GITHUB_REPOSITORY is required}"
release_url="https://github.com/${repo}/releases/tag/${tag}"
release_date="${RELEASE_DATE:-$(date +%Y.%m.%d)}"
pkg_release="${PKG_RELEASE_DATE:-$(date +%Y%m%d)}"

update_readme() {
    local file="$1"
    local language="$2"
    local status

    case "${language}" in
        en)
            status="Latest stable release: [${tag}](${release_url})."
            ;;
        zh)
            status="最新稳定版本：[${tag}](${release_url})。"
            ;;
        *)
            echo "Unsupported README language: ${language}" >&2
            return 1
            ;;
    esac

    STATUS_CONTENT="${status}" python3 -c '
import os
import sys
from pathlib import Path

path = Path(sys.argv[1])
content = path.read_text(encoding="utf-8")
start = "<!-- NO0BMATERIAL3_RELEASE_STATUS_START -->"
end = "<!-- NO0BMATERIAL3_RELEASE_STATUS_END -->"

if content.count(start) != 1 or content.count(end) != 1:
    raise SystemExit("Expected exactly one pair of release status markers")

begin = content.index(start)
finish = content.index(end)

if finish < begin + len(start):
    raise SystemExit("Release status marker order is invalid")

replacement = start + "\n" + os.environ["STATUS_CONTENT"] + "\n" + end
updated = content[:begin] + replacement + content[finish + len(end):]
path.write_text(updated, encoding="utf-8")
' "${file}"
}

upsert_section() {
	local file="$1"
	local body_file="$2"
	local heading
	heading="$(head -n 1 "${body_file}")"

	BODY_CONTENT="$(cat "${body_file}")" HEADING="${heading}" perl -0pi -e '
		my $heading = $ENV{HEADING};
		my $body = $ENV{BODY_CONTENT} . "\n\n";
		my $pattern = qr/^\Q$heading\E\n.*?(?=^## |\z)/ms;

		if ($_ =~ $pattern) {
			s/$pattern/$body/ms;
		}
		else {
			s/\A([^\n]*\n)\n*/$1\n$body/s;
		}
	' "${file}"
}

format_notes() {
	local notes="$1"
	if [ -n "${notes}" ]; then
		printf '%s\n' "${notes}" | sed 's/\r$//'
	else
		echo "- Release prepared for ${tag}."
		echo "- Final release assets will be published at: ${release_url}"
	fi
}

sed -i -E "s/^(PKG_VERSION):=.*/\\1:=${version}/" Makefile
sed -i -E "s/^(PKG_RELEASE):=.*/\\1:=${pkg_release}/" Makefile

update_readme "README.md" "en"
update_readme "README_ZH.md" "zh"

tmp_en="$(mktemp)"
tmp_zh="$(mktemp)"

{
	echo "## ${tag} [ ${release_date} ]"
	echo
	format_notes "${NOTES_EN:-}"
	echo
} > "${tmp_en}"

{
	echo "## ${tag} [ ${release_date} ]"
	echo
	format_notes "${NOTES_ZH:-}"
	echo
} > "${tmp_zh}"

upsert_section "RELEASE.md" "${tmp_en}"
upsert_section "RELEASE_ZH.md" "${tmp_zh}"

rm -f "${tmp_en}" "${tmp_zh}"

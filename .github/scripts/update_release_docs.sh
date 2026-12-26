#!/usr/bin/env bash

set -euo pipefail

tag="${1:-${GITHUB_REF_NAME:-}}"
if [ -z "${tag}" ]; then
	echo "Tag name is required." >&2
	exit 1
fi

prerelease="$(python3 "$(dirname "$0")/release_metadata.py" "${tag}" --field prerelease)"
if [ "${prerelease}" = true ]; then
	echo "Preview release: keeping stable release documentation unchanged."
	exit 0
fi

version="${tag#v}"
release_date="${RELEASE_DATE:-$(date +%Y.%m.%d)}"
pkg_release="${PKG_RELEASE_DATE:-$(date +%Y%m%d)}"
repo="${GITHUB_REPOSITORY:?GITHUB_REPOSITORY is required}"
api_url="https://api.github.com/repos/${repo}/releases/tags/${tag}"

release_json="$(
	curl -fsSL \
		-H "Authorization: Bearer ${GITHUB_TOKEN}" \
		-H "Accept: application/vnd.github+json" \
		"${api_url}"
)"

release_url="$(printf '%s' "${release_json}" | jq -r '.html_url')"
release_body="$(printf '%s' "${release_json}" | jq -r '.body // ""')"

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
	local body_file="$3"
	local heading="$2"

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

sed -i -E "s/^(PKG_VERSION):=.*/\\1:=${version}/" Makefile
sed -i -E "s/^(PKG_RELEASE):=.*/\\1:=${pkg_release}/" Makefile

update_readme "README.md" "en"
update_readme "README_ZH.md" "zh"

tmp_en="$(mktemp)"
tmp_zh="$(mktemp)"

{
	echo "## ${tag} [ ${release_date} ]"
	echo
	if [ -n "${release_body}" ]; then
		printf '%s\n' "${release_body}" | sed 's/^## /### /'
	else
		echo "- See the GitHub Release page for details: ${release_url}"
	fi
	echo
} > "${tmp_en}"

{
	echo "## ${tag} [ ${release_date} ]"
	echo
	echo "- GitHub Release: ${release_url}"
	echo "- 详细更新内容请以 Release 页面为准。"
	echo
} > "${tmp_zh}"

upsert_section "RELEASE.md" "## ${tag} [ ${release_date} ]" "${tmp_en}"
upsert_section "RELEASE_ZH.md" "## ${tag} [ ${release_date} ]" "${tmp_zh}"

rm -f "${tmp_en}" "${tmp_zh}"

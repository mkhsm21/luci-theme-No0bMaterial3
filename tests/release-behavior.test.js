'use strict';

const assert = require('node:assert/strict');
const { spawnSync, execFileSync } = require('node:child_process');
const { mkdtempSync, readFileSync, writeFileSync, rmSync } = require('node:fs');
const { tmpdir } = require('node:os');
const path = require('node:path');
const { test } = require('node:test');

const scripts = path.resolve(__dirname, '../.github/scripts');

function metadata(tag) {
	const output = execFileSync('python3', [path.join(scripts, 'release_metadata.py'), tag], { encoding: 'utf8' });
	return Object.fromEntries(output.trim().split('\n').map(line => line.split('=')));
}

test('stable versions retain package versions and preview suffixes use native package formats', () => {
	for (const tag of ['v0.1.0', '0.1.1']) {
		const result = metadata(tag);
		assert.equal(result.tag, tag);
		assert.equal(result.prerelease, 'false');
		assert.equal(result.package_release, '1');
		assert.equal(result.apk_version, tag.replace(/^v/, ''));
		assert.equal(result.ipk_version, result.apk_version);
	}
	for (const stage of ['alpha', 'beta', 'rc']) {
		const result = metadata('v0.1.2-' + stage + '.12');
		assert.equal(result.prerelease, 'true');
		assert.equal(result.package_release, '1');
		assert.equal(result.version, '0.1.2-' + stage + '.12');
		assert.equal(result.apk_version, '0.1.2_' + stage + '12');
		assert.equal(result.ipk_version, '0.1.2~' + stage + '12-1');
	}
});

test('No0bMaterial3 stable and preview tags use an independent package revision sequence', () => {
	for (const tag of ['v0.1.1-beta.1', '0.1.1-beta.1']) {
		const result = metadata(tag);
		assert.equal(result.prerelease, 'true');
		assert.equal(result.package_release, '1');
		assert.equal(result.apk_version, '0.1.1_beta1');
		assert.equal(result.ipk_version, '0.1.1~beta1-1');
	}
	assert.equal(metadata('v0.1.2-beta.2').package_release, '1');
	assert.equal(metadata('v0.1.2-beta.2').ipk_version, '0.1.2~beta2-1');
	for (const tag of ['v0.1.1', '0.1.1']) {
		const result = metadata(tag);
		assert.equal(result.prerelease, 'false');
		assert.equal(result.package_release, '1');
		assert.equal(result.apk_version, '0.1.1');
		assert.equal(result.ipk_version, '0.1.1');
		assert.equal(result.apk_i18n_version, '0.1.1-r1');
		assert.equal(result.ipk_i18n_version, 'v0.1.1');
	}
});

test('translation versions follow the recipe without Git history and retain IPK migration ordering', t => {
	const dir = mkdtempSync(path.join(tmpdir(), 'no0bmaterial3-translation-versions-'));
	t.after(() => rmSync(dir, { recursive: true, force: true }));
	require('node:fs').mkdirSync(path.join(dir, 'feeds/luci'), { recursive: true });
	writeFileSync(path.join(dir, 'rules.mk'), '');
	writeFileSync(path.join(dir, 'feeds/luci/luci.mk'), 'print-version:\n\t@printf "%s\\n" "$(PKG_PO_VERSION)"\n');
	const recipe = path.resolve(__dirname, '../Makefile');
	for (const tag of ['v0.1.1', 'v0.1.2', 'v0.2.0-beta.1', 'v0.2.0-rc.1']) {
		const result = metadata(tag);
		for (const format of ['ipk', 'apk']) {
			const actual = execFileSync('make', ['--no-print-directory', '-s', '-f', recipe, 'print-version',
				'TOPDIR=' + dir, 'CONFIG_USE_APK=' + (format === 'apk' ? 'y' : ''),
				'PKG_VERSION=' + result[format + '_version'], 'PKG_RELEASE=' + result.package_release
			], { cwd: dir, encoding: 'utf8' }).trim();
			assert.equal(actual, result[format + '_i18n_version'], tag + '/' + format);
		}
		assert.equal(result.ipk_i18n_version, 'v' + result.ipk_version);
		assert.equal(result.apk_i18n_version, result.apk_version + '-r' + result.package_release);
	}
});

test('invalid and unsupported tags fail before producing release outputs', () => {
	for (const tag of ['latest', 'v0.1.1-beta', 'v0.1.1-beta.0', 'v0.1.1-preview.1', 'v0.1.1+build', 'v0.1.1\nprerelease=false']) {
		const result = spawnSync('python3', [path.join(scripts, 'release_metadata.py'), tag], { encoding: 'utf8' });
		assert.notEqual(result.status, 0, tag);
		assert.equal(result.stdout, '', tag);
	}
});

test('preview preparation and documentation sync cannot overwrite stable metadata', t => {
	const dir = mkdtempSync(path.join(tmpdir(), 'no0bmaterial3-preview-docs-'));
	t.after(() => rmSync(dir, { recursive: true, force: true }));
	const files = ['Makefile', 'README.md', 'README_ZH.md', 'RELEASE.md', 'RELEASE_ZH.md'];
	for (const file of files) writeFileSync(path.join(dir, file), 'stable v0.1.1\n');
	const env = { ...process.env, GITHUB_REPOSITORY: '', GITHUB_TOKEN: '' };
	const prepare = spawnSync('bash', [path.join(scripts, 'prepare_release_commit.sh'), 'v0.1.2-beta.1'], { cwd: dir, env });
	assert.equal(prepare.status, 1);
	assert.match(prepare.stderr.toString(), /tag the theme repository directly/);
	const sync = spawnSync('bash', [path.join(scripts, 'update_release_docs.sh'), 'v0.1.2-beta.1'], { cwd: dir, env });
	assert.equal(sync.status, 0, sync.stderr.toString());
	for (const file of files) assert.equal(readFileSync(path.join(dir, file), 'utf8'), 'stable v0.1.1\n');
});

test('stable release preparation updates No0bMaterial3 package metadata and release docs', t => {
	const dir = mkdtempSync(path.join(tmpdir(), 'no0bmaterial3-stable-release-'));
	t.after(() => rmSync(dir, { recursive: true, force: true }));
	writeFileSync(path.join(dir, 'Makefile'), 'PKG_VERSION:=0.1.1\nPKG_RELEASE:=8\n');
	writeFileSync(path.join(dir, 'README.md'), '# Release fixture\n' +
		'<!-- NO0BMATERIAL3_RELEASE_STATUS_START -->\n' +
		'Previous stable status\n' +
		'<!-- NO0BMATERIAL3_RELEASE_STATUS_END -->\n');
	writeFileSync(path.join(dir, 'README_ZH.md'), '# Release fixture\n' +
		'<!-- NO0BMATERIAL3_RELEASE_STATUS_START -->\n' +
		'旧的发行状态\n' +
		'<!-- NO0BMATERIAL3_RELEASE_STATUS_END -->\n');
	for (const file of ['RELEASE.md', 'RELEASE_ZH.md'])
		writeFileSync(path.join(dir, file), '# Release fixture\n');
	const result = spawnSync('bash', [path.join(scripts, 'prepare_release_commit.sh'), 'v0.1.2'], {
		cwd: dir, encoding: 'utf8', env: { ...process.env, GITHUB_REPOSITORY: 'example/no0bmaterial3', PKG_RELEASE_DATE: '20261227' }
	});
	assert.equal(result.status, 0, result.stderr);
	const makefile = readFileSync(path.join(dir, 'Makefile'), 'utf8');
	assert.match(makefile, /PKG_VERSION:=0\.1\.2/);
	assert.match(makefile, /PKG_RELEASE:=20261227/);
	const readmeEn = readFileSync(path.join(dir, 'README.md'), 'utf8');
	const readmeZh = readFileSync(path.join(dir, 'README_ZH.md'), 'utf8');
	assert.match(readmeEn, /Latest stable release: \[v0\.1\.2\]\(https:\/\/github\.com\/example\/no0bmaterial3\/releases\/tag\/v0\.1\.2\)\./);
	assert.match(readmeZh, /最新稳定版本：\[v0\.1\.2\]\(https:\/\/github\.com\/example\/no0bmaterial3\/releases\/tag\/v0\.1\.2\)/);
	for (const readme of [readmeEn, readmeZh]) {
		assert.equal((readme.match(/NO0BMATERIAL3_RELEASE_STATUS_START/g) || []).length, 1);
		assert.equal((readme.match(/NO0BMATERIAL3_RELEASE_STATUS_END/g) || []).length, 1);
	}
});

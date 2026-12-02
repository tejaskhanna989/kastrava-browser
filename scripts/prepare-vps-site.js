#!/usr/bin/env node
'use strict';

const fs = require('node:fs');
const path = require('node:path');

const [version, sourceDir, outputDir, apkFile] = process.argv.slice(2);
if (!version || !sourceDir || !outputDir || !apkFile || !/^\d+\.\d+\.\d+$/.test(version)) {
  console.error('Usage: node scripts/prepare-vps-site.js <version> <site-source> <output-dir> <apk-file>');
  process.exit(2);
}

const source = path.resolve(sourceDir);
const output = path.resolve(outputDir);
const apk = path.resolve(apkFile);
if (!fs.existsSync(path.join(source, 'index.html')) || !fs.existsSync(apk)) {
  throw new Error('Site source index.html and release APK must exist.');
}
fs.rmSync(output, { recursive: true, force: true });
fs.cpSync(source, output, { recursive: true });

const indexPath = path.join(output, 'index.html');
const sourceVersionPath = path.join(source, 'version.json');
const sourceVersion = fs.existsSync(sourceVersionPath)
  ? JSON.parse(fs.readFileSync(sourceVersionPath, 'utf8')).version
  : null;
let html = fs.readFileSync(indexPath, 'utf8');
if (sourceVersion) html = html.replaceAll(sourceVersion, version);
html = html.replace('Linux · Windows · Android', 'Linux · Windows · macOS · Android');
html = html.replace('Linux (Arch, Debian/Ubuntu, AppImage, Fedora), Windows (installer and portable) and Android (APK). No macOS build yet.', 'Linux (Arch, Debian/Ubuntu, AppImage, Fedora), Windows (installer and portable), macOS (DMG) and Android (APK).');
fs.writeFileSync(indexPath, html);

const versionPath = path.join(output, 'version.json');
if (fs.existsSync(versionPath)) {
  const metadata = JSON.parse(fs.readFileSync(versionPath, 'utf8'));
  const [major, minor, patch] = version.split('.').map(Number);
  metadata.version = version;
  metadata.channel = 'stable';
  metadata.version_code = major * 10000 + minor * 100 + patch;
  metadata.url = `https://kastrava.in/dl/kastrava_${version}_amd64.deb`;
  metadata.apk_url = `https://kastrava.in/dl/Kastrava-${version}.apk`;
  metadata.apk_size = fs.statSync(apk).size;
  metadata.notes = String(metadata.notes || '').replace(sourceVersion || /\d+\.\d+\.\d+/g, version);
  metadata.date = new Date().toISOString().slice(0, 10);
  fs.writeFileSync(versionPath, `${JSON.stringify(metadata, null, 2)}\n`);
}

console.log(`Prepared site for ${version} at ${output}`);

// Builds the ZIP for the Chrome Web Store from the committed state (HEAD).
// Usage: npm run package (writes dist/xrechnung-viewer-<version>.zip).
import { execFileSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));

// Allowlist: only files the extension loads. New development files stay out by default.
const PACKAGE_PATHS = [
  'manifest.json',
  '_locales',
  'background.js',
  'content.js',
  'images/icon-16.png',
  'images/icon-32.png',
  'images/icon-48.png',
  'images/icon-128.png',
  'images/icon.svg', // shown in the popup
  'js',
  'popup',
  'viewer',
];

function git(...args) {
  return execFileSync('git', args, { cwd: ROOT, encoding: 'utf8' });
}

function readCommittedVersion() {
  return JSON.parse(git('show', 'HEAD:manifest.json')).version;
}

function buildPackage() {
  const file = `dist/xrechnung-viewer-${readCommittedVersion()}.zip`;
  mkdirSync(new URL('../dist', import.meta.url), { recursive: true });
  git('archive', '--format=zip', `--output=${file}`, 'HEAD', ...PACKAGE_PATHS);

  return file;
}

console.log(buildPackage());

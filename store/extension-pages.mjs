// Opens the real extension pages without installing the extension. Shared by the image and the video generator.
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const CHROME =
  process.env.CHROME ??
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
export const ROOT = fileURLToPath(new URL('..', import.meta.url));
export const LOCAL_SOURCE = 'file:///Rechnungen/RE-2026-0815.xml';
export const NAME = 'XRechnung Viewer';
const VIEWER_URL = `${pathToFileURL(join(ROOT, 'viewer', 'viewer.html'))}?id=store`;

async function readVersion() {
  const manifest = await readFile(join(ROOT, 'manifest.json'), 'utf8');

  return JSON.parse(manifest).version;
}

function chromeMock(version, entry = null) {
  return `Object.defineProperty(window, 'chrome', { value: {
    storage: { session: { get: async (id) => ({ [id]: ${JSON.stringify(entry)} }) } },
    runtime: {
      sendMessage() {},
      getManifest: () => ({ version: ${JSON.stringify(version)} }),
    },
  } });`;
}

// Extension pages opened as files have no chrome.* APIs, so a stand-in is injected before their scripts run.
export async function openWithChromeMock(page, url, options, entry) {
  const { identifier } = await page.send(
    'Page.addScriptToEvaluateOnNewDocument',
    { source: chromeMock(await readVersion(), entry) },
  );
  await page.open(url, options);
  await page.send('Page.removeScriptToEvaluateOnNewDocument', { identifier });
}

export async function openViewer(page, fixture, source, options) {
  const xml = await readFile(join(ROOT, 'store', 'fixtures', fixture), 'utf8');
  await openWithChromeMock(page, VIEWER_URL, options, { xml, source });
}

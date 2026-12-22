// Photographs the real pages shown in the video: XML source, invoice view, printed sheet and extension settings.
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import { pathToFileURL } from 'node:url';
import { ChromePage } from '../cdp.mjs';
import {
  CHROME,
  LOCAL_SOURCE,
  NAME,
  ROOT,
  openViewer,
} from '../extension-pages.mjs';
import { CONTENT } from './stage.mjs';

const FIXTURE = 'invoice.xml';
const SCALE = 1.6;
const VIEWPORT = {
  width: CONTENT.width / SCALE,
  height: CONTENT.height / SCALE,
  scale: SCALE,
};
// A4 at 96 dpi. At 100 % zoom, Chrome's PDF viewer centers the page and leaves 3 px above it.
const SHEET = { width: 793, height: 1122 };
const PDF_VIEWPORT = { width: 993, height: 1200, scale: 2 };
const SHEET_CLIP = { x: 100, y: 3, ...SHEET };
// The settings are 680 px wide. A narrow viewport shows them as large as possible.
const SETTINGS_SCALE = CONTENT.width / 704;
const SETTINGS_VIEWPORT = { width: 704, height: 465, scale: SETTINGS_SCALE };
const SETTINGS_BOTTOM_MARGIN = 12;
const FIRST_ROW = '#siteSettings';
const HOVER_TRANSITION_MS = 400;
const PAGE_SETTLE_MS = 1000;

async function save(path, content) {
  await writeFile(path, content);

  return pathToFileURL(path).href;
}

async function captureXml(page, workDir) {
  const xml = await readFile(join(ROOT, 'store', 'fixtures', FIXTURE), 'utf8');
  // The comment only explains the sample file to developers.
  const url = await save(
    join(workDir, FIXTURE),
    xml.replace(/<!--.*?-->\s*/s, ''),
  );
  await page.open(url, VIEWPORT);

  return save(join(workDir, 'xml.png'), await page.screenshot());
}

async function measureViewer(page) {
  return page.evaluate(`(() => {
    const box = (element) => {
      const { x, y, width, height } = element.getBoundingClientRect();
      return { x, y, width, height };
    };
    const section = (title) => box(
      [...document.querySelectorAll('h2')].find((h) => h.textContent === title).closest('section'),
    );
    return {
      title: document.title,
      height: document.documentElement.scrollHeight,
      printButton: box(document.querySelector('[data-action="print"]')),
      lines: section('Positionen'),
      totals: section('Rechnungssummen'),
      payment: section('Zahlungsinformationen'),
    };
  })()`);
}

function center({ x, y, width, height }) {
  return { x: x + width / 2, y: y + height / 2 };
}

// The pointer tip points at the lower part, so the pointer does not cover the control.
function pointerTarget({ x, y, width, height }) {
  return { x: x + width / 2, y: y + height * 0.8 };
}

function toStage(rect, scale = SCALE) {
  return Object.fromEntries(
    Object.entries(rect).map(([key, value]) => [key, value * scale]),
  );
}

async function hover(page, { x, y }) {
  await page.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y });
  await sleep(HOVER_TRANSITION_MS);
}

// Scroll positions that show the lines, then the totals, then the end of the payment details.
function scrollStops({ lines, totals, payment }) {
  return [
    lines.y - 16,
    totals.y - 16,
    payment.y + payment.height + 24 - VIEWPORT.height,
  ].map((top) => top * SCALE);
}

async function captureViewer(page, workDir) {
  await openViewer(page, FIXTURE, LOCAL_SOURCE, VIEWPORT);
  const layout = await measureViewer(page);
  // Reopened in full height, so the stage can scroll the picture of the whole page.
  await openViewer(page, FIXTURE, LOCAL_SOURCE, {
    ...VIEWPORT,
    height: layout.height,
  });
  const viewer = await save(
    join(workDir, 'viewer.png'),
    await page.screenshot(),
  );
  await hover(page, center(layout.printButton));

  return {
    viewer,
    viewerHover: await save(
      join(workDir, 'viewer-hover.png'),
      await page.screenshot(),
    ),
    viewerTitle: layout.title,
    printButton: toStage(pointerTarget(layout.printButton)),
    scrollStops: scrollStops(layout),
  };
}

// Prints the invoice to a real PDF and photographs its first page in Chrome's PDF viewer.
async function captureSheet(page, workDir) {
  await openViewer(page, FIXTURE, LOCAL_SOURCE, VIEWPORT);
  const { data } = await page.send('Page.printToPDF', {
    preferCSSPageSize: true,
  });
  const pdf = await save(
    join(workDir, 'invoice.pdf'),
    Buffer.from(data, 'base64'),
  );
  await page.open(`${pdf}#toolbar=0&zoom=100`, PDF_VIEWPORT);
  await sleep(PAGE_SETTLE_MS);

  return save(join(workDir, 'sheet.png'), await page.screenshot(SHEET_CLIP));
}

export async function captureInvoice(page, workDir) {
  return {
    xml: await captureXml(page, workDir),
    ...(await captureViewer(page, workDir)),
    sheet: await captureSheet(page, workDir),
  };
}

// Chrome on macOS ignores --lang and takes the language from the system defaults,
// which these arguments override for this process. There, the second one also counts as the start page.
function languageArgs(language) {
  return process.platform === 'darwin'
    ? ['-AppleLanguages', `(${language})`]
    : [`--lang=${language}`, 'about:blank'];
}

async function launchWithExtension(profileDir, language) {
  await mkdir(join(profileDir, 'Default'), { recursive: true });
  // 1 = light, independent of the system setting.
  await writeFile(
    join(profileDir, 'Default', 'Preferences'),
    JSON.stringify({ browser: { theme: { color_scheme2: 1 } } }),
  );

  return ChromePage.launch(CHROME, profileDir, [
    `--load-extension=${ROOT}`,
    ...languageArgs(language),
  ]);
}

async function findExtensionId(page) {
  await page.open('chrome://extensions', VIEWPORT);
  const id = await page.evaluate(
    `chrome.developerPrivate.getExtensionsInfo().then((extensions) =>
      extensions.find(({ name }) => name === ${JSON.stringify(NAME)})?.id)`,
  );
  if (!id)
    throw new Error(
      'The extension was not loaded. Set CHROME to a Chrome for Testing or Chromium binary; Google Chrome ignores --load-extension.',
    );

  return id;
}

// The settings page nests its elements in shadow roots, so find() searches them as well.
function inSettings(expression) {
  return `(() => {
    const find = (selector, root = document) => {
      const found = root.querySelector(selector);
      if (found) return found;
      for (const { shadowRoot } of root.querySelectorAll('*')) {
        const nested = shadowRoot && find(selector, shadowRoot);
        if (nested) return nested;
      }
    };
    const box = (element) => {
      const { x, y, width, height } = element.getBoundingClientRect();
      return { x, y, width, height };
    };
    const row = find('#allow-on-file-urls');
    const toggle = find('cr-toggle', row.shadowRoot);
    return (${expression});
  })()`;
}

function measureSettings(page) {
  return page.evaluate(
    inSettings(`{
      header: box(find('cr-toolbar')),
      firstRow: box(find('${FIRST_ROW}')),
      row: box(row),
      toggle: box(toggle),
      folder: box(find('#load-path')),
    }`),
  );
}

// Shows only the rows from the site settings to the file access. The section below names the local folder
// of the extension and must stay outside the picture.
async function showFileAccessRow(page) {
  const { header, firstRow, row } = await measureSettings(page);
  const height = Math.round(
    header.height + row.y + row.height - firstRow.y + SETTINGS_BOTTOM_MARGIN,
  );
  await page.send('Emulation.setDeviceMetricsOverride', {
    width: SETTINGS_VIEWPORT.width,
    height,
    deviceScaleFactor: SETTINGS_SCALE,
    mobile: false,
  });
  await page.evaluate(
    inSettings(`find('${FIRST_ROW}').scrollIntoView({ block: 'start' })`),
  );
  const layout = await measureSettings(page);
  if (layout.folder.y < height)
    throw new Error('The settings picture would show the local folder.');

  return { ...layout, height };
}

async function openFileAccessSetting(page, id) {
  // --load-extension grants file access, a user starts without it.
  await page.evaluate(
    `chrome.developerPrivate.updateExtensionConfiguration({ extensionId: '${id}', fileAccess: false })`,
  );
  await page.open(`chrome://extensions/?id=${id}`, SETTINGS_VIEWPORT);
  await sleep(PAGE_SETTLE_MS);

  return showFileAccessRow(page);
}

async function captureToggle(page, path, isOn) {
  if ((await page.evaluate(inSettings('toggle.checked'))) !== isOn)
    throw new Error(`File access should be ${isOn ? 'on' : 'off'}.`);

  return save(path, await page.screenshot());
}

/** Captures the switch for file access on the real settings page, before and after a click on it. */
export async function captureSettings(workDir, language) {
  const profileDir = join(workDir, `profile-${language}`);
  const page = await launchWithExtension(profileDir, language);
  try {
    const id = await findExtensionId(page);
    const { row, toggle, height } = await openFileAccessSetting(page, id);
    const path = (state) => join(workDir, `settings-${language}-${state}.png`);
    const settingsOff = await captureToggle(page, path('off'), false);
    await page.evaluate(inSettings('toggle.click()'));
    await sleep(PAGE_SETTLE_MS);

    return {
      settingsOff,
      settingsOn: await captureToggle(page, path('on'), true),
      settingsTitle: await page.evaluate('document.title'),
      settingsHeight: Math.floor(height * SETTINGS_SCALE),
      settingRow: toStage(row, SETTINGS_SCALE),
      settingToggle: toStage(pointerTarget(toggle), SETTINGS_SCALE),
    };
  } finally {
    await page.close();
  }
}

// Renders the Chrome Web Store images from the real viewer and popup with headless Chrome.
// Usage: npm run store:images (set CHROME to override the Chrome binary).
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { ChromePage } from './cdp.mjs';
import {
  marquee,
  popupScreenshot,
  promoTile,
  viewerScreenshot,
} from './layouts.mjs';

const CHROME =
  process.env.CHROME ??
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const ROOT = fileURLToPath(new URL('..', import.meta.url));
const OUTPUT_DIR = join(ROOT, 'store', 'images');
const VIEWER_URL = `${pathToFileURL(join(ROOT, 'viewer', 'viewer.html'))}?id=store`;
const POPUP_URL = pathToFileURL(join(ROOT, 'popup', 'popup.html')).href;
const ICON_URL = pathToFileURL(join(ROOT, 'images', 'icon-inverse.svg')).href;
const LOCAL_SOURCE = 'file:///Rechnungen/RE-2026-0815.xml';
const WEB_SOURCE =
  'https://portal.musterfirma.example/rechnungen/RE-2026-0815.xml';
const NAME = 'XRechnung Viewer';
const CLAIM = 'E-Rechnungen lesbar. Lokal im Browser.';

// Texts from the German store copy (konzepte/store-eintrag.md, section 6).
const VIEWER_SHOTS = [
  {
    file: 'screenshot-1-rechnung.png',
    title: 'Rechnung lesbar statt XML-Code',
    subtitle: 'XRechnung in UBL und CII, Rechnung und Gutschrift',
    fixture: 'invoice.xml',
    source: LOCAL_SOURCE,
  },
  {
    file: 'screenshot-2-automatisch.png',
    title: 'Öffnet sich automatisch beim XML-Aufruf',
    subtitle: 'Für Web-Adressen und lokale Dateien mit .xml',
    fixture: 'credit-note.xml',
    source: LOCAL_SOURCE.replace('RE-2026-0815', 'GS-2026-0007'),
  },
  {
    file: 'screenshot-3-summen.png',
    title: 'Summen genau wie in der Rechnung',
    subtitle: 'Beträge aus der Rechnung, nicht nachgerechnet',
    fixture: 'invoice.xml',
    source: LOCAL_SOURCE,
    sectionEnd: 'Rechnungssummen',
  },
  {
    file: 'screenshot-4-zahlung-dunkel.png',
    title: 'Zahlungsdaten und Skonto im Blick',
    subtitle: 'IBAN, Verwendungszweck und Zahlungsziel',
    fixture: 'invoice.xml',
    source: WEB_SOURCE,
    sectionEnd: 'Zahlungsinformationen',
    isDark: true,
  },
];
const POPUP_SHOT = {
  file: 'screenshot-5-lokal.png',
  title: 'Bleibt lokal in Ihrem Browser',
  points: ['Kein Upload', 'Keine Konten', 'Kein Tracking'],
};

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
async function openWithChromeMock(page, url, options, entry) {
  const { identifier } = await page.send(
    'Page.addScriptToEvaluateOnNewDocument',
    { source: chromeMock(await readVersion(), entry) },
  );
  await page.open(url, options);
  await page.send('Page.removeScriptToEvaluateOnNewDocument', { identifier });
}

// Scrolls so that the section ends 24 px above the bottom edge of the viewport.
function scrollToSectionEnd(title) {
  return `(() => {
    const heading = [...document.querySelectorAll('h2')].find((h) => h.textContent === ${JSON.stringify(title)});
    const { bottom } = heading.closest('section').getBoundingClientRect();
    window.scrollTo(0, bottom + window.scrollY + 24 - window.innerHeight);
  })()`;
}

async function renderViewer(page, shot, size) {
  const xml = await readFile(
    join(ROOT, 'store', 'fixtures', shot.fixture),
    'utf8',
  );
  await openWithChromeMock(
    page,
    VIEWER_URL,
    { ...size, colorScheme: shot.isDark ? 'dark' : 'light' },
    { xml, source: shot.source },
  );
  if (shot.sectionEnd) await page.evaluate(scrollToSectionEnd(shot.sectionEnd));

  return page.screenshot();
}

async function renderPopup(page) {
  await openWithChromeMock(page, POPUP_URL, {
    width: 406,
    height: 800,
    scale: 2,
  });
  const rect = await page.evaluate(`(() => {
    const { x, y, width, height } = document.querySelector('.popup-container').getBoundingClientRect();
    return { x, y, width, height };
  })()`);

  return { image: await page.screenshot(rect), rect };
}

async function hasOverflowingLine(page) {
  return page.evaluate(
    `[...document.querySelectorAll('.line')].some((el) => el.scrollWidth > el.clientWidth)`,
  );
}

async function renderLayout(page, workDir, file, html, size) {
  const htmlPath = join(workDir, `${file}.html`);
  await writeFile(htmlPath, html);
  await page.open(pathToFileURL(htmlPath).href, size);
  if (await hasOverflowingLine(page))
    throw new Error(`Text too long in ${file}`);
  await writeFile(join(OUTPUT_DIR, file), await page.screenshot());
  console.log(`store/images/${file}`);
}

async function saveTemp(workDir, name, buffer) {
  const path = join(workDir, name);
  await writeFile(path, buffer);

  return pathToFileURL(path).href;
}

async function renderViewerShots(page, workDir) {
  for (const shot of VIEWER_SHOTS) {
    const image = await saveTemp(
      workDir,
      `viewer-${shot.file}`,
      await renderViewer(page, shot, { width: 1152, height: 640 }),
    );
    const html = viewerScreenshot({
      ...shot,
      image,
      isDark: Boolean(shot.isDark),
    });
    await renderLayout(page, workDir, shot.file, html, {
      width: 1280,
      height: 800,
    });
  }
}

async function renderPopupShot(page, workDir) {
  const { image, rect } = await renderPopup(page);
  const html = popupScreenshot({
    ...POPUP_SHOT,
    image: await saveTemp(workDir, 'popup.png', image),
    imageHeight: Math.round((rect.height * 525) / rect.width),
  });
  await renderLayout(page, workDir, POPUP_SHOT.file, html, {
    width: 1280,
    height: 800,
  });
}

async function renderPromoImages(page, workDir) {
  const tile = promoTile({ icon: ICON_URL, name: NAME, claim: CLAIM });
  await renderLayout(page, workDir, 'promo-small-440x280.png', tile, {
    width: 440,
    height: 280,
  });
  const viewer = await renderViewer(page, VIEWER_SHOTS[0], {
    width: 640,
    height: 488,
  });
  const image = await saveTemp(workDir, 'viewer-marquee.png', viewer);
  const html = marquee({ icon: ICON_URL, name: NAME, claim: CLAIM, image });
  await renderLayout(page, workDir, 'marquee-1400x560.png', html, {
    width: 1400,
    height: 560,
  });
}

async function main() {
  const workDir = await mkdtemp(join(tmpdir(), 'xrechnung-store-'));
  await mkdir(OUTPUT_DIR, { recursive: true });
  const page = await ChromePage.launch(CHROME, join(workDir, 'profile'));
  try {
    await renderViewerShots(page, workDir);
    await renderPopupShot(page, workDir);
    await renderPromoImages(page, workDir);
  } finally {
    await page.close();
    await rm(workDir, { recursive: true, force: true });
  }
}

await main();

// Creates the demo videos (German, English) and the GIF for the README from the real extension.
// Usage: npm run store:video (needs ffmpeg and CHROME, see store/README.md).
import { link, mkdir, mkdtemp, rm, stat, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, relative } from 'node:path';
import { pathToFileURL } from 'node:url';
import { ChromePage } from '../cdp.mjs';
import { CHROME, ROOT } from '../extension-pages.mjs';
import { captureInvoice, captureSettings } from './captures.mjs';
import {
  encodeGif,
  encodeMp4,
  readDuration,
  requireFfmpeg,
} from './ffmpeg.mjs';
import { CAPTIONS, SCENE_SECONDS } from './script.mjs';
import { STAGE, stageHtml } from './stage.mjs';
import { buildFrames } from './timeline.mjs';
import { findVoiceFiles, planVoice } from './voice.mjs';

const VIDEO_DIR = join(ROOT, 'dist', 'video');
const GIF_PATH = join(ROOT, 'store', 'images', 'demo.gif');
const GIF_LANGUAGE = 'en';
const GIF_FPS = 10;
const GIF_MAX_BYTES = 5_000_000;
const VIDEO_FPS = 30;

function findVoices() {
  const { VOICE_DIR } = process.env;
  const voices = Object.fromEntries(
    Object.keys(CAPTIONS).map((language) => [
      language,
      findVoiceFiles(VOICE_DIR, language, SCENE_SECONDS.length),
    ]),
  );
  if (VOICE_DIR && !Object.values(voices).some(Boolean))
    throw new Error(`VOICE_DIR contains no voice files: ${VOICE_DIR}`);

  return voices;
}

async function requireFittingTexts(page, captions) {
  const tooLong =
    await page.evaluate(`${JSON.stringify(captions)}.filter((text) => {
    const caption = document.getElementById('caption');
    caption.textContent = text;
    return caption.scrollWidth > caption.clientWidth;
  })`);
  if (tooLong.length) throw new Error(`Text too long: ${tooLong.join(' / ')}`);
}

async function openStage(page, workDir, language, captures) {
  const captions = CAPTIONS[language];
  const path = join(workDir, `stage-${language}.html`);
  await writeFile(path, stageHtml(language, captures, captions.at(-1)));
  await page.open(pathToFileURL(path).href, STAGE);
  await requireFittingTexts(page, captions);
}

// Photographs each distinct state once and links it for every frame that shows it.
async function renderFrames(page, frames, frameDir, photos) {
  await mkdir(frameDir);
  for (const [index, state] of frames.entries()) {
    const key = JSON.stringify(state);
    const path = join(frameDir, `${String(index).padStart(5, '0')}.png`);
    if (photos.has(key)) {
      await link(photos.get(key), path);
    } else {
      await page.evaluate(`showFrame(${key})`);
      await writeFile(path, await page.screenshot());
      photos.set(key, path);
    }
  }

  return join(frameDir, '%05d.png');
}

async function report(path) {
  const { size } = await stat(path);
  const seconds = readDuration(path).toFixed(1);
  console.log(
    `${relative(ROOT, path)}: ${seconds} s, ${(size / 1e6).toFixed(1)} MB`,
  );

  return size;
}

async function createVideo(context, voiceFiles) {
  const { page, workDir, language, captures, photos } = context;
  const { durations, tracks } = voiceFiles
    ? planVoice(voiceFiles, SCENE_SECONDS)
    : { durations: SCENE_SECONDS, tracks: [] };
  const frames = buildFrames(
    durations,
    VIDEO_FPS,
    CAPTIONS[language],
    captures,
  );
  const frameDir = join(workDir, `mp4-${language}`);
  const pattern = await renderFrames(page, frames, frameDir, photos);
  const output = join(VIDEO_DIR, `demo-${language}.mp4`);
  encodeMp4(pattern, VIDEO_FPS, tracks, output);
  await report(output);
}

// Always uses the base durations, so the GIF does not depend on the voice files.
async function createGif({ page, workDir, language, captures, photos }) {
  const frames = buildFrames(
    SCENE_SECONDS,
    GIF_FPS,
    CAPTIONS[language],
    captures,
  );
  const frameDir = join(workDir, 'gif');
  const pattern = await renderFrames(page, frames, frameDir, photos);
  encodeGif(pattern, GIF_FPS, GIF_PATH);
  if ((await report(GIF_PATH)) > GIF_MAX_BYTES)
    throw new Error('The GIF is larger than 5 MB.');
}

async function createLanguage(page, workDir, language, invoice, voiceFiles) {
  const captures = {
    ...invoice,
    ...(await captureSettings(workDir, language)),
  };
  await openStage(page, workDir, language, captures);
  const context = { page, workDir, language, captures, photos: new Map() };
  await createVideo(context, voiceFiles);
  if (language === GIF_LANGUAGE) await createGif(context);
}

async function main() {
  requireFfmpeg();
  const voices = findVoices();
  const workDir = await mkdtemp(join(tmpdir(), 'xrechnung-video-'));
  await mkdir(VIDEO_DIR, { recursive: true });
  const page = await ChromePage.launch(CHROME, join(workDir, 'profile'));
  try {
    const invoice = await captureInvoice(page, workDir);
    for (const language of Object.keys(CAPTIONS))
      await createLanguage(page, workDir, language, invoice, voices[language]);
  } finally {
    await page.close();
    await rm(workDir, { recursive: true, force: true });
  }
}

try {
  await main();
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}

// Optional voice-over: finds the files in VOICE_DIR and fits the scenes to the length of the sentences.
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { measureLoudness, readDuration } from './ffmpeg.mjs';

const LEAD_SECONDS = 0.4;
const TAIL_SECONDS = 0.5;
const TARGET_LUFS = -16;

/** Returns the files of a language, or null if it has none. An incomplete set is an error. */
export function findVoiceFiles(voiceDir, language, sceneCount) {
  if (!voiceDir) return null;
  const files = Array.from({ length: sceneCount }, (_, index) =>
    join(voiceDir, language, `${index + 1}.mp3`),
  );
  const missing = files.filter((file) => !existsSync(file));
  if (missing.length === sceneCount) return null;
  if (missing.length)
    throw new Error(`Voice files are missing: ${missing.join(', ')}`);

  return files;
}

function sceneSeconds(baseSeconds, voiceSeconds) {
  return Math.max(baseSeconds, LEAD_SECONDS + voiceSeconds + TAIL_SECONDS);
}

/** Extends the scenes where needed and returns the audio tracks with start time and gain. */
export function planVoice(files, baseDurations) {
  const durations = baseDurations.map((base, index) =>
    sceneSeconds(base, readDuration(files[index])),
  );
  let sceneStart = 0;
  const tracks = files.map((file, index) => {
    const start = sceneStart + LEAD_SECONDS;
    sceneStart += durations[index];

    return { file, start, gain: TARGET_LUFS - measureLoudness(file) };
  });

  return { durations, tracks };
}

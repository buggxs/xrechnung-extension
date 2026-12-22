// Pure timing: maps a point in time to the state of the stage. No clock, so every run gives the same frames.
import { CONTENT } from './stage.mjs';

const BASE_STATE = {
  page: 0,
  scroll: 0,
  hover: 0,
  toggle: 0,
  marker: 0,
  sheet: 0,
  cursorX: 0,
  cursorY: 0,
  cursorOpacity: 0,
  press: 0,
  end: 0,
  endContent: 0,
};
const CAPTION_FADE_SECONDS = 0.25;
const CURSOR_START = { x: 1180, y: 860 };

// Smooth transition from 0 to 1 that starts at `start` and takes `length` seconds.
function ramp(time, start, length) {
  const progress = Math.min(1, Math.max(0, (time - start) / length));

  return (1 - Math.cos(Math.PI * progress)) / 2;
}

function pulse(time, start, length) {
  return (
    ramp(time, start, length / 2) - ramp(time, start + length / 2, length / 2)
  );
}

function moveCursor(target, progress) {
  const x = CONTENT.x + target.x;
  const y = CONTENT.y + target.y;

  return {
    cursorX: CURSOR_START.x + (x - CURSOR_START.x) * progress,
    cursorY: CURSOR_START.y + (y - CURSOR_START.y) * progress,
  };
}

// Each function gets the seconds since the start of its scene. Values stay at their end state,
// so a scene can be longer than its base duration.
const SCENES = [
  () => ({}),

  (time) => ({ page: ramp(time, 0.4, 0.5) }),

  (time, { scrollStops: [lines, totals, payment] }) => ({
    page: 1,
    scroll:
      lines * ramp(time, 0.3, 1.2) +
      (totals - lines) * ramp(time, 2.9, 1) +
      (payment - totals) * ramp(time, 5, 0.9),
  }),

  (time, { scrollStops, printButton }) => ({
    page: 1,
    scroll: scrollStops.at(-1) * (1 - ramp(time, 0.1, 1.1)),
    ...moveCursor(printButton, ramp(time, 1, 1)),
    cursorOpacity: ramp(time, 0.7, 0.3) - ramp(time, 2.6, 0.3),
    hover: ramp(time, 1.85, 0.15) - ramp(time, 2.6, 0.3),
    press: pulse(time, 2.2, 0.4),
    sheet: ramp(time, 2.7, 0.5),
  }),

  (time, { settingToggle }) => ({
    page: 1 + ramp(time, 0.35, 0.3),
    sheet: 1 - ramp(time, 0, 0.35),
    ...moveCursor(settingToggle, ramp(time, 1, 1)),
    cursorOpacity: ramp(time, 0.8, 0.3),
    marker: ramp(time, 0.8, 0.3),
    press: pulse(time, 2.3, 0.4),
    toggle: ramp(time, 2.5, 0.15),
  }),

  (time) => ({
    page: 2,
    toggle: 1,
    end: ramp(time, 0, 0.35),
    endContent: ramp(time, 0.3, 0.4),
  }),
];

function captionOpacity(time, duration, scene) {
  // The closing line is part of the end card.
  if (scene === SCENES.length - 1) return 0;
  // The first frame is the preview image, so it starts with its caption.
  const fadeIn = scene === 0 ? 1 : ramp(time, 0, CAPTION_FADE_SECONDS);

  return (
    fadeIn - ramp(time, duration - CAPTION_FADE_SECONDS, CAPTION_FADE_SECONDS)
  );
}

function round(state) {
  return Object.fromEntries(
    Object.entries(state).map(([key, value]) => [
      key,
      typeof value === 'number' ? Math.round(value * 1000) / 1000 : value,
    ]),
  );
}

function sceneAt(time, durations) {
  let start = 0;
  for (const [scene, duration] of durations.entries()) {
    if (time < start + duration || scene === durations.length - 1)
      return { scene, time: time - start, duration };
    start += duration;
  }
}

/** Returns the stage state for every frame of a video with the given scene durations. */
export function buildFrames(durations, fps, captions, captures) {
  const total = durations.reduce((sum, duration) => sum + duration, 0);

  return Array.from({ length: Math.round(total * fps) }, (_, index) => {
    const { scene, time, duration } = sceneAt(index / fps, durations);

    return round({
      ...BASE_STATE,
      ...SCENES[scene](time, captures),
      caption: captions[scene],
      captionOpacity: captionOpacity(time, duration, scene),
    });
  });
}

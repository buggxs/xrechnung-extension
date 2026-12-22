// Calls to ffmpeg and ffprobe, which must be on the PATH.
import { spawnSync } from 'node:child_process';

const PEAK_LIMIT = 0.84; // about -1.5 dBFS
const GIF_WIDTH = 960;

function run(command, args) {
  const { error, status, stdout, stderr } = spawnSync(command, args, {
    encoding: 'utf8',
  });
  if (error?.code === 'ENOENT')
    throw new Error(
      `${command} was not found. Install ffmpeg and make sure it is on the PATH.`,
    );
  if (error) throw error;
  if (status !== 0) throw new Error(`${command} failed:\n${stderr}`);

  return { stdout, stderr };
}

export function requireFfmpeg() {
  run('ffmpeg', ['-version']);
  run('ffprobe', ['-version']);
}

export function readDuration(file) {
  const { stdout } = run('ffprobe', [
    ...['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0'],
    file,
  ]);

  return Number(stdout);
}

/** Integrated loudness in LUFS (EBU R128). */
export function measureLoudness(file) {
  const { stderr } = run('ffmpeg', [
    ...['-hide_banner', '-nostats', '-i', file],
    ...['-af', 'loudnorm=print_format=json', '-f', 'null', '-'],
  ]);
  const loudness = Number(stderr.match(/"input_i" : "([^"]+)"/)?.[1]);
  if (!Number.isFinite(loudness))
    throw new Error(`No audible voice in ${file}`);

  return loudness;
}

// Places every sentence at the start of its scene. apad fills the rest, -shortest cuts at the end of the video.
function voiceArgs(tracks) {
  const filters = tracks.map(
    ({ start, gain }, index) =>
      `[${index + 1}:a]aresample=48000,volume=${gain}dB,alimiter=limit=${PEAK_LIMIT}:level=false,` +
      `adelay=${Math.round(start * 1000)}:all=1[voice${index}]`,
  );
  const inputs = tracks.map((_, index) => `[voice${index}]`).join('');

  return [
    ...tracks.flatMap(({ file }) => ['-i', file]),
    '-filter_complex',
    `${filters.join(';')};${inputs}amix=inputs=${tracks.length}:normalize=0,aformat=channel_layouts=stereo,apad[voice]`,
    ...['-map', '0:v', '-map', '[voice]', '-shortest'],
    ...['-c:a', 'aac', '-b:a', '192k'],
  ];
}

function frameInput(pattern, fps) {
  return ['-v', 'error', '-y', '-framerate', `${fps}`, '-i', pattern];
}

export function encodeMp4(pattern, fps, tracks, output) {
  run('ffmpeg', [
    ...frameInput(pattern, fps),
    ...voiceArgsOrNone(tracks),
    ...['-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p'],
    ...['-c:v', 'libx264', '-preset', 'slow', '-crf', '18'],
    ...['-colorspace', 'bt709', '-color_primaries', 'bt709'],
    ...['-color_trc', 'bt709', '-movflags', '+faststart'],
    output,
  ]);
}

function voiceArgsOrNone(tracks) {
  return tracks.length ? voiceArgs(tracks) : [];
}

// No dithering: the pictures are flat, and noise would make the file larger.
export function encodeGif(pattern, fps, output) {
  run('ffmpeg', [
    ...frameInput(pattern, fps),
    '-filter_complex',
    `scale=${GIF_WIDTH}:-2:flags=lanczos,split[a][b];[a]palettegen[palette];` +
      `[b][palette]paletteuse=dither=none:diff_mode=rectangle`,
    ...['-loop', '0', output],
  ]);
}

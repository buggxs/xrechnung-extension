import { spawn } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';

const CHROME_ARGS = [
  '--headless=new',
  '--disable-gpu',
  '--hide-scrollbars',
  '--no-first-run',
  '--no-default-browser-check',
  '--allow-file-access-from-files',
  '--remote-debugging-port=0',
];

function hasExited({ exitCode, signalCode }) {
  return exitCode !== null || signalCode !== null;
}

async function readDebuggingPort(process, profileDir) {
  let startError;
  process.once('error', (error) => (startError = error));
  for (let attempt = 0; attempt < 100; attempt++) {
    if (startError || hasExited(process))
      throw new Error(
        `Chrome did not start: ${process.spawnfile}. Set CHROME to the path of the Chrome binary.`,
      );
    try {
      const content = await readFile(join(profileDir, 'DevToolsActivePort'));
      return content.toString().split('\n')[0];
    } catch {
      await sleep(100);
    }
  }
  throw new Error('Chrome did not open a debugging port.');
}

async function stop(process, signal) {
  if (hasExited(process)) return;
  const exited = new Promise((resolve) => process.once('exit', resolve));
  process.kill(signal);
  await exited;
}

async function findPageSocketUrl(port) {
  const response = await fetch(`http://127.0.0.1:${port}/json/list`);
  const targets = await response.json();

  return targets.find((target) => target.type === 'page').webSocketDebuggerUrl;
}

/**
 * Minimal Chrome DevTools Protocol client for one page of a headless Chrome.
 * Uses only Node built-ins (child_process, fetch, WebSocket).
 */
export class ChromePage {
  static async launch(chromePath, profileDir, args = ['about:blank']) {
    const process = spawn(
      chromePath,
      [...CHROME_ARGS, `--user-data-dir=${profileDir}`, ...args],
      { stdio: 'ignore' },
    );
    try {
      return await ChromePage.connect(process, profileDir);
    } catch (error) {
      await stop(process, 'SIGKILL');
      throw error;
    }
  }

  static async connect(process, profileDir) {
    const port = await readDebuggingPort(process, profileDir);
    const socket = new WebSocket(await findPageSocketUrl(port));
    await new Promise((resolve) => socket.addEventListener('open', resolve));
    const page = new ChromePage(process, socket);
    await page.send('Page.enable');
    await page.send('Emulation.setScrollbarsHidden', { hidden: true });

    return page;
  }

  constructor(process, socket) {
    this.process = process;
    this.socket = socket;
    this.nextId = 1;
    this.pending = new Map();
    this.listeners = [];
    socket.addEventListener('message', (event) => this.receive(event.data));
  }

  receive(data) {
    const message = JSON.parse(data);
    if (message.id && this.pending.has(message.id)) {
      const { resolve, reject } = this.pending.get(message.id);
      this.pending.delete(message.id);
      if (message.error) reject(new Error(message.error.message));
      else resolve(message.result);
    } else if (message.method) {
      this.listeners
        .filter((listener) => listener.method === message.method)
        .forEach((listener) => listener.resolve(message.params));
      this.listeners = this.listeners.filter(
        (listener) => listener.method !== message.method,
      );
    }
  }

  send(method, params = {}) {
    const id = this.nextId++;
    this.socket.send(JSON.stringify({ id, method, params }));

    return new Promise((resolve, reject) =>
      this.pending.set(id, { resolve, reject }),
    );
  }

  waitForEvent(method) {
    return new Promise((resolve) => this.listeners.push({ method, resolve }));
  }

  async open(url, { width, height, scale = 1, colorScheme = 'light' }) {
    await this.send('Emulation.setDeviceMetricsOverride', {
      width,
      height,
      deviceScaleFactor: scale,
      mobile: false,
    });
    await this.send('Emulation.setEmulatedMedia', {
      features: [{ name: 'prefers-color-scheme', value: colorScheme }],
    });
    const loaded = this.waitForEvent('Page.loadEventFired');
    await this.send('Page.navigate', { url });
    await loaded;
    await this.evaluate('document.fonts.ready.then(() => true)');
  }

  async evaluate(expression) {
    const { result } = await this.send('Runtime.evaluate', {
      expression,
      awaitPromise: true,
      returnByValue: true,
    });

    return result.value;
  }

  async screenshot(clip) {
    const { data } = await this.send('Page.captureScreenshot', {
      format: 'png',
      ...(clip && { clip: { ...clip, scale: 1 } }),
    });

    return Buffer.from(data, 'base64');
  }

  async close() {
    this.socket.close();
    await stop(this.process, 'SIGTERM');
  }
}

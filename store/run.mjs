// Runs a generator script with headless Chrome and cleans up afterwards, also after an error.
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { ChromePage } from './cdp.mjs';
import { CHROME } from './extension-pages.mjs';

/** Calls the action with a page and a temporary folder. */
export async function withChrome(folderPrefix, action) {
  const workDir = await mkdtemp(join(tmpdir(), folderPrefix));
  try {
    const page = await ChromePage.launch(CHROME, join(workDir, 'profile'));
    try {
      await action(page, workDir);
    } finally {
      await page.close();
    }
  } finally {
    await rm(workDir, { recursive: true, force: true, maxRetries: 5 });
  }
}

/** Prints a plain message instead of a stack trace if the script fails. */
export async function runScript(main) {
  try {
    await main();
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}

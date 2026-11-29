import { readFileSync } from 'node:fs';
import vm from 'node:vm';

/**
 * Runs classic extension scripts (no module system) in one isolated context, like the
 * viewer page loads them with <script> tags, and returns the requested top-level names.
 */
export function loadScripts(paths, names, browserGlobals = {}) {
  const context = vm.createContext({ ...browserGlobals });
  for (const path of paths) {
    const source = readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
    vm.runInContext(source, context, { filename: path });
  }

  return Object.fromEntries(
    names.map((name) => [name, vm.runInContext(name, context)]),
  );
}

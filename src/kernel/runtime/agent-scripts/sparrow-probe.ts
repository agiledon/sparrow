/**
 * Mechanical evidence probe. Run from the project root.
 *
 *   node <skill>/scripts/sparrow-probe.mjs <id> [--slug <slug>] [--change-id <id>]
 */

import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { evidenceById } from '../../content/evidence-catalog.js';
import { CHANGE_CURRENT } from '../spec-paths.js';
import { loadProjectState } from '../project-state-io.js';
import { runProbe } from '../probe-runner.js';

function failUsage(): never {
  console.error('Usage: node <skill>/scripts/sparrow-probe.mjs <id> [--slug <slug>] [--change-id <id>]');
  process.exit(2);
}

const root = process.cwd();
const args = process.argv.slice(2);
const id = args.find((arg) => !arg.startsWith('--'));
if (!id) failUsage();

let slug: string | undefined;
let changeId: string | undefined;
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--slug') slug = args[++i];
  if (args[i] === '--change-id') changeId = args[++i];
}

const definition = evidenceById(id);
if (!definition) {
  console.error(`unknown evidence id: ${id}`);
  process.exit(2);
}

const state = existsSync(join(root, '.sparrow')) ? loadProjectState(root) : null;
const resolvedChange = changeId ?? state?.['active-change']?.changeId ?? undefined;
const workspace = resolvedChange ? join(root, CHANGE_CURRENT, resolvedChange) : root;

const result = runProbe({ id, definition, workspace, slug });
process.stdout.write(`${JSON.stringify(result)}\n`);
if (!result.implemented) process.exit(3);
process.exit(result.pass ? 0 : 1);

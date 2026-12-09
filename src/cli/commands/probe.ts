import { join } from 'node:path';
import { evidenceById } from '../../kernel/content/evidence-catalog.js';
import { CHANGE_CURRENT } from '../../kernel/runtime/spec-paths.js';
import { loadProjectState } from '../../kernel/runtime/project-state-io.js';
import { runProbe } from '../../kernel/runtime/probe-runner.js';

export interface ProbeCliOptions {
  slug?: string;
  changeId?: string;
  projectRoot: string;
}

export function runProbeCommand(id: string, options: ProbeCliOptions): never {
  const definition = evidenceById(id);
  if (!definition) {
    console.error(`unknown evidence id: ${id}`);
    process.exit(2);
  }
  const state = loadProjectState(options.projectRoot);
  const changeId = options.changeId ?? state['active-change']?.changeId ?? undefined;
  const workspace = changeId ? join(options.projectRoot, CHANGE_CURRENT, changeId) : options.projectRoot;
  const result = runProbe({
    id,
    definition,
    workspace,
    slug: options.slug,
  });
  process.stdout.write(`${JSON.stringify(result)}\n`);
  if (!result.implemented) process.exit(3);
  process.exit(result.pass ? 0 : 1);
}

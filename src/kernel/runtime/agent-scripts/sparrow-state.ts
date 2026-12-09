/**
 * Mechanical sparrow-state.json helper. Run from the project root.
 *
 * Source of truth: src/kernel/runtime/project-state.ts (and related).
 * This file is the agent-facing CLI entry; bundled into
 * src/content/workflows/_shared/scripts/sparrow-state.mjs by
 * src/kernel/runtime/agent-scripts/bundle-sparrow-state.mjs — do not edit the .mjs by hand.
 *
 * Run with cwd = project root. Do not copy this file to <project>/scripts/.
 *
 *   node <skill>/scripts/sparrow-state.mjs show
 *   node <skill>/scripts/sparrow-state.mjs detect-mode
 *   node <skill>/scripts/sparrow-state.mjs set-mode <tbd|greenfield|brownfield|increment>
 *   node <skill>/scripts/sparrow-state.mjs set-change <id|null>
 *   node <skill>/scripts/sparrow-state.mjs set-step <step> <ongoing|done>
 *   node <skill>/scripts/sparrow-state.mjs set-context <slug> <step> <ongoing|done>
 *   node <skill>/scripts/sparrow-state.mjs check-archive [change-id]
 *   node <skill>/scripts/sparrow-state.mjs prune-contexts <slug> [slug...]
 *   node <skill>/scripts/sparrow-state.mjs archive-done
 */

import {
  applyArchiveComplete,
  applyChangeId,
  applyDevelopmentMode,
  applyPipelineContext,
  applyPipelineStep,
  applyPruneContexts,
  checkArchiveReadiness,
  detectDevelopmentMode,
  loadProjectState,
  saveProjectState,
  type DevelopmentMode,
  type PipelineStatus,
  type PipelineStep,
} from '../project-state.js';
import { checkDoneGate, formatGateFailure, type AuditGateFail } from '../audit-gate.js';
import type { EvidenceStage } from '../../content/evidence-types.js';

const MODES = new Set<DevelopmentMode>(['tbd', 'greenfield', 'brownfield', 'increment']);
const STEPS = new Set<PipelineStep>([
  'requirement',
  'architecture',
  'design',
  'model',
  'plan',
  'apply',
  'verify',
  'archive',
]);
const STATUSES = new Set<PipelineStatus>(['ongoing', 'done']);

function failUsage(): never {
  console.error('Usage:');
  console.error('  node <skill>/scripts/sparrow-state.mjs show');
  console.error('  node <skill>/scripts/sparrow-state.mjs detect-mode');
  console.error('  node <skill>/scripts/sparrow-state.mjs set-mode <tbd|greenfield|brownfield|increment>');
  console.error('  node <skill>/scripts/sparrow-state.mjs set-change <id|null>');
  console.error('  node <skill>/scripts/sparrow-state.mjs set-step <step> <ongoing|done>');
  console.error('  node <skill>/scripts/sparrow-state.mjs set-context <slug> <step> <ongoing|done>');
  console.error('  node <skill>/scripts/sparrow-state.mjs check-archive [change-id]');
  console.error('  node <skill>/scripts/sparrow-state.mjs prune-contexts <slug> [slug...]');
  console.error('  node <skill>/scripts/sparrow-state.mjs archive-done');
  process.exit(2);
}

function printJson(value: unknown): void {
  process.stdout.write(`${JSON.stringify(value, null, 2)}\n`);
}

const root = process.cwd();
const [cmd, ...args] = process.argv.slice(2);

if (cmd === 'show') {
  printJson(loadProjectState(root));
  process.exit(0);
}

if (cmd === 'detect-mode') {
  printJson(detectDevelopmentMode(root));
  process.exit(0);
}

if (cmd === 'set-mode') {
  const mode = (args[0] === 'iteration' ? 'increment' : args[0]) as DevelopmentMode;
  if (!MODES.has(mode)) failUsage();
  printJson(saveProjectState(root, applyDevelopmentMode(loadProjectState(root), mode)));
  process.exit(0);
}

if (cmd === 'set-change') {
  const raw = args[0];
  if (!raw) failUsage();
  const id = raw === 'null' ? null : raw;
  if (id && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id)) {
    console.error('change-id must be kebab-case or null.');
    process.exit(1);
  }
  printJson(saveProjectState(root, applyChangeId(loadProjectState(root), id)));
  process.exit(0);
}

function refuseIfAuditFails(stage: PipelineStep, slug?: string): void {
  const result = checkDoneGate(root, { stage: stage as EvidenceStage, slug });
  if (!result.ok) {
    console.error(formatGateFailure(result as AuditGateFail));
    process.exit(1);
  }
}

if (cmd === 'set-step') {
  const [step, status] = args as [PipelineStep, PipelineStatus];
  if (!STEPS.has(step) || !STATUSES.has(status)) failUsage();
  try {
    if (status === 'done') refuseIfAuditFails(step);
    printJson(saveProjectState(root, applyPipelineStep(loadProjectState(root), step, status)));
  } catch (err) {
    console.error(err instanceof Error ? err.message : String(err));
    process.exit(1);
  }
  process.exit(0);
}

if (cmd === 'set-context') {
  const [slug, step, status] = args as [string, PipelineStep, PipelineStatus];
  if (!slug || !STEPS.has(step) || !STATUSES.has(status)) failUsage();
  try {
    if (status === 'done') refuseIfAuditFails(step, slug);
    printJson(
      saveProjectState(root, applyPipelineContext(loadProjectState(root), slug, step, status))
    );
  } catch (err) {
    console.error(err instanceof Error ? err.message : String(err));
    process.exit(1);
  }
  process.exit(0);
}

if (cmd === 'check-archive') {
  printJson(checkArchiveReadiness(root, args[0]));
  process.exit(0);
}

if (cmd === 'prune-contexts') {
  if (args.length === 0) failUsage();
  printJson(applyPruneContexts(root, args));
  process.exit(0);
}

if (cmd === 'archive-done') {
  printJson(saveProjectState(root, applyArchiveComplete(loadProjectState(root))));
  process.exit(0);
}

failUsage();

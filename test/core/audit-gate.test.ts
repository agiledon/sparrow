import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { spawnSync } from 'node:child_process';
import yaml from 'js-yaml';
import { CHANGE_CURRENT, STATE_FILE } from '../../src/kernel/runtime/spec-paths.js';
import { catalogIdsForStage, checkDoneGate, evaluateAuditDoc } from '../../src/kernel/runtime/audit-gate.js';
import { generateProjectConfig } from '../../src/cli/agent-skill/generation.js';
import { saveProjectState } from '../../src/kernel/runtime/project-state.js';

function tmpRoot(): string {
  return mkdtempSync(join(tmpdir(), 'sparrow-audit-'));
}

function writeAudit(
  root: string,
  rel: string,
  doc: Record<string, unknown>,
): void {
  const path = join(root, CHANGE_CURRENT, 'c1', rel);
  mkdirSync(join(path, '..'), { recursive: true });
  writeFileSync(path, yaml.dump(doc));
}

const validProduct = {
  stage: 'requirement',
  blockAt: 'ERROR',
  catalogIds: ['REQ-01', 'REQ-02'],
  ranIds: ['REQ-01', 'REQ-02'],
  openBlocking: [] as string[],
  ledgered: [] as string[],
  resolved: [] as string[],
  unrecorded: [] as string[],
};

test('evaluateAuditDoc rejects missing fields, openBlocking, unrecorded, and ranIds gaps', () => {
  assert.equal(evaluateAuditDoc(validProduct, { stage: 'requirement', catalogIds: ['REQ-01', 'REQ-02'], blockAt: 'ERROR' }).ok, true);
  assert.equal(
    evaluateAuditDoc({ ...validProduct, openBlocking: ['F-1'] }, { stage: 'requirement', catalogIds: ['REQ-01', 'REQ-02'], blockAt: 'ERROR' }).ok,
    false,
  );
  assert.equal(
    evaluateAuditDoc({ ...validProduct, unrecorded: ['REQ-02'] }, { stage: 'requirement', catalogIds: ['REQ-01', 'REQ-02'], blockAt: 'ERROR' }).ok,
    false,
  );
  assert.equal(
    evaluateAuditDoc({ ...validProduct, ranIds: ['REQ-01'] }, { stage: 'requirement', catalogIds: ['REQ-01', 'REQ-02'], blockAt: 'ERROR' }).ok,
    false,
  );
  assert.equal(
    evaluateAuditDoc({ ...validProduct, blockAt: 'WARN' }, { stage: 'requirement', catalogIds: ['REQ-01', 'REQ-02'], blockAt: 'ERROR' }).ok,
    false,
  );
});

test('checkDoneGate rejects missing audit.yaml', () => {
  const root = tmpRoot();
  mkdirSync(join(root, '.sparrow'), { recursive: true });
  generateProjectConfig({ projectRoot: root, projectName: 'demo', version: '0.6.2', toolIds: ['cursor'] });
  saveProjectState(root, {
    'active-change': { changeId: 'c1' },
    'development-mode': 'greenfield',
    pipeline: { 'current-step': 'requirement', status: 'ongoing', contexts: {} },
  });
  mkdirSync(join(root, CHANGE_CURRENT, 'c1'), { recursive: true });
  const result = checkDoneGate(root, { stage: 'requirement' });
  assert.equal(result.ok, false);
  assert.ok(result.reasons.some((line) => line.includes('audit.yaml')));
});

test('sparrow-state set-step done is refused without a valid audit.yaml and does not write state', () => {
  const root = tmpRoot();
  mkdirSync(join(root, '.sparrow'), { recursive: true });
  generateProjectConfig({ projectRoot: root, projectName: 'demo', version: '0.6.2', toolIds: ['cursor'] });
  saveProjectState(root, {
    'active-change': { changeId: 'c1' },
    'development-mode': 'greenfield',
    pipeline: { 'current-step': 'requirement', status: 'ongoing', contexts: {} },
  });
  mkdirSync(join(root, CHANGE_CURRENT, 'c1'), { recursive: true });
  const script = join(process.cwd(), 'src/content/workflows/_shared/scripts/sparrow-state.mjs');
  const refused = spawnSync('node', [script, 'set-step', 'requirement', 'done'], {
    cwd: root,
    encoding: 'utf-8',
  });
  assert.notEqual(refused.status, 0);
  const state = JSON.parse(readFileSync(join(root, STATE_FILE), 'utf-8')) as {
    pipeline: { status: string };
  };
  assert.equal(state.pipeline.status, 'ongoing');
});

test('sparrow-state set-step done succeeds when audit.yaml passes the gate', () => {
  const root = tmpRoot();
  mkdirSync(join(root, '.sparrow'), { recursive: true });
  generateProjectConfig({ projectRoot: root, projectName: 'demo', version: '0.6.2', toolIds: ['cursor'] });
  saveProjectState(root, {
    'active-change': { changeId: 'c1' },
    'development-mode': 'greenfield',
    pipeline: { 'current-step': 'requirement', status: 'ongoing', contexts: {} },
  });
  const catalogIds = catalogIdsForStage('requirement');
  assert.ok(catalogIds.length > 0);
  writeAudit(root, 'evidence/requirement/audit.yaml', {
    stage: 'requirement',
    blockAt: 'ERROR',
    catalogIds,
    ranIds: catalogIds,
    openBlocking: [],
    ledgered: [],
    resolved: [],
    unrecorded: [],
  });
  const script = join(process.cwd(), 'src/content/workflows/_shared/scripts/sparrow-state.mjs');
  const ok = spawnSync('node', [script, 'set-step', 'requirement', 'done'], {
    cwd: root,
    encoding: 'utf-8',
  });
  assert.equal(ok.status, 0, ok.stderr);
  const state = JSON.parse(readFileSync(join(root, STATE_FILE), 'utf-8')) as {
    pipeline: { status: string };
  };
  assert.equal(state.pipeline.status, 'done');
});

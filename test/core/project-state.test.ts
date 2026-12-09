import { mkdtempSync, mkdirSync, writeFileSync, existsSync, readFileSync, copyFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { spawnSync } from 'node:child_process';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  applyArchiveComplete,
  applyDevelopmentMode,
  applyPipelineStep,
  applyPruneContexts,
  checkArchiveReadiness,
  detectDevelopmentMode,
  ensureProjectState,
  loadProjectState,
  normalizeProjectState,
  resetProjectState,
  saveProjectState,
  wipeSpecTrees,
} from '../../src/kernel/runtime/project-state.js';
import {
  CHANGE_ARCHIVE,
  CHANGE_CURRENT,
  CONFIG_FILE,
  LEGACY_ACTIVE_CHANGE_FILE,
  LEGACY_CONFIG_FILE,
  MASTER_ROOT,
  STATE_FILE,
} from '../../src/kernel/runtime/spec-paths.js';
import { generateProjectConfig } from '../../src/cli/agent-skill/generation.js';
import { catalogIdsForStage } from '../../src/kernel/runtime/audit-gate.js';
import yaml from 'js-yaml';

function tmpRoot(prefix: string): string {
  return mkdtempSync(join(tmpdir(), prefix));
}

test('tbd forces pipeline to null', () => {
  const state = normalizeProjectState({
    'active-change': { changeId: 'x' },
    'development-mode': 'tbd',
    pipeline: { 'current-step': 'requirement', status: 'ongoing', contexts: {} },
  });
  assert.equal(state.pipeline, null);
  assert.equal(state['active-change'].changeId, 'x');
});

test('ensureProjectState migrates active-change.json and does not overwrite', () => {
  const root = tmpRoot('sparrow-state-');
  mkdirSync(join(root, '.sparrow'), { recursive: true });
  writeFileSync(join(root, LEGACY_ACTIVE_CHANGE_FILE), JSON.stringify({ changeId: 'first-ddd' }) + '\n');

  const first = ensureProjectState(root);
  assert.equal(first.created, true);
  assert.equal(first.state['active-change'].changeId, 'first-ddd');
  assert.equal(first.state['development-mode'], 'tbd');
  assert.equal(first.state.pipeline, null);
  assert.ok(!existsSync(join(root, LEGACY_ACTIVE_CHANGE_FILE)));

  saveProjectState(root, applyDevelopmentMode(first.state, 'greenfield'));
  const second = ensureProjectState(root);
  assert.equal(second.created, false);
  assert.equal(second.state['development-mode'], 'greenfield');
});

test('detect-mode: empty specs without source → greenfield', () => {
  const root = tmpRoot('sparrow-detect-gf-');
  mkdirSync(join(root, CHANGE_CURRENT), { recursive: true });
  mkdirSync(join(root, CHANGE_ARCHIVE), { recursive: true });
  mkdirSync(join(root, MASTER_ROOT), { recursive: true });
  writeFileSync(join(root, 'README.md'), '# docs only\n');
  const result = detectDevelopmentMode(root);
  assert.equal(result.mode, 'greenfield');
});

test('detect-mode: empty specs with source → brownfield', () => {
  const root = tmpRoot('sparrow-detect-bf-');
  mkdirSync(join(root, CHANGE_CURRENT), { recursive: true });
  mkdirSync(join(root, CHANGE_ARCHIVE), { recursive: true });
  mkdirSync(join(root, MASTER_ROOT), { recursive: true });
  mkdirSync(join(root, 'src'), { recursive: true });
  writeFileSync(join(root, 'src', 'main.ts'), 'export {}\n');
  const result = detectDevelopmentMode(root);
  assert.equal(result.mode, 'brownfield');
});

test('detect-mode: archive or current or master docs → increment', () => {
  const root = tmpRoot('sparrow-detect-it-');
  mkdirSync(join(root, CHANGE_CURRENT), { recursive: true });
  mkdirSync(join(root, CHANGE_ARCHIVE, '2026-01-01-first'), { recursive: true });
  mkdirSync(join(root, MASTER_ROOT), { recursive: true });
  writeFileSync(join(root, CHANGE_ARCHIVE, '2026-01-01-first', 'proposal.md'), '# archived\n');
  assert.equal(detectDevelopmentMode(root).mode, 'increment');
});

test('cannot set pipeline while tbd', () => {
  const state = loadProjectState(tmpRoot('sparrow-tbd-pipe-'));
  assert.throws(() => applyPipelineStep(state, 'requirement', 'ongoing'));
});

test('archive-done clears changeId and promotes greenfield to increment', () => {
  const next = applyArchiveComplete({
    'active-change': { changeId: 'first-ddd' },
    'development-mode': 'greenfield',
    pipeline: { 'current-step': 'archive', status: 'ongoing', contexts: {} },
  });
  assert.equal(next['active-change'].changeId, null);
  assert.equal(next['development-mode'], 'increment');
  assert.equal(next.pipeline, null);
});

test('legacy development-mode iteration is read as increment', () => {
  const state = normalizeProjectState({
    'active-change': { changeId: 'c1' },
    'development-mode': 'iteration',
    pipeline: null,
  });
  assert.equal(state['development-mode'], 'increment');
});

test('generateProjectConfig writes sparrow-config.json and removes sparrow.json', () => {
  const root = tmpRoot('sparrow-cfg-');
  mkdirSync(join(root, '.sparrow'), { recursive: true });
  writeFileSync(
    join(root, LEGACY_CONFIG_FILE),
    JSON.stringify({ plugins: [{ name: 'archify', version: '1.0.0', enabled: true }] }) + '\n'
  );
  const path = generateProjectConfig({
    projectRoot: root,
    projectName: 'demo',
    version: '0.5.0',
    toolIds: ['cursor'],
  });
  assert.equal(path, join(root, CONFIG_FILE));
  assert.ok(existsSync(join(root, CONFIG_FILE)));
  assert.ok(!existsSync(join(root, LEGACY_CONFIG_FILE)));
  const parsed = JSON.parse(readFileSync(path, 'utf-8'));
  assert.equal(parsed.plugins[0].name, 'archify');
  assert.equal(parsed.lang, 'zh-Hans');
});

test('ensureProjectState does not overwrite existing state; wipeSpecs path resets it', () => {
  const root = tmpRoot('sparrow-init-state-');
  ensureProjectState(root);
  saveProjectState(root, applyDevelopmentMode(loadProjectState(root), 'greenfield'));
  mkdirSync(join(root, CHANGE_CURRENT, 'keep-me'), { recursive: true });
  writeFileSync(join(root, CHANGE_CURRENT, 'keep-me', 'proposal.md'), '# keep\n');

  ensureProjectState(root);
  assert.equal(loadProjectState(root)['development-mode'], 'greenfield');
  assert.ok(existsSync(join(root, CHANGE_CURRENT, 'keep-me', 'proposal.md')));

  wipeSpecTrees(root);
  resetProjectState(root);
  assert.equal(loadProjectState(root)['development-mode'], 'tbd');
  assert.ok(!existsSync(join(root, CHANGE_CURRENT, 'keep-me', 'proposal.md')));
  assert.ok(existsSync(join(root, CHANGE_CURRENT)));
});

test('wipeSpecTrees empties spec dirs but keeps skeleton', () => {
  const root = tmpRoot('sparrow-wipe-');
  mkdirSync(join(root, MASTER_ROOT, 'requirement'), { recursive: true });
  writeFileSync(join(root, MASTER_ROOT, 'requirement', 'prd.md'), 'x\n');
  wipeSpecTrees(root);
  resetProjectState(root);
  assert.deepEqual(JSON.parse(readFileSync(join(root, STATE_FILE), 'utf-8'))['development-mode'], 'tbd');
  assert.ok(existsSync(join(root, MASTER_ROOT)));
  assert.equal(existsSync(join(root, MASTER_ROOT, 'requirement', 'prd.md')), false);
});

function writePassingSlugAudits(root: string, slug: string): void {
  generateProjectConfig({
    projectRoot: root,
    projectName: 'demo',
    version: '0.6.2',
    toolIds: ['cursor'],
  });
  for (const stage of ['apply', 'verify'] as const) {
    const catalogIds = catalogIdsForStage(stage);
    const dir = join(root, CHANGE_CURRENT, 'c1', 'evidence', slug, stage);
    mkdirSync(dir, { recursive: true });
    writeFileSync(
      join(dir, 'audit.yaml'),
      yaml.dump({
        stage,
        slug,
        blockAt: 'ERROR',
        catalogIds,
        ranIds: catalogIds,
        openBlocking: [],
        ledgered: [],
        resolved: [],
        unrecorded: [],
      }),
    );
  }
}

test('checkArchiveReadiness: verify/done is ready; design slug without state is incomplete', () => {
  const root = tmpRoot('sparrow-archive-ready-');
  mkdirSync(join(root, '.sparrow'), { recursive: true });
  mkdirSync(join(root, CHANGE_CURRENT, 'c1', 'design', 'orders'), { recursive: true });
  mkdirSync(join(root, CHANGE_CURRENT, 'c1', 'design', 'payments'), { recursive: true });
  saveProjectState(root, {
    'active-change': { changeId: 'c1' },
    'development-mode': 'increment',
    pipeline: {
      'current-step': 'verify',
      status: 'ongoing',
      contexts: {
        orders: { 'current-step': 'verify', status: 'done' },
        catalog: { 'current-step': 'apply', status: 'ongoing' },
      },
    },
  });
  writePassingSlugAudits(root, 'orders');

  const r = checkArchiveReadiness(root);
  assert.equal(r.changeId, 'c1');
  assert.equal(r.allComplete, false);
  assert.equal(r.canPartialArchive, true);
  assert.deepEqual(
    r.ready.map((x) => x.slug),
    ['orders']
  );
  const incompleteSlugs = r.incomplete.map((x) => x.slug).sort();
  assert.deepEqual(incompleteSlugs, ['catalog', 'payments']);
});

test('applyPruneContexts removes slugs but keeps changeId', () => {
  const root = tmpRoot('sparrow-prune-');
  mkdirSync(join(root, '.sparrow'), { recursive: true });
  saveProjectState(root, {
    'active-change': { changeId: 'c1' },
    'development-mode': 'increment',
    pipeline: {
      'current-step': 'verify',
      status: 'ongoing',
      contexts: {
        orders: { 'current-step': 'verify', status: 'done' },
        payments: { 'current-step': 'plan', status: 'ongoing' },
      },
    },
  });
  const next = applyPruneContexts(root, ['orders']);
  assert.equal(next['active-change'].changeId, 'c1');
  assert.equal(next.pipeline?.contexts.orders, undefined);
  assert.ok(next.pipeline?.contexts.payments);
});

test('generated sparrow-state.mjs is bundled from agent-scripts (single source)', () => {
  const mjsPath = join(
    process.cwd(),
    'src/content/workflows/_shared/scripts/sparrow-state.mjs'
  );
  const body = readFileSync(mjsPath, 'utf-8');
  assert.match(body, /AUTO-GENERATED by src\/kernel\/runtime\/agent-scripts\/bundle-sparrow-state\.mjs/);
  assert.match(body, /checkArchiveReadiness|check-archive/);
  assert.doesNotMatch(body, /function checkArchive\(changeIdArg\)/);
});

function installEnsureChangeWorkspace(root: string): string {
  const scriptsDir = join(root, 'scripts');
  mkdirSync(scriptsDir, { recursive: true });
  mkdirSync(join(root, 'assets'), { recursive: true });
  copyFileSync(
    join(process.cwd(), 'src/content/workflows/_shared/scripts/sparrow-state.mjs'),
    join(scriptsDir, 'sparrow-state.mjs'),
  );
  copyFileSync(
    join(
      process.cwd(),
      'src/content/workflows/sparrow-requirement/scripts/ensure-change-workspace.mjs',
    ),
    join(scriptsDir, 'ensure-change-workspace.mjs'),
  );
  copyFileSync(
    join(process.cwd(), 'src/content/workflows/_shared/assets/project.md'),
    join(root, 'assets', 'project.md'),
  );
  return join(scriptsDir, 'ensure-change-workspace.mjs');
}

function writeGreenfieldState(root: string, changeId: string | null): void {
  mkdirSync(join(root, '.sparrow'), { recursive: true });
  writeFileSync(
    join(root, STATE_FILE),
    `${JSON.stringify({
      'active-change': { changeId },
      'development-mode': 'greenfield',
      pipeline: { 'current-step': 'requirement', status: 'done', contexts: {} },
    })}\n`,
  );
}

test('ensure-change-workspace --create uses sparrow-state.mjs for change and pipeline', () => {
  const root = tmpRoot('ensure-ws-');
  const script = installEnsureChangeWorkspace(root);
  writeGreenfieldState(root, null);
  generateProjectConfig({
    projectRoot: root,
    projectName: 'Demo Shop',
    version: '0.6.0',
    toolIds: ['cursor', 'claude'],
  });

  const create = spawnSync(process.execPath, [script, '--create', 'my-feature'], {
    cwd: root,
    encoding: 'utf8',
  });
  assert.equal(create.status, 0, create.stderr || create.stdout);

  const state = loadProjectState(root);
  assert.equal(state['active-change'].changeId, 'my-feature');
  assert.equal(state.pipeline?.['current-step'], 'requirement');
  assert.equal(state.pipeline?.status, 'ongoing');
  assert.ok(existsSync(join(root, CHANGE_CURRENT, 'my-feature', 'requirement', 'business')));

  const projectMd = readFileSync(join(root, CHANGE_CURRENT, 'my-feature', 'project.md'), 'utf8');
  assert.match(projectMd, /Demo Shop/);
  assert.match(projectMd, /0\.6\.0/);
  assert.match(projectMd, /cursor, claude/);
  assert.match(projectMd, /待生成 \(sparrow-requirement\)/);
  assert.doesNotMatch(projectMd, /\{projectName\}|\{sparrowVersion\}|\{toolList\}|\{now\}/);
});

test('ensure-change-workspace does not overwrite an existing project.md', () => {
  const root = tmpRoot('ensure-ws-keep-');
  const script = installEnsureChangeWorkspace(root);
  writeGreenfieldState(root, null);
  generateProjectConfig({
    projectRoot: root,
    projectName: 'Demo Shop',
    version: '0.6.0',
    toolIds: ['cursor'],
  });

  const create = spawnSync(process.execPath, [script, '--create', 'my-feature'], {
    cwd: root,
    encoding: 'utf8',
  });
  assert.equal(create.status, 0, create.stderr || create.stdout);

  const projectMdPath = join(root, CHANGE_CURRENT, 'my-feature', 'project.md');
  writeFileSync(projectMdPath, 'kept-by-later-phase\n');

  const again = spawnSync(process.execPath, [script, '--create', 'my-feature'], {
    cwd: root,
    encoding: 'utf8',
  });
  assert.equal(again.status, 0, again.stderr || again.stdout);
  const checked = spawnSync(process.execPath, [script, '--check'], {
    cwd: root,
    encoding: 'utf8',
  });
  assert.equal(checked.status, 0, checked.stderr || checked.stdout);
  assert.equal(readFileSync(projectMdPath, 'utf8'), 'kept-by-later-phase\n');
});

test('ensure-change-workspace --check writes a missing project.md without changing state', () => {
  const root = tmpRoot('ensure-ws-check-');
  const script = installEnsureChangeWorkspace(root);
  writeGreenfieldState(root, 'my-feature');
  generateProjectConfig({
    projectRoot: root,
    projectName: 'Demo Shop',
    version: '0.6.0',
    toolIds: ['cursor'],
  });
  mkdirSync(join(root, CHANGE_CURRENT, 'my-feature', 'requirement', 'business'), { recursive: true });

  const before = loadProjectState(root);
  const checked = spawnSync(process.execPath, [script, '--check'], {
    cwd: root,
    encoding: 'utf8',
  });
  assert.equal(checked.status, 0, checked.stderr || checked.stdout);
  assert.equal(checked.stdout.trim(), 'my-feature');

  const projectMd = readFileSync(join(root, CHANGE_CURRENT, 'my-feature', 'project.md'), 'utf8');
  assert.match(projectMd, /Demo Shop/);
  assert.match(projectMd, /待生成 \(sparrow-requirement\)/);

  const after = loadProjectState(root);
  assert.equal(after['active-change'].changeId, before['active-change'].changeId);
  assert.equal(after.pipeline?.['current-step'], before.pipeline?.['current-step']);
  assert.equal(after.pipeline?.status, before.pipeline?.status);
});

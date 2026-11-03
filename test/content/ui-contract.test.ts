import { mkdtempSync, mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { getSparrowSchema } from '../../src/kernel/content/schema.js';
import { skillExtras } from '../../src/content/bundled-content.js';

const SCRIPT = fileURLToPath(
  new URL(
    '../../src/content/workflows/sparrow-requirement/scripts/build-ui-contract.mjs',
    import.meta.url
  )
);

function fixtureRoot(html: string): { root: string; uiDir: string } {
  const root = mkdtempSync(join(tmpdir(), 'sparrow-ui-contract-'));
  const uiDir = join(root, 'requirement', 'ui');
  const prototypes = join(uiDir, 'prototypes');
  mkdirSync(prototypes, { recursive: true });
  writeFileSync(join(prototypes, 'value-stream.html'), html, 'utf8');
  writeFileSync(join(prototypes, 'index.html'), '<html><body>index</body></html>', 'utf8');
  return { root, uiDir };
}

function run(uiDir: string) {
  return spawnSync(process.execPath, [SCRIPT, '--ui-dir', uiDir], { encoding: 'utf8' });
}

test('builds a ui contract with regions, actions, CTA placement and stepper', () => {
  const { uiDir } = fixtureRoot(`<!DOCTYPE html>
<html lang="zh-CN"><head><title>价值流画布</title></head>
<body>
  <main data-page="value-stream">
    <section class="card insight" data-region="insight" data-role="header">
      <h2>核心洞察</h2>
    </section>
    <div class="toolbar" data-region="toolbar" data-role="toolbar">
      <button data-action="save" data-cta="primary">保存</button>
    </div>
    <div class="vs-board" data-region="canvas" data-role="canvas" data-component="ValueStreamCanvas">
      <div class="vs-col" data-region="stream-1" data-role="group">产品与品牌</div>
    </div>
  </main>
</body></html>`);

  const result = run(uiDir);
  assert.equal(result.status, 0, result.stderr);

  const contractPath = join(uiDir, 'ui-contract.yaml');
  assert.ok(existsSync(contractPath), 'ui-contract.yaml should be written');
  const contract = readFileSync(contractPath, 'utf8');

  assert.match(contract, /version: 1/);
  assert.match(contract, /slug: "value-stream"/);
  assert.match(contract, /title: "价值流画布"/);
  assert.match(contract, /id: "canvas"/);
  assert.match(contract, /component: "ValueStreamCanvas"/);
  assert.match(contract, /label: "保存"/);
  assert.match(contract, /placement: "toolbar"/);
  assert.match(contract, /stepper:\n\s+present: false/);
  assert.doesNotMatch(contract, /index/);
});

test('fails when a prototype has no data-region annotations', () => {
  const { uiDir } = fixtureRoot(`<html><body><main data-page="bare"><h1>无标注</h1></main></body></html>`);
  const result = run(uiDir);
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /data-region/);
  assert.equal(existsSync(join(uiDir, 'ui-contract.yaml')), false);
});

test('UI fidelity assets are registered in the schema and bundled content', () => {
  const schema = getSparrowSchema();
  const requirement = schema.workflows.find((workflow) => workflow.id === 'requirement');
  const architecture = schema.workflows.find((workflow) => workflow.id === 'architecture');
  const design = schema.workflows.find((workflow) => workflow.id === 'design');
  const apply = schema.workflows.find((workflow) => workflow.id === 'apply');

  assert.ok(requirement?.scripts?.includes('build-ui-contract.mjs'));
  assert.ok(requirement?.outputs?.some((output) => output.asset === 'ui-contract.yaml'));
  assert.ok(architecture?.outputs?.some((output) => output.asset === 'ui-map.md'));
  assert.ok(design?.harness?.includes('design/ui-fidelity.md'));
  assert.ok(apply?.references?.includes('prototype-fidelity.md'));
  assert.ok(apply?.outputs?.some((output) => output.asset === 'fidelity_report.md'));

  assert.ok(skillExtras['sparrow-requirement']?.['scripts/build-ui-contract.mjs']);
  assert.ok(skillExtras['sparrow-architecture']?.['assets/ui-map.md']);
  assert.ok(skillExtras['sparrow-apply']?.['references/prototype-fidelity.md']);
  assert.ok(skillExtras['sparrow-apply']?.['assets/fidelity_report.md']);
});

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import yaml from 'js-yaml';
import { getSparrowSchema } from '../../src/kernel/content/schema.js';
import {
  AXES,
  PROBE_KINDS,
  SEVERITY_LEVELS,
  type EvidenceDefinition,
} from '../../src/kernel/content/evidence-types.js';
import { loadEvidenceCatalog } from '../../src/kernel/content/evidence-catalog.js';

const EVIDENCE_DIR = join(process.cwd(), 'src/content/evidence');
const REQUIRED_FIELDS = [
  'id',
  'stage',
  'category',
  'axes',
  'claim',
  'probe',
  'upstream',
  'severity',
] as const;

function yamlFiles(): string[] {
  return readdirSync(EVIDENCE_DIR)
    .filter((name) => name.endsWith('.yaml') && name !== 'catalog.yaml')
    .sort();
}

test('every evidence YAML file satisfies template A', () => {
  const files = yamlFiles();
  assert.ok(files.length > 0, 'expected src/content/evidence/{id}.yaml files');
  const ids = new Set<string>();
  for (const file of files) {
    const raw = yaml.load(readFileSync(join(EVIDENCE_DIR, file), 'utf-8')) as EvidenceDefinition;
    for (const field of REQUIRED_FIELDS) {
      assert.ok(raw[field] !== undefined && raw[field] !== null, `${file} missing ${field}`);
    }
    assert.equal(file, `${raw.id}.yaml`, `${file} name must match id`);
    assert.equal(ids.has(raw.id), false, `duplicate id ${raw.id}`);
    ids.add(raw.id);
    assert.ok(Array.isArray(raw.axes) && raw.axes.length > 0, `${raw.id} axes must be non-empty`);
    for (const axis of raw.axes) {
      assert.ok((AXES as readonly string[]).includes(axis), `${raw.id} unknown axis ${axis}`);
    }
    assert.ok((SEVERITY_LEVELS as readonly string[]).includes(raw.severity), `${raw.id} bad severity`);
    assert.ok(typeof raw.claim === 'string' && raw.claim.trim().length > 0, `${raw.id} claim`);
    assert.ok((PROBE_KINDS as readonly string[]).includes(raw.probe.kind), `${raw.id} probe.kind`);
    assert.ok(typeof raw.probe.spec === 'string' && raw.probe.spec.trim().length > 0, `${raw.id} spec`);
    assert.ok(typeof raw.probe.replay === 'string' && raw.probe.replay.includes(raw.id), `${raw.id} replay`);
    assert.ok(Array.isArray(raw.upstream), `${raw.id} upstream`);
  }
});

function idsFromHarnessHeadings(body: string): string[] {
  return [...body.matchAll(/^## ([A-Z]+-\d+)\s*$/gm)].map((match) => match[1]);
}

test('schema does not enumerate evidence ids; harness evidence files match the catalog by stage', () => {
  const catalog = loadEvidenceCatalog();
  const schema = getSparrowSchema();
  const schemaYaml = readFileSync(join(process.cwd(), 'src/content/schema/schema.yaml'), 'utf-8');
  assert.doesNotMatch(schemaYaml, /^    evidence:/m);

  const harnessRel: Record<string, string> = {
    requirement: 'src/content/harness/requirement/evidence.md',
    architecture: 'src/content/harness/arch/evidence.md',
    design: 'src/content/harness/design/evidence.md',
    model: 'src/content/harness/model/evidence.md',
    plan: 'src/content/harness/plan/evidence.md',
    apply: 'src/content/harness/apply/evidence.md',
    verify: 'src/content/harness/verify/replay.md',
    archive: 'src/content/harness/archive/evidence.md',
  };

  for (const workflow of schema.workflows.filter((item) => item.kind === 'process')) {
    const rel = harnessRel[workflow.id];
    assert.ok(rel, `missing harness map for ${workflow.id}`);
    const harnessName = rel.split('/').slice(-2).join('/');
    assert.ok(
      (workflow.harness ?? []).includes(harnessName),
      `${workflow.id} harness must link ${harnessName}`,
    );
    const body = readFileSync(join(process.cwd(), rel), 'utf-8');
    const fromHarness = idsFromHarnessHeadings(body);
    const fromCatalog = catalog.filter((item) => item.stage === workflow.id).map((item) => item.id);
    assert.deepEqual(fromHarness, fromCatalog);
  }
});

test('generated harness files contain every claim verbatim', () => {
  const catalog = loadEvidenceCatalog();
  const harnessRel: Record<string, string> = {
    requirement: 'src/content/harness/requirement/evidence.md',
    architecture: 'src/content/harness/arch/evidence.md',
    design: 'src/content/harness/design/evidence.md',
    model: 'src/content/harness/model/evidence.md',
    plan: 'src/content/harness/plan/evidence.md',
    apply: 'src/content/harness/apply/evidence.md',
    verify: 'src/content/harness/verify/replay.md',
    archive: 'src/content/harness/archive/evidence.md',
  };
  for (const [stage, rel] of Object.entries(harnessRel)) {
    const path = join(process.cwd(), rel);
    assert.ok(existsSync(path), `missing generated harness ${rel}`);
    const body = readFileSync(path, 'utf-8');
    const items = catalog.filter((item) => item.stage === stage);
    assert.ok(items.length > 0, `no evidence for ${stage}`);
    for (const item of items) {
      assert.ok(body.includes(item.claim.trim()), `${rel} missing claim for ${item.id}`);
      assert.ok(body.includes(item.id), `${rel} missing id ${item.id}`);
    }
  }
});

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { runProbe } from '../../src/kernel/runtime/probe-runner.js';

function tmpWorkspace(): string {
  return mkdtempSync(join(tmpdir(), 'sparrow-probe-'));
}

test('files-exist passes when listed paths are present', () => {
  const workspace = tmpWorkspace();
  writeFileSync(join(workspace, 'proposal.md'), '# p\n');
  mkdirSync(join(workspace, 'requirement', 'business'), { recursive: true });
  writeFileSync(join(workspace, 'requirement', 'business', 'catalog.md'), '# c\n');
  const result = runProbe({
    id: 'FIXTURE-FILES',
    definition: {
      id: 'FIXTURE-FILES',
      stage: 'requirement',
      category: 'problem-space-structure',
      axes: ['completeness'],
      claim: 'files exist',
      probe: {
        kind: 'files-exist',
        spec: 'paths:\n  - proposal.md\n  - requirement/business/catalog.md\n',
        replay: 'sparrow-probe FIXTURE-FILES',
      },
      upstream: [],
      severity: 'FATAL',
    },
    workspace,
  });
  assert.equal(result.implemented, true);
  assert.equal(result.pass, true);
});

test('files-exist fails when a listed path is missing', () => {
  const workspace = tmpWorkspace();
  writeFileSync(join(workspace, 'proposal.md'), '# p\n');
  const result = runProbe({
    id: 'FIXTURE-FILES',
    definition: {
      id: 'FIXTURE-FILES',
      stage: 'requirement',
      category: 'problem-space-structure',
      axes: ['completeness'],
      claim: 'files exist',
      probe: {
        kind: 'files-exist',
        spec: 'paths:\n  - proposal.md\n  - missing.md\n',
        replay: 'sparrow-probe FIXTURE-FILES',
      },
      upstream: [],
      severity: 'FATAL',
    },
    workspace,
  });
  assert.equal(result.pass, false);
  assert.match(result.observed, /missing.md/);
});

test('set-equal compares two JSON arrays', () => {
  const workspace = tmpWorkspace();
  writeFileSync(join(workspace, 'left.json'), JSON.stringify(['a', 'b']));
  writeFileSync(join(workspace, 'right.json'), JSON.stringify(['b', 'a']));
  const pass = runProbe({
    id: 'FIXTURE-SET',
    definition: {
      id: 'FIXTURE-SET',
      stage: 'architecture',
      category: 'spec-slice',
      axes: ['consistency'],
      claim: 'sets equal',
      probe: {
        kind: 'set-equal',
        spec: 'leftFile: left.json\nrightFile: right.json\n',
        replay: 'sparrow-probe FIXTURE-SET',
      },
      upstream: [],
      severity: 'ERROR',
    },
    workspace,
  });
  assert.equal(pass.pass, true);
  writeFileSync(join(workspace, 'right.json'), JSON.stringify(['b']));
  const fail = runProbe({
    id: 'FIXTURE-SET',
    definition: {
      id: 'FIXTURE-SET',
      stage: 'architecture',
      category: 'spec-slice',
      axes: ['consistency'],
      claim: 'sets equal',
      probe: {
        kind: 'set-equal',
        spec: 'leftFile: left.json\nrightFile: right.json\n',
        replay: 'sparrow-probe FIXTURE-SET',
      },
      upstream: [],
      severity: 'ERROR',
    },
    workspace,
  });
  assert.equal(fail.pass, false);
});

test('count-equal compares collection sizes', () => {
  const workspace = tmpWorkspace();
  writeFileSync(join(workspace, 'items.json'), JSON.stringify(['x', 'y', 'z']));
  const pass = runProbe({
    id: 'FIXTURE-COUNT',
    definition: {
      id: 'FIXTURE-COUNT',
      stage: 'design',
      category: 'service-contract-shape',
      axes: ['completeness'],
      claim: 'counts equal',
      probe: {
        kind: 'count-equal',
        spec: 'file: items.json\ncount: 3\n',
        replay: 'sparrow-probe FIXTURE-COUNT',
      },
      upstream: [],
      severity: 'FATAL',
    },
    workspace,
  });
  assert.equal(pass.pass, true);
  const fail = runProbe({
    id: 'FIXTURE-COUNT',
    definition: {
      id: 'FIXTURE-COUNT',
      stage: 'design',
      category: 'service-contract-shape',
      axes: ['completeness'],
      claim: 'counts equal',
      probe: {
        kind: 'count-equal',
        spec: 'file: items.json\ncount: 2\n',
        replay: 'sparrow-probe FIXTURE-COUNT',
      },
      upstream: [],
      severity: 'FATAL',
    },
    workspace,
  });
  assert.equal(fail.pass, false);
});

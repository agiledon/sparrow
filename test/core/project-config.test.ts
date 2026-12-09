import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { generateProjectConfig } from '../../src/cli/agent-skill/generation.js';
import { CONFIG_FILE } from '../../src/kernel/runtime/spec-paths.js';
import {
  DEFAULT_BLOCK_AT,
  parseBlockAt,
  readVerifyBlockAt,
} from '../../src/kernel/runtime/project-config.js';

function tmpRoot(): string {
  return mkdtempSync(join(tmpdir(), 'sparrow-blockat-'));
}

test('parseBlockAt defaults illegal or missing values to ERROR', () => {
  assert.equal(parseBlockAt(undefined), DEFAULT_BLOCK_AT);
  assert.equal(parseBlockAt(null), 'ERROR');
  assert.equal(parseBlockAt(''), 'ERROR');
  assert.equal(parseBlockAt('p0'), 'ERROR');
  assert.equal(parseBlockAt('WARN'), 'WARN');
  assert.equal(parseBlockAt('FATAL'), 'FATAL');
});

test('generateProjectConfig writes verify.blockAt ERROR by default', () => {
  const root = tmpRoot();
  mkdirSync(join(root, '.sparrow'), { recursive: true });
  const path = generateProjectConfig({
    projectRoot: root,
    projectName: 'demo',
    version: '0.6.2',
    toolIds: ['cursor'],
  });
  assert.equal(path, join(root, CONFIG_FILE));
  const parsed = JSON.parse(readFileSync(path, 'utf-8')) as { verify?: { blockAt?: string } };
  assert.equal(parsed.verify?.blockAt, 'ERROR');
  assert.equal(readVerifyBlockAt(root), 'ERROR');
});

test('generateProjectConfig keeps a previously configured blockAt', () => {
  const root = tmpRoot();
  mkdirSync(join(root, '.sparrow'), { recursive: true });
  writeFileSync(
    join(root, CONFIG_FILE),
    JSON.stringify({ lang: 'en', verify: { blockAt: 'WARN' } }, null, 2) + '\n',
  );
  generateProjectConfig({
    projectRoot: root,
    projectName: 'demo',
    version: '0.6.2',
    toolIds: ['cursor'],
  });
  assert.equal(readVerifyBlockAt(root), 'WARN');
});

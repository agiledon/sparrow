#!/usr/bin/env node
/**
 * Write template A YAML files and generated harness fragments from evidence-definitions.mjs.
 */
import { mkdirSync, writeFileSync, readdirSync, unlinkSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import yaml from 'js-yaml';
import { EVIDENCE } from './evidence-definitions.mjs';

const contentDir = join(dirname(fileURLToPath(import.meta.url)), '..');
const evidenceDir = join(contentDir, 'evidence');
const harnessDir = join(contentDir, 'harness');

const STAGE_HARNESS = {
  requirement: 'requirement/evidence.md',
  architecture: 'arch/evidence.md',
  design: 'design/evidence.md',
  model: 'model/evidence.md',
  plan: 'plan/evidence.md',
  apply: 'apply/evidence.md',
  verify: 'verify/replay.md',
  archive: 'archive/evidence.md',
};

const STAGE_TITLE = {
  requirement: '需求阶段证据',
  architecture: '架构阶段证据',
  design: '设计阶段证据',
  model: '建模阶段证据',
  plan: '计划阶段证据',
  apply: '实现阶段证据',
  verify: '验证阶段证据（事后重放）',
  archive: '归档阶段证据',
};

mkdirSync(evidenceDir, { recursive: true });
for (const name of readdirSync(evidenceDir)) {
  if (name.endsWith('.yaml') || name === 'catalog.json') {
    unlinkSync(join(evidenceDir, name));
  }
}

for (const item of EVIDENCE) {
  const doc = {
    id: item.id,
    stage: item.stage,
    category: item.category,
    axes: item.axes,
    claim: item.claim,
    probe: item.probe,
    upstream: item.upstream,
    severity: item.severity,
  };
  if (item.when) doc.when = item.when;
  writeFileSync(
    join(evidenceDir, `${item.id}.yaml`),
    `# Template A — do not edit by hand. Source: src/content/sync/evidence-definitions.mjs\n${yaml.dump(doc, { lineWidth: 100, noRefs: true, quotingType: '"'})}`,
  );
}

writeFileSync(join(evidenceDir, 'catalog.json'), `${JSON.stringify(EVIDENCE, null, 2)}\n`);

function evidenceSection(item) {
  return `## ${item.id}

- MUST ${item.claim.trim()}
`;
}

for (const [stage, rel] of Object.entries(STAGE_HARNESS)) {
  const items = EVIDENCE.filter((item) => item.stage === stage);
  const dest = join(harnessDir, rel);
  mkdirSync(dirname(dest), { recursive: true });
  const lines = [
    `# ${STAGE_TITLE[stage]}`,
    '',
    '> 由 `src/content/evidence/*.yaml` 生成。禁止手改。claim 与事中 `sparrow-supporting-audit`、事后 `sparrow-verify` 逐字相同。',
    '',
  ];
  if (stage === 'verify') {
    lines.push('本阶段只重放已登记 `probe.replay`，并检查 VER-*。禁止增加目录外的比较句。', '');
    lines.push('| ID | replay |', '|----|--------|');
    for (const item of EVIDENCE) {
      lines.push(`| ${item.id} | \`${item.probe.replay}\` |`);
    }
    lines.push('');
  }
  for (const item of items) {
    lines.push(evidenceSection(item));
  }
  writeFileSync(dest, `${lines.join('\n').trim()}\n`);
}

console.log(`synced ${EVIDENCE.length} evidence YAML files and harness fragments`);

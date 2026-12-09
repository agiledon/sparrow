import catalogJson from '../../content/evidence/catalog.json';
import type { EvidenceDefinition, EvidenceStage } from './evidence-types.js';

const catalog = (catalogJson as EvidenceDefinition[]).map((item) => ({
  ...item,
  claim: String(item.claim).trim(),
}));

export function loadEvidenceCatalog(): EvidenceDefinition[] {
  return catalog;
}

export function evidenceById(id: string): EvidenceDefinition | undefined {
  return catalog.find((item) => item.id === id);
}

export function evidenceForStage(stage: EvidenceStage): EvidenceDefinition[] {
  return catalog.filter((item) => item.stage === stage);
}

export function harnessRelForStage(stage: EvidenceStage): string {
  if (stage === 'architecture') return 'arch/evidence.md';
  if (stage === 'verify') return 'verify/replay.md';
  return `${stage}/evidence.md`;
}

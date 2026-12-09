import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import yaml from 'js-yaml';
import { evidenceForStage } from '../content/evidence-catalog.js';
import { EVIDENCE_STAGES, type EvidenceStage } from '../content/evidence-types.js';
import { CHANGE_CURRENT } from './spec-paths.js';
import { readVerifyBlockAt } from './project-config.js';
import { loadProjectState } from './project-state-io.js';

export interface AuditDoc {
  stage?: string;
  slug?: string;
  blockAt?: string;
  catalogIds?: string[];
  ranIds?: string[];
  openBlocking?: string[];
  ledgered?: string[];
  resolved?: string[];
  unrecorded?: string[];
}

export interface AuditGateOk {
  ok: true;
}

export interface AuditGateFail {
  ok: false;
  reasons: string[];
}

export type AuditGateResult = AuditGateOk | AuditGateFail;

export interface DoneGateInput {
  stage: EvidenceStage;
  slug?: string;
}

function sortedEqual(left: string[] | undefined, right: string[] | undefined): boolean {
  const a = [...(left ?? [])].map(String).sort();
  const b = [...(right ?? [])].map(String).sort();
  return JSON.stringify(a) === JSON.stringify(b);
}

export function auditRelPath(stage: string, slug?: string): string {
  if (slug) return `evidence/${slug}/${stage}/audit.yaml`;
  return `evidence/${stage}/audit.yaml`;
}

export function auditAbsPath(projectRoot: string, changeId: string, stage: string, slug?: string): string {
  return join(projectRoot, CHANGE_CURRENT, changeId, auditRelPath(stage, slug));
}

export function catalogIdsForStage(stage: string): string[] {
  if (!(EVIDENCE_STAGES as readonly string[]).includes(stage)) return [];
  return evidenceForStage(stage as EvidenceStage).map((item) => item.id);
}

export function evaluateAuditDoc(
  doc: AuditDoc | null | undefined,
  expected: { stage: string; catalogIds: string[]; blockAt: string; slug?: string },
): AuditGateResult {
  const reasons: string[] = [];
  if (!doc) {
    return { ok: false, reasons: ['audit.yaml is missing or empty'] };
  }
  for (const field of ['stage', 'blockAt', 'catalogIds', 'ranIds', 'openBlocking', 'ledgered', 'resolved', 'unrecorded'] as const) {
    if (doc[field] === undefined || doc[field] === null) {
      reasons.push(`missing field ${field}`);
    }
  }
  if (doc.stage && doc.stage !== expected.stage) {
    reasons.push(`stage ${doc.stage} != ${expected.stage}`);
  }
  if (expected.slug && doc.slug && doc.slug !== expected.slug) {
    reasons.push(`slug ${doc.slug} != ${expected.slug}`);
  }
  if (doc.blockAt && doc.blockAt !== expected.blockAt) {
    reasons.push(`blockAt ${doc.blockAt} != config ${expected.blockAt}`);
  }
  if (!sortedEqual(doc.catalogIds, expected.catalogIds)) {
    reasons.push('catalogIds must match the stage evidence list');
  }
  if (!sortedEqual(doc.ranIds, expected.catalogIds)) {
    reasons.push('ranIds must equal catalogIds');
  }
  if ((doc.openBlocking ?? []).length > 0) {
    reasons.push(`openBlocking: ${(doc.openBlocking ?? []).join(', ')}`);
  }
  if ((doc.unrecorded ?? []).length > 0) {
    reasons.push(`unrecorded: ${(doc.unrecorded ?? []).join(', ')}`);
  }
  return reasons.length === 0 ? { ok: true } : { ok: false, reasons };
}

export function loadAuditDoc(path: string): AuditDoc | null {
  if (!existsSync(path)) return null;
  const loaded = yaml.load(readFileSync(path, 'utf-8'));
  if (!loaded || typeof loaded !== 'object') return null;
  return loaded as AuditDoc;
}

export function checkDoneGate(projectRoot: string, input: DoneGateInput): AuditGateResult {
  const state = loadProjectState(projectRoot);
  const changeId = state['active-change']?.changeId;
  if (!changeId) {
    return { ok: false, reasons: ['active-change.changeId is required to record audit evidence'] };
  }
  const catalogIds = catalogIdsForStage(input.stage);
  if (catalogIds.length === 0) {
    return { ok: false, reasons: [`workflow ${input.stage} has no evidence catalog`] };
  }
  const path = auditAbsPath(projectRoot, changeId, input.stage, input.slug);
  const doc = loadAuditDoc(path);
  if (!doc) {
    return { ok: false, reasons: [`missing ${auditRelPath(input.stage, input.slug)}`] };
  }
  return evaluateAuditDoc(doc, {
    stage: input.stage,
    slug: input.slug,
    catalogIds,
    blockAt: readVerifyBlockAt(projectRoot),
  });
}

export function formatGateFailure(result: AuditGateFail): string {
  return ['audit gate refused done:', ...result.reasons.map((line) => `- ${line}`)].join('\n');
}

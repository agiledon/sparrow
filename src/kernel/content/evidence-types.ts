export const AXES = ['completeness', 'consistency', 'correctness'] as const;
export type EvidenceAxis = (typeof AXES)[number];

export const PROBE_KINDS = [
  'files-exist',
  'set-equal',
  'set-subset',
  'count-equal',
  'acyclic',
  'regex',
  'enum',
  'command',
  'schema-diff',
  'import-graph',
  'lockfile-diff',
  'dom',
] as const;
export type ProbeKind = (typeof PROBE_KINDS)[number];

export const SEVERITY_LEVELS = ['DEBUG', 'INFO', 'WARN', 'ERROR', 'FATAL'] as const;
export type SeverityLevel = (typeof SEVERITY_LEVELS)[number];

export const EVIDENCE_STAGES = [
  'requirement',
  'architecture',
  'design',
  'model',
  'plan',
  'apply',
  'verify',
  'archive',
] as const;
export type EvidenceStage = (typeof EVIDENCE_STAGES)[number];

export interface EvidenceProbe {
  kind: ProbeKind;
  spec: string;
  replay: string;
}

export interface EvidenceDefinition {
  id: string;
  stage: EvidenceStage;
  category: string;
  axes: EvidenceAxis[];
  claim: string;
  probe: EvidenceProbe;
  upstream: string[];
  severity: SeverityLevel;
  when?: string;
}

export const MECHANICAL_PROBE_KINDS: readonly ProbeKind[] = ['files-exist', 'set-equal', 'count-equal'];

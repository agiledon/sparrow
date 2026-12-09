import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import yaml from 'js-yaml';
import { MECHANICAL_PROBE_KINDS, type EvidenceDefinition } from '../content/evidence-types.js';

export interface ProbeRunRequest {
  id: string;
  definition: EvidenceDefinition;
  workspace: string;
  slug?: string;
}

export interface ProbeRunResult {
  id: string;
  implemented: boolean;
  pass: boolean;
  observed: string;
}

interface FilesExistSpec {
  paths?: string[];
  globs?: string[];
  skipIfMissing?: string[];
}

interface FilePairSpec {
  leftFile?: string;
  rightFile?: string;
  left?: string[];
  right?: string[];
  skipIfMissing?: string[];
}

interface CountEqualSpec {
  file?: string;
  count?: number;
  skipIfMissing?: string[];
}

function parseSpec<T>(raw: string): T {
  const loaded = yaml.load(raw);
  if (loaded && typeof loaded === 'object') return loaded as T;
  return {} as T;
}

function walkFiles(dir: string, prefix = ''): string[] {
  if (!existsSync(dir) || !statSync(dir).isDirectory()) return [];
  const out: string[] = [];
  for (const name of readdirSync(dir)) {
    const rel = prefix ? `${prefix}/${name}` : name;
    const full = join(dir, name);
    if (statSync(full).isDirectory()) out.push(...walkFiles(full, rel));
    else out.push(rel);
  }
  return out;
}

function globToRegExp(pattern: string): RegExp {
  const escaped = pattern.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*\*/g, '::DS::').replace(/\*/g, '[^/]*').replace(/::DS::/g, '.*');
  return new RegExp(`^${escaped}$`);
}

function missingSkip(workspace: string, skipIfMissing?: string[]): boolean {
  if (!skipIfMissing?.length) return false;
  return skipIfMissing.every((rel) => !existsSync(join(workspace, rel)));
}

function loadJsonArray(workspace: string, rel: string): string[] {
  const path = join(workspace, rel);
  const raw = JSON.parse(readFileSync(path, 'utf-8')) as unknown;
  if (!Array.isArray(raw)) {
    throw new Error(`${rel} is not a JSON array`);
  }
  return raw.map((item) => String(item)).sort();
}

function runFilesExist(workspace: string, spec: FilesExistSpec): ProbeRunResult {
  if (missingSkip(workspace, spec.skipIfMissing)) {
    return { id: '', implemented: true, pass: true, observed: 'skipped: precondition files missing' };
  }
  const missing: string[] = [];
  for (const rel of spec.paths ?? []) {
    if (!existsSync(join(workspace, rel))) missing.push(rel);
  }
  const files = walkFiles(workspace);
  for (const pattern of spec.globs ?? []) {
    const re = globToRegExp(pattern);
    if (!files.some((file) => re.test(file))) missing.push(pattern);
  }
  return {
    id: '',
    implemented: true,
    pass: missing.length === 0,
    observed: missing.length === 0 ? 'all paths present' : `missing: ${missing.join(', ')}`,
  };
}

function runSetEqual(workspace: string, spec: FilePairSpec): ProbeRunResult {
  if (missingSkip(workspace, spec.skipIfMissing)) {
    return { id: '', implemented: true, pass: true, observed: 'skipped: precondition files missing' };
  }
  const left = spec.leftFile ? loadJsonArray(workspace, spec.leftFile) : [...(spec.left ?? [])].sort();
  const right = spec.rightFile ? loadJsonArray(workspace, spec.rightFile) : [...(spec.right ?? [])].sort();
  const pass = JSON.stringify(left) === JSON.stringify(right);
  return {
    id: '',
    implemented: true,
    pass,
    observed: pass ? 'sets equal' : `left=${JSON.stringify(left)} right=${JSON.stringify(right)}`,
  };
}

function runCountEqual(workspace: string, spec: CountEqualSpec): ProbeRunResult {
  if (missingSkip(workspace, spec.skipIfMissing)) {
    return { id: '', implemented: true, pass: true, observed: 'skipped: precondition files missing' };
  }
  let actual: number;
  if (spec.file) {
    actual = loadJsonArray(workspace, spec.file).length;
  } else {
    return { id: '', implemented: true, pass: false, observed: 'count-equal requires file or count' };
  }
  const expected = spec.count ?? NaN;
  const pass = actual === expected;
  return {
    id: '',
    implemented: true,
    pass,
    observed: pass ? `count=${actual}` : `actual=${actual} expected=${expected}`,
  };
}

export function runProbe(request: ProbeRunRequest): ProbeRunResult {
  const { definition, workspace, id, slug } = request;
  const spec = slug ? definition.probe.spec.replaceAll('{slug}', slug) : definition.probe.spec;
  const kind = definition.probe.kind;
  if (!(MECHANICAL_PROBE_KINDS as readonly string[]).includes(kind)) {
    return {
      id,
      implemented: false,
      pass: false,
      observed: `probe kind ${kind} is not mechanical; observe per spec: ${spec.trim()}`,
    };
  }
  let result: ProbeRunResult;
  if (kind === 'files-exist') {
    result = runFilesExist(workspace, parseSpec<FilesExistSpec>(spec));
  } else if (kind === 'set-equal') {
    result = runSetEqual(workspace, parseSpec<FilePairSpec>(spec));
  } else {
    result = runCountEqual(workspace, parseSpec<CountEqualSpec>(spec));
  }
  return { ...result, id };
}

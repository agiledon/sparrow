/**
 * Project tool config: .sparrow/sparrow-config.json (formerly sparrow.json).
 */

import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { CONFIG_FILE, LEGACY_CONFIG_FILE, SPARROW_DIR } from './spec-paths.js';
import { SEVERITY_LEVELS, type SeverityLevel } from '../content/evidence-types.js';

export const DEFAULT_BLOCK_AT: SeverityLevel = 'ERROR';

export function parseBlockAt(raw: unknown): SeverityLevel {
  if (typeof raw === 'string' && (SEVERITY_LEVELS as readonly string[]).includes(raw)) {
    return raw as SeverityLevel;
  }
  return DEFAULT_BLOCK_AT;
}

export function severityRank(level: SeverityLevel): number {
  return SEVERITY_LEVELS.indexOf(level);
}

export function isBlockingSeverity(severity: SeverityLevel, blockAt: SeverityLevel): boolean {
  return severityRank(severity) >= severityRank(blockAt);
}

export function readVerifyBlockAt(projectRoot: string): SeverityLevel {
  const config = readProjectConfig(projectRoot);
  const verify =
    config.verify && typeof config.verify === 'object'
      ? (config.verify as Record<string, unknown>)
      : {};
  return parseBlockAt(verify.blockAt);
}

export function configAbsPath(projectRoot: string): string {
  return join(projectRoot, CONFIG_FILE);
}

export function readProjectConfig(projectRoot: string): Record<string, unknown> {
  const current = join(projectRoot, CONFIG_FILE);
  const legacy = join(projectRoot, LEGACY_CONFIG_FILE);
  if (existsSync(current)) {
    return JSON.parse(readFileSync(current, 'utf-8')) as Record<string, unknown>;
  }
  if (existsSync(legacy)) {
    return JSON.parse(readFileSync(legacy, 'utf-8')) as Record<string, unknown>;
  }
  return {};
}

export function writeProjectConfig(projectRoot: string, config: Record<string, unknown>): string {
  const dest = join(projectRoot, CONFIG_FILE);
  mkdirSync(dirname(dest), { recursive: true });
  writeFileSync(dest, JSON.stringify(config, null, 2) + '\n', 'utf-8');
  const legacy = join(projectRoot, LEGACY_CONFIG_FILE);
  if (existsSync(legacy)) {
    rmSync(legacy, { force: true });
  }
  return dest;
}

export { SPARROW_DIR };

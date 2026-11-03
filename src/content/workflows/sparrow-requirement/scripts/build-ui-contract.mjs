#!/usr/bin/env node
/**
 * Build the machine-checkable UI contract from prototype HTML.
 *
 *   node <skill>/scripts/build-ui-contract.mjs [--ui-dir <dir>] [--check]
 *
 * Run with cwd = project root. The default ui-dir is the unique
 * docs/sparrow/change/current/{changeId}/requirement/ui directory.
 *
 * Prototypes use these annotations:
 *   <main data-page="value-stream">
 *   <section data-region="insight" data-role="header">
 *   <div data-region="canvas" data-role="canvas" data-component="ValueStreamCanvas">
 *   <button data-action="save" data-cta="primary">保存</button>
 *
 * A prototype with no data-region annotation is rejected: downstream apply
 * cannot prove fidelity against an unannotated page.
 */
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const VOID_TAGS = new Set([
  'area',
  'base',
  'br',
  'col',
  'embed',
  'hr',
  'img',
  'input',
  'link',
  'meta',
  'param',
  'source',
  'track',
  'wbr'
]);
const ACTION_TAGS = new Set(['button', 'a', 'input', 'select', 'textarea', 'summary']);

function fail(message) {
  process.stderr.write(`${message}\n`);
  process.exit(1);
}

function parseArgs(argv) {
  const args = { uiDir: null, check: false };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--ui-dir') {
      args.uiDir = argv[++i];
    } else if (arg === '--check') {
      args.check = true;
    } else if (arg === '--help' || arg === '-h') {
      process.stdout.write('Usage: build-ui-contract.mjs [--ui-dir <dir>] [--check]\n');
      process.exit(0);
    } else {
      fail(`Unknown argument: ${arg}`);
    }
  }
  if (args.uiDir && !existsSync(args.uiDir)) {
    fail(`ui-dir not found: ${args.uiDir}`);
  }
  return args;
}

function detectUiDir() {
  const current = join('docs', 'sparrow', 'change', 'current');
  if (!existsSync(current)) return null;
  const candidates = readdirSync(current)
    .map((name) => join(current, name, 'requirement', 'ui'))
    .filter((dir) => existsSync(join(dir, 'prototypes')));
  return candidates.length === 1 ? candidates[0] : null;
}

function isSelfClosing(raw) {
  return /\/\s*>$/.test(raw);
}

function parseTag(raw) {
  const body = raw.replace(/^<\s*\/?\s*/, '').replace(/\/?\s*>$/, '');
  const nameMatch = body.match(/^([A-Za-z][\w:-]*)/);
  const name = nameMatch ? nameMatch[1].toLowerCase() : '';
  const rest = nameMatch ? body.slice(nameMatch[0].length) : body;
  const attrs = {};
  const re = /([:@\w-]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g;
  let match;
  while ((match = re.exec(rest))) {
    const key = match[1].toLowerCase();
    const value = match[2] ?? match[3] ?? match[4] ?? '';
    attrs[key] = value;
  }
  return { name, attrs };
}

function scanTags(html) {
  const tokens = [];
  let index = 0;
  while (index < html.length) {
    const start = html.indexOf('<', index);
    if (start === -1) break;
    if (html.startsWith('<!--', start)) {
      const end = html.indexOf('-->', start + 4);
      index = end === -1 ? html.length : end + 3;
      continue;
    }
    if (html.startsWith('<!', start) || html.startsWith('<?', start)) {
      const end = html.indexOf('>', start + 2);
      index = end === -1 ? html.length : end + 1;
      continue;
    }

    let cursor = start + 1;
    let quote = null;
    for (; cursor < html.length; cursor += 1) {
      const char = html[cursor];
      if (quote) {
        if (char === quote) quote = null;
      } else if (char === '"' || char === "'") {
        quote = char;
      } else if (char === '>') {
        break;
      }
    }
    if (cursor >= html.length) break;

    const raw = html.slice(start, cursor + 1);
    const closing = /^<\s*\//.test(raw);
    const parsed = parseTag(raw);
    tokens.push({
      raw,
      start,
      end: cursor + 1,
      closing,
      selfClosing: isSelfClosing(raw),
      ...parsed
    });
    index = cursor + 1;
  }
  return tokens;
}

function tagText(html, tokens, index) {
  const token = tokens[index];
  let depth = 0;
  let text = '';
  let previousEnd = token.end;
  for (let cursor = index + 1; cursor < tokens.length; cursor += 1) {
    const current = tokens[cursor];
    if (current.closing && current.name === token.name) {
      if (depth === 0) {
        text += html.slice(previousEnd, current.start);
        break;
      }
      depth -= 1;
    } else if (
      !current.closing &&
      current.name === token.name &&
      !current.selfClosing &&
      !VOID_TAGS.has(current.name)
    ) {
      depth += 1;
    }
    text += html.slice(previousEnd, current.start);
    previousEnd = current.end;
  }
  return text.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
}

function pageTitle(html, fallback) {
  const title = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1];
  const heading = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i)?.[1];
  const value = (title || heading || fallback || '').replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
  return value || fallback;
}

function parsePage(fileName, html) {
  const tokens = scanTags(html);
  const stack = [];
  const regions = [];
  const actions = [];
  let pageId = fileName.replace(/\.html$/i, '');

  for (let index = 0; index < tokens.length; index += 1) {
    const token = tokens[index];
    if (token.closing) {
      for (let cursor = stack.length - 1; cursor >= 0; cursor -= 1) {
        if (stack[cursor].name === token.name) {
          stack.length = cursor;
          break;
        }
      }
      continue;
    }

    const parentRegion = [...stack].reverse().find((entry) => entry.regionId)?.regionId ?? null;
    const ownRegion = token.attrs['data-region'] ?? null;
    if (token.attrs['data-page']) pageId = token.attrs['data-page'];
    if (ownRegion) {
      const classes = (token.attrs.class ?? '').split(/\s+/).filter(Boolean);
      const role = token.attrs['data-role'] ?? (classes.includes('stepper') ? 'stepper' : null);
      regions.push({
        id: ownRegion,
        tag: token.name,
        role,
        selector: `[data-region="${ownRegion}"]`,
        required: token.attrs['data-required'] !== 'false' && token.attrs['data-optional'] !== 'true',
        component: token.attrs['data-component'] ?? null,
        classes,
        parent: parentRegion
      });
    }

    const isAction =
      ACTION_TAGS.has(token.name) &&
      (token.attrs['data-action'] || token.attrs['data-fill-target'] || token.attrs['data-cta']);
    if (isAction) {
      const actionId = token.attrs['data-action'] ?? token.attrs['data-cta'] ?? token.attrs['data-fill-target'];
      actions.push({
        id: actionId,
        tag: token.name,
        label: token.attrs['data-label'] || tagText(html, tokens, index),
        action: token.attrs['data-action'] ?? null,
        cta: token.attrs['data-cta'] ?? null,
        placement: ownRegion ?? parentRegion,
        target: token.attrs['data-fill-target'] ?? null
      });
    }

    if (!VOID_TAGS.has(token.name) && !token.selfClosing) {
      stack.push({ name: token.name, regionId: ownRegion ?? parentRegion });
    }
  }

  const stepperRegions = regions.filter(
    (region) => region.role === 'stepper' || region.classes.includes('stepper')
  );
  return {
    slug: pageId,
    title: pageTitle(html, pageId),
    prototype: fileName,
    prototypeHash: createHash('sha256').update(html).digest('hex'),
    stepper: {
      present: stepperRegions.length > 0,
      regions: stepperRegions.map((region) => region.id)
    },
    regions: regions.map(({ classes, ...region }) => region),
    actions
  };
}

function yamlString(value) {
  return value === null || value === undefined ? 'null' : JSON.stringify(value);
}

function renderContract(pages) {
  const lines = [
    '# Auto-generated by build-ui-contract.mjs from prototype HTML — do not edit by hand.',
    '# Regenerate whenever a prototype changes. Downstream stages compare against this file.',
    'version: 1',
    'pages:'
  ];
  for (const page of pages) {
    lines.push(`  - slug: ${yamlString(page.slug)}`);
    lines.push(`    title: ${yamlString(page.title)}`);
    lines.push(`    prototype: ${yamlString(page.prototype)}`);
    lines.push(`    prototypeHash: ${yamlString(page.prototypeHash)}`);
    lines.push('    stepper:');
    lines.push(`      present: ${page.stepper.present}`);
    if (page.stepper.regions.length === 0) {
      lines.push('      regions: []');
    } else {
      lines.push('      regions:');
      for (const id of page.stepper.regions) lines.push(`        - ${yamlString(id)}`);
    }
    if (page.regions.length === 0) {
      lines.push('    regions: []');
    } else {
      lines.push('    regions:');
      for (const region of page.regions) {
        lines.push(`      - id: ${yamlString(region.id)}`);
        lines.push(`        tag: ${yamlString(region.tag)}`);
        lines.push(`        role: ${yamlString(region.role)}`);
        lines.push(`        selector: ${yamlString(region.selector)}`);
        lines.push(`        required: ${region.required}`);
        lines.push(`        component: ${yamlString(region.component)}`);
        lines.push(`        parent: ${yamlString(region.parent)}`);
      }
    }
    if (page.actions.length === 0) {
      lines.push('    actions: []');
    } else {
      lines.push('    actions:');
      for (const action of page.actions) {
        lines.push(`      - id: ${yamlString(action.id)}`);
        lines.push(`        label: ${yamlString(action.label)}`);
        lines.push(`        action: ${yamlString(action.action)}`);
        lines.push(`        cta: ${yamlString(action.cta)}`);
        lines.push(`        placement: ${yamlString(action.placement)}`);
      }
    }
  }
  return `${lines.join('\n')}\n`;
}

const args = parseArgs(process.argv.slice(2));
const uiDir = args.uiDir ?? detectUiDir();
if (!uiDir) {
  fail('Cannot locate requirement/ui. Pass --ui-dir <dir>.');
}
const prototypeDir = join(uiDir, 'prototypes');
if (!existsSync(prototypeDir)) {
  fail(`Missing prototypes directory: ${prototypeDir}`);
}

const files = readdirSync(prototypeDir)
  .filter((name) => name.endsWith('.html') && name !== 'index.html')
  .sort();
if (files.length === 0) {
  fail(`No prototype pages found in ${prototypeDir}`);
}

const pages = [];
const invalid = [];
for (const file of files) {
  const full = join(prototypeDir, file);
  if (!statSync(full).isFile()) continue;
  const page = parsePage(file, readFileSync(full, 'utf8'));
  if (page.regions.length === 0) {
    invalid.push(file);
  }
  pages.push(page);
}

if (invalid.length > 0) {
  fail(
    `Prototype pages missing data-region annotations: ${invalid.join(', ')}. ` +
      'Annotate each page with data-region before generating the UI contract.'
  );
}

const contract = renderContract(pages);
if (!args.check) {
  writeFileSync(join(uiDir, 'ui-contract.yaml'), contract, 'utf8');
  process.stdout.write(`Wrote ${join(uiDir, 'ui-contract.yaml')} (${pages.length} pages)\n`);
} else {
  process.stdout.write(`UI contract valid (${pages.length} pages)\n`);
}

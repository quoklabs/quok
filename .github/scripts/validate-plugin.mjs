#!/usr/bin/env node
/**
 * Validates the Quok plugin bundle, cross-directory policy rules, and tool coverage
 * against the live Quok MCP catalog (https://api.getquok.com/mcp/tools.json).
 *
 * Zero external dependencies so the plugin root never needs a package.json or lockfile.
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const ROOT = resolve(import.meta.dirname, '..', '..');
const CATALOG_URL = process.env.QUOK_MCP_CATALOG_URL ?? 'https://api.getquok.com/mcp/tools.json';

// Tools intentionally kept out of user-facing skills (self-contained single-shot tools).
const INTENTIONALLY_UNCOVERED = new Set([
  'create_family_invite_link',
  'report_feedback',
]);

// Tools live on authenticated sessions when rollout flags open, not yet in public /mcp/tools.json.
const GATED_TOOLS = new Set([
  'read_family_wall',
  'post_family_wall_message',
  'edit_family_wall_message',
  'remove_family_wall_message',
  'pin_family_wall_message',
  'unpin_family_wall_message',
  'get_family_weather',
]);

// Non-tool snake_case tokens that legitimately appear in backticks inside SKILL.md files.
const NON_TOOL_TOKENS = new Set([
  'pin_limit',
  'stale_version',
]);

// Same positive-scope patterns enforced by family_planner's mcp.directory-readiness.test.ts.
const ROUTING_PATTERNS = [
  /google calendar/i,
  /\bnot a personal\b/i,
  /another .*connector/i,
  /\bdo not use\b/i,
  /\binstead of\b/i,
  /\boffer it when\b/i,
];

const README_FORBIDDEN_PATTERNS = [
  { label: 'shell/install command', regex: /\b(?:npx|npm install|pnpm|yarn|brew install|curl)\b/i },
  { label: 'config filename', regex: /(?:\.mcp\.json|plugin\.json|claude_desktop_config)/i },
];

const PROVIDER_NAMES = [/\bClaude\b/, /\bChatGPT\b/, /\bOpenAI\b/, /\bCodex\b/];

const errors = [];
const warnings = [];

function fail(msg) {
  errors.push(msg);
}

function warn(msg) {
  warnings.push(msg);
}

function readJson(relPath) {
  const full = join(ROOT, relPath);
  if (!existsSync(full)) {
    fail(`Missing required file: ${relPath}`);
    return null;
  }
  try {
    return JSON.parse(readFileSync(full, 'utf8'));
  } catch (err) {
    fail(`Invalid JSON in ${relPath}: ${err.message}`);
    return null;
  }
}

function parseFrontmatter(content, relPath) {
  const match = content.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
  if (!match) {
    fail(`${relPath}: missing or malformed YAML frontmatter`);
    return null;
  }
  const fields = {};
  for (const line of match[1].split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    const sep = trimmed.indexOf(':');
    if (sep === -1) {
      fail(`${relPath}: invalid frontmatter line "${trimmed}"`);
      continue;
    }
    const key = trimmed.slice(0, sep).trim();
    const val = trimmed.slice(sep + 1).trim();
    fields[key] = val.replace(/^["']|["']$/g, '');
  }
  return { fields, body: match[2] };
}

// 1. Manifest & MCP config
const manifest = readJson('.claude-plugin/plugin.json');
if (manifest) {
  if (manifest.name !== 'quok') fail('.claude-plugin/plugin.json: name must be "quok"');
  if (!/^\d+\.\d+\.\d+$/.test(manifest.version ?? '')) {
    fail(`.claude-plugin/plugin.json: version "${manifest.version}" must be semver (X.Y.Z)`);
  }
  if (!manifest.description || manifest.description.length < 20) {
    fail('.claude-plugin/plugin.json: description is missing or too short');
  }
  if (!manifest.icon || !existsSync(join(ROOT, manifest.icon))) {
    fail(`.claude-plugin/plugin.json: icon file missing (${manifest.icon})`);
  }
}

const mcpConfig = readJson('.mcp.json');
if (mcpConfig) {
  const quok = mcpConfig.mcpServers?.quok;
  if (!quok || quok.type !== 'http' || quok.url !== 'https://api.getquok.com/mcp') {
    fail('.mcp.json: mcpServers.quok must have type "http" and url "https://api.getquok.com/mcp"');
  }
}

if (!existsSync(join(ROOT, 'LICENSE'))) {
  fail('Missing LICENSE file');
}

// 2. README checks (Anthropic directory policy)
const readmePath = join(ROOT, 'README.md');
if (!existsSync(readmePath)) {
  fail('Missing README.md');
} else {
  const readme = readFileSync(readmePath, 'utf8');
  const withoutCodeBlocks = readme.replace(/```[\s\S]*?```/g, '');
  const wordCount = withoutCodeBlocks.trim().split(/\s+/).filter(Boolean).length;
  if (wordCount < 40) {
    fail(`README.md has only ${wordCount} words outside code blocks (minimum 40)`);
  }
  for (const pattern of ROUTING_PATTERNS) {
    if (pattern.test(readme)) {
      fail(`README.md matches forbidden routing pattern ${pattern}`);
    }
  }
  for (const { label, regex } of README_FORBIDDEN_PATTERNS) {
    if (regex.test(readme)) {
      fail(`README.md contains forbidden ${label} matching ${regex}`);
    }
  }
}

// 3. Skills structure, policy checks, and tool extraction
const skillsDir = join(ROOT, 'skills');
const skillFolders = existsSync(skillsDir)
  ? readdirSync(skillsDir, { withFileTypes: true })
      .filter((d) => d.isDirectory())
      .map((d) => d.name)
      .sort()
  : [];

if (skillFolders.length === 0) {
  fail('No skill folders found under skills/');
}

const referencedTools = new Map(); // toolName -> Set<skillName>

for (const folder of skillFolders) {
  const skillRel = `skills/${folder}/SKILL.md`;
  const skillFull = join(ROOT, skillRel);
  if (!existsSync(skillFull)) {
    fail(`Missing ${skillRel}`);
    continue;
  }

  const content = readFileSync(skillFull, 'utf8');
  const parsed = parseFrontmatter(content, skillRel);
  if (parsed) {
    if (parsed.fields.name !== folder) {
      fail(`${skillRel}: frontmatter name "${parsed.fields.name}" does not match folder "${folder}"`);
    }
    if (!parsed.fields.description || parsed.fields.description.length < 20) {
      fail(`${skillRel}: frontmatter description is missing or too short`);
    }
    if (parsed.fields.description?.includes('---')) {
      fail(`${skillRel}: frontmatter description must not contain "---"`);
    }
  }

  for (const pattern of ROUTING_PATTERNS) {
    if (pattern.test(content)) {
      fail(`${skillRel}: matches forbidden routing pattern ${pattern}`);
    }
  }
  for (const pattern of PROVIDER_NAMES) {
    if (pattern.test(content)) {
      fail(`${skillRel}: contains provider-specific reference ${pattern}; keep SKILL.md provider-neutral`);
    }
  }

  const openaiYamlRel = `skills/${folder}/agents/openai.yaml`;
  const openaiYamlFull = join(ROOT, openaiYamlRel);
  if (!existsSync(openaiYamlFull)) {
    fail(`Missing ${openaiYamlRel}`);
  } else {
    const yaml = readFileSync(openaiYamlFull, 'utf8');
    if (!yaml.includes('https://api.getquok.com/mcp')) {
      fail(`${openaiYamlRel}: must reference https://api.getquok.com/mcp`);
    }
    if (!yaml.includes(`$${folder}`)) {
      fail(`${openaiYamlRel}: default_prompt should invoke $${folder}`);
    }
  }

  // Extract snake_case tokens in backticks (MCP tool names).
  for (const match of content.matchAll(/`([a-z][a-z0-9]*(?:_[a-z0-9]+)+)`/g)) {
    const token = match[1];
    if (NON_TOOL_TOKENS.has(token)) continue;
    if (!referencedTools.has(token)) referencedTools.set(token, new Set());
    referencedTools.get(token).add(folder);
  }
}

// 4. Live MCP tool catalog coverage check
async function loadCatalog() {
  const catalogArgIndex = process.argv.indexOf('--catalog');
  if (catalogArgIndex !== -1 && process.argv[catalogArgIndex + 1]) {
    return JSON.parse(readFileSync(resolve(process.argv[catalogArgIndex + 1]), 'utf8'));
  }
  const res = await fetch(CATALOG_URL, { headers: { Accept: 'application/json' } });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} fetching ${CATALOG_URL}`);
  }
  return res.json();
}

try {
  const catalog = await loadCatalog();
  const liveTools = new Set((catalog.tools ?? []).map((t) => t.name));
  if (liveTools.size === 0) {
    fail(`Catalog from ${CATALOG_URL} returned 0 tools`);
  } else {
    for (const tool of liveTools) {
      if (!referencedTools.has(tool) && !INTENTIONALLY_UNCOVERED.has(tool)) {
        fail(`Live MCP tool "${tool}" is not referenced by any skill and not in INTENTIONALLY_UNCOVERED`);
      }
      if (GATED_TOOLS.has(tool)) {
        warn(`Tool "${tool}" is now in public /mcp/tools.json — remove it from GATED_TOOLS`);
      }
    }

    for (const [tool, skills] of referencedTools.entries()) {
      if (!liveTools.has(tool) && !GATED_TOOLS.has(tool)) {
        fail(`Skill(s) [${[...skills].join(', ')}] reference unknown MCP tool "${tool}"`);
      }
    }
  }
} catch (err) {
  fail(`Could not validate against MCP catalog (${CATALOG_URL}): ${err.message}`);
}

for (const w of warnings) {
  console.warn(`WARN: ${w}`);
}

if (errors.length > 0) {
  console.error(`Plugin validation failed with ${errors.length} error(s):`);
  for (const e of errors) {
    console.error(`  - ${e}`);
  }
  process.exit(1);
}

console.log(
  `OK: validated ${skillFolders.length} skills (${skillFolders.join(', ')}), ` +
    `${referencedTools.size} referenced tools, README, and manifests.`,
);

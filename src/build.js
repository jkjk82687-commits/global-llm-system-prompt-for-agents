#!/usr/bin/env node
/**
 * Global LLM System Prompt for Agents (Claude Fable 5) — Build Script
 *
 * Assembles a complete system prompt from modular core sections
 * and a model-specific configuration file. Supports three prompt tiers
 * (full, standard, lite) and auto-detection of model capabilities.
 *
 * Usage:
 *   node src/build.js                              Build default config (full tier)
 *   node src/build.js --config glm                 Build specific config (full tier)
 *   node src/build.js --config glm --tier standard Build with specific tier
 *   node src/build.js --auto glm-4-plus            Auto-detect model, pick best tier
 *   node src/build.js --all                        Build all configs (full tier)
 *   node src/build.js --all-tiers                  Build all configs × all tiers
 *   node src/build.js --list                       List available configs
 *   node src/build.js --list-models                List registered models
 */

const fs = require('fs');
const path = require('path');
const { autoDetect, getTierInfo, listModels, TIER_INFO } = require('./model-registry');

// ─── Paths ───────────────────────────────────────────────────────────────────

const ROOT = path.resolve(__dirname, '..');
const CORE_DIR = path.join(ROOT, 'src', 'core');
const CONFIGS_DIR = path.join(ROOT, 'configs');
const OUTPUT_DIR = path.join(ROOT, 'dist');

// Section order — defines the structure of the assembled prompt
const SECTION_ORDER = [
  'identity',
  'behavior',
  'safety',
  'search',
  'copyright',
  'computer_use',
  'coding_agent',
  'tool_use'
];

// Section file mapping for each tier
const SECTION_FILES = {
  full: {
    identity: 'identity.md',
    behavior: 'behavior.md',
    safety: 'safety.md',
    search: 'search.md',
    copyright: 'copyright.md',
    computer_use: 'computer_use.md',
    coding_agent: 'coding_agent.md',
    tool_use: 'tool_use.md'
  },
  standard: {
    identity: 'standard/identity.md',
    behavior: 'standard/behavior.md',
    safety: 'standard/safety.md',
    search: 'standard/search.md',
    copyright: null,
    computer_use: null,
    coding_agent: 'standard/coding_agent.md',
    tool_use: 'standard/tool_use.md'
  },
  lite: {
    identity: 'lite/identity.md',
    behavior: null,
    safety: 'lite/safety.md',
    search: null,
    copyright: null,
    computer_use: null,
    coding_agent: 'lite/coding_agent.md',
    tool_use: null
  }
};

// Sections included per tier
const TIER_SECTIONS = {
  full: TIER_INFO.full.sections,
  standard: TIER_INFO.standard.sections,
  lite: TIER_INFO.lite.sections
};

// ─── Helpers ─────────────────────────────────────────────────────────────────

function readCoreSection(sectionName, tier = 'full') {
  const tierFiles = SECTION_FILES[tier] || SECTION_FILES.full;
  const relativePath = tierFiles[sectionName];
  
  if (!relativePath) {
    throw new Error(`Section "${sectionName}" not available in tier "${tier}"`);
  }
  
  const filePath = path.join(CORE_DIR, relativePath);
  if (!fs.existsSync(filePath)) {
    throw new Error(`Core section file not found: ${filePath}`);
  }
  return fs.readFileSync(filePath, 'utf8');
}

function loadConfig(configName) {
  const configPath = path.join(CONFIGS_DIR, `${configName}.json`);
  if (!fs.existsSync(configPath)) {
    throw new Error(`Config not found: ${configName}\nAvailable: ${listConfigs().join(', ')}`);
  }
  return JSON.parse(fs.readFileSync(configPath, 'utf8'));
}

function listConfigs() {
  return fs.readdirSync(CONFIGS_DIR)
    .filter(f => f.endsWith('.json'))
    .map(f => f.replace('.json', ''))
    .sort();
}

function applyOverrides(content, config) {
  if (!config.overrides) return content;
  let result = content;
  if (config.overrides.search_tool) {
    result = result.replace(
      /Use available web search tools for current information\./g,
      config.overrides.search_tool
    );
  }
  return result;
}

function buildToolFormatSection(config) {
  const tf = config.tool_format;
  let section = `## Tool Format (${config.label})\n\n`;
  section += `**Type**: ${tf.type}\n\n`;
  section += `**Function Calling**: ${tf.function_call_syntax}\n\n`;
  section += `**Parameter Format**: ${tf.parameter_format}\n\n`;
  section += `**Multi-Tool**: ${tf.multi_tool}\n`;
  
  if (config.api_notes) {
    const api = config.api_notes;
    section += `\n### API Notes\n\n`;
    if (api.endpoint) section += `- **Endpoint**: ${api.endpoint}\n`;
    if (api.model_strings) section += `- **Model strings**: ${api.model_strings.join(', ')}\n`;
    if (api.function_calling) section += `- **Function calling**: ${api.function_calling}\n`;
    if (api.streaming) section += `- **Streaming**: ${api.streaming}\n`;
    if (api.temperature) section += `- **Temperature**: ${api.temperature}\n`;
    if (api.note) section += `- **Note**: ${api.note}\n`;
  }
  return section;
}

function buildFeaturesSection(config) {
  if (!config.features) return '';
  const features = config.features;
  const enabled = Object.entries(features)
    .filter(([, v]) => v === true)
    .map(([k]) => k);
  if (enabled.length === 0) return '';
  let section = `## Available Features\n\n`;
  section += `The following features are enabled for this configuration:\n\n`;
  for (const feat of enabled) {
    section += `- **${feat}**: Enabled\n`;
  }
  if (features.max_context_tokens) {
    section += `- **Max context tokens**: ${features.max_context_tokens.toLocaleString()}\n`;
  }
  return section;
}

function buildOverridesSection(config) {
  if (!config.overrides) return '';
  const overrides = config.overrides;
  let section = `## Model-Specific Instructions (${config.label})\n\n`;
  for (const [key, value] of Object.entries(overrides)) {
    if (key === 'search_tool') continue;
    const label = key.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
    section += `### ${label}\n\n${value}\n\n`;
  }
  return section;
}

// ─── Build Prompt ────────────────────────────────────────────────────────────

function buildPrompt(config, tier = 'full') {
  const parts = [];
  const tierInfo = getTierInfo(tier);
  const tierSections = TIER_SECTIONS[tier] || TIER_SECTIONS.full;
  
  // Header
  parts.push(`# Global LLM System Prompt for Agents — ${config.label}`);
  parts.push('');
  parts.push(`> Generated by Global LLM System Prompt for Agents (Claude Fable 5) v1.0.0`);
  parts.push(`> Model family: ${config.model_family}`);
  parts.push(`> Configuration: ${config.name}`);
  parts.push(`> Tier: ${tier} (${tierInfo.label} — ~${tierInfo.approxTokens.toLocaleString()} tokens)`);
  parts.push(`> Description: ${config.description}`);
  parts.push('');
  parts.push('---');
  parts.push('');
  
  // Identity customization
  if (config.identity) {
    parts.push(`You are ${config.identity.agent_name}${config.identity.creator ? `, created by ${config.identity.creator}` : ''}, operating in ${config.identity.interface}.`);
    parts.push('');
  }
  
  // Core sections (tier-filtered)
  for (const sectionName of SECTION_ORDER) {
    if (!tierSections.includes(sectionName)) continue;
    if (config.sections && config.sections[sectionName] === false) continue;
    const tierFiles = SECTION_FILES[tier] || SECTION_FILES.full;
    if (!tierFiles[sectionName]) continue;
    
    let content = readCoreSection(sectionName, tier);
    content = applyOverrides(content, config);
    parts.push(content);
    parts.push('');
    parts.push('---');
    parts.push('');
  }
  
  // Model-specific overrides
  const overridesSection = buildOverridesSection(config);
  if (overridesSection) {
    parts.push(overridesSection);
    parts.push('---');
    parts.push('');
  }
  
  // Tool format
  parts.push(buildToolFormatSection(config));
  parts.push('');
  parts.push('---');
  parts.push('');
  
  // Features
  const featuresSection = buildFeaturesSection(config);
  if (featuresSection) {
    parts.push(featuresSection);
    parts.push('');
    parts.push('---');
    parts.push('');
  }
  
  // Footer
  parts.push('## Environment Context');
  parts.push('');
  parts.push('- The current date is provided by the runtime environment.');
  parts.push('- The user\'s approximate location may be provided by the runtime environment.');
  parts.push('- Available tools and their schemas are provided by the runtime environment.');
  parts.push('- File system paths and working directory are provided by the runtime environment.');
  parts.push('');
  parts.push('---');
  parts.push('');
  parts.push('*This system prompt was generated by [Global LLM System Prompt for Agents (Claude Fable 5)](https://github.com/jkjk82687-commits/global-llm-system-prompt-for-agents) — a model-agnostic prompt framework for AI coding agents.*');
  
  return parts.join('\n');
}

function buildConfig(configName, outputDir, tier = 'full') {
  const config = loadConfig(configName);
  const prompt = buildPrompt(config, tier);
  
  const outDir = outputDir || OUTPUT_DIR;
  if (!fs.existsSync(outDir)) {
    fs.mkdirSync(outDir, { recursive: true });
  }
  
  const tierSuffix = tier === 'full' ? '' : `-${tier}`;
  const outputPath = path.join(outDir, `system-prompt-${configName}${tierSuffix}.md`);
  fs.writeFileSync(outputPath, prompt, 'utf8');
  
  const lineCount = prompt.split('\n').length;
  const charCount = prompt.length;
  const approxTokens = Math.round(charCount / 4);
  
  console.log(`✓ Built: ${configName} (${tier})`);
  console.log(`  Output: ${outputPath}`);
  console.log(`  Lines: ${lineCount} | Characters: ${charCount.toLocaleString()} | ~${approxTokens.toLocaleString()} tokens`);
  console.log('');
  
  return { configName, tier, outputPath, lineCount, charCount, approxTokens };
}

function buildAuto(modelName, outputDir) {
  const detection = autoDetect(modelName);
  console.log(`Auto-detecting: ${modelName}`);
  console.log(`  ${detection.reason}`);
  console.log('');
  return buildConfig(detection.config, outputDir, detection.tier);
}

// ─── CLI ─────────────────────────────────────────────────────────────────────

function main() {
  const args = process.argv.slice(2);
  let configName = 'default';
  let tier = 'full';
  let buildAll = false;
  let buildAllTiers = false;
  let listOnly = false;
  let listModelsOnly = false;
  let autoModel = null;
  let outputDir = null;
  
  for (let i = 0; i < args.length; i++) {
    switch (args[i]) {
      case '--config':
      case '-c':
        configName = args[++i];
        break;
      case '--tier':
      case '-t':
        tier = args[++i];
        break;
      case '--all':
      case '-a':
        buildAll = true;
        break;
      case '--all-tiers':
        buildAllTiers = true;
        break;
      case '--auto':
        autoModel = args[++i];
        break;
      case '--list':
      case '-l':
        listOnly = true;
        break;
      case '--list-models':
      case '-lm':
        listModelsOnly = true;
        break;
      case '--output':
      case '-o':
        outputDir = args[++i];
        break;
      case '--help':
      case '-h':
        console.log(`
Global LLM System Prompt for Agents (Claude Fable 5) — Build Script

Usage:
  node src/build.js                              Build default config (full tier)
  node src/build.js --config <name>              Build specific config (full tier)
  node src/build.js --config <name> --tier <t>   Build with specific tier
  node src/build.js --auto <model>               Auto-detect model, pick best tier
  node src/build.js --all                        Build all configs (full tier)
  node src/build.js --all-tiers                  Build all configs × all tiers
  node src/build.js --list                       List available configs
  node src/build.js --list-models                List registered models
  node src/build.js --config <name> -o <dir>     Custom output directory

Options:
  -c, --config <name>    Configuration to build (default: "default")
  -t, --tier <tier>      Prompt tier: full, standard, or lite (default: "full")
      --auto <model>     Auto-detect model and pick best config + tier
  -a, --all              Build all available configurations (full tier)
      --all-tiers        Build all configurations × all tiers
  -l, --list             List available configurations
  -lm, --list-models     List all registered models with capabilities
  -o, --output <dir>     Output directory (default: ./dist/)
  -h, --help             Show this help message

Tiers:
  full      ~9K tokens   Complete prompt for large models (32K+ context)
  standard  ~4K tokens   Condensed prompt for mid-size models (16K+ context)
  lite      ~1.3K tokens Minimal prompt for small models (8K context)

Available configs:
  ${listConfigs().join(', ')}

Examples:
  node src/build.js --auto glm-4-plus
  node src/build.js --config kimi --tier standard
  node src/build.js --all-tiers
`);
        process.exit(0);
    }
  }
  
  // List models mode
  if (listModelsOnly) {
    console.log('Registered Models:\n');
    const models = listModels();
    const byTier = { full: [], standard: [], lite: [] };
    for (const m of models) {
      byTier[m.minPromptTier].push(m);
    }
    for (const tierName of ['full', 'standard', 'lite']) {
      const ti = getTierInfo(tierName);
      console.log(`  ── ${tierName.toUpperCase()} (${ti.label}, ~${ti.approxTokens.toLocaleString()} tokens) ──`);
      for (const m of byTier[tierName]) {
        console.log(`    ${m.name.padEnd(25)} ctx: ${m.contextWindow.toLocaleString().padStart(10)}  config: ${m.config}  fn: ${m.functionCalling ? 'yes' : 'no'}`);
      }
      console.log('');
    }
    process.exit(0);
  }
  
  // List configs mode
  if (listOnly) {
    console.log('Available configurations:\n');
    for (const name of listConfigs()) {
      try {
        const config = loadConfig(name);
        console.log(`  ${name.padEnd(12)} ${config.label}`);
        console.log(`  ${''.padEnd(12)} ${config.description}\n`);
      } catch (e) {
        console.log(`  ${name.padEnd(12)} (error loading)`);
      }
    }
    process.exit(0);
  }
  
  // Auto-detect mode
  if (autoModel) {
    console.log('Global LLM System Prompt for Agents — Build System\n');
    try {
      buildAuto(autoModel, outputDir);
      console.log('Done!');
    } catch (e) {
      console.error(`Error: ${e.message}`);
      process.exit(1);
    }
    return;
  }
  
  // Build mode
  console.log('Global LLM System Prompt for Agents — Build System\n');
  
  if (buildAllTiers) {
    const configs = listConfigs();
    const tiers = ['full', 'standard', 'lite'];
    const total = configs.length * tiers.length;
    console.log(`Building ${configs.length} configs × ${tiers.length} tiers = ${total} prompts...\n`);
    const results = [];
    for (const name of configs) {
      for (const t of tiers) {
        try {
          results.push(buildConfig(name, outputDir, t));
        } catch (e) {
          console.error(`✗ Failed: ${name} (${t}) — ${e.message}\n`);
        }
      }
    }
    console.log(`\nDone! Built ${results.length}/${total} prompts.`);
    console.log(`Output directory: ${outputDir || OUTPUT_DIR}`);
  } else if (buildAll) {
    const configs = listConfigs();
    console.log(`Building ${configs.length} configurations (${tier} tier)...\n`);
    const results = [];
    for (const name of configs) {
      try {
        results.push(buildConfig(name, outputDir, tier));
      } catch (e) {
        console.error(`✗ Failed: ${name} — ${e.message}\n`);
      }
    }
    console.log(`\nDone! Built ${results.length}/${configs.length} configurations.`);
    console.log(`Output directory: ${outputDir || OUTPUT_DIR}`);
  } else {
    try {
      buildConfig(configName, outputDir, tier);
      console.log('Done!');
    } catch (e) {
      console.error(`Error: ${e.message}`);
      process.exit(1);
    }
  }
}

// Export for programmatic use
module.exports = {
  _buildPromptPublic: buildPrompt,
  buildPrompt,
  buildConfig,
  buildAuto,
  loadConfig,
  listConfigs
};

// Run CLI if invoked directly
if (require.main === module) {
  main();
}

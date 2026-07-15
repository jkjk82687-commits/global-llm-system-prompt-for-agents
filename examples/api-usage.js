/**
 * Example: Programmatic API Usage
 * 
 * Demonstrates how to use the Global LLM System Prompt for Agents
 * library to generate system prompts for different models.
 */

const { generatePrompt, listConfigs, getConfig, getAllConfigs } = require('../src/index');

console.log('═══════════════════════════════════════════════════════════════');
console.log('  Global LLM System Prompt for Agents (Claude Fable 5)');
console.log('  Example: Programmatic API Usage');
console.log('═══════════════════════════════════════════════════════════════\n');

// ─── List all available configs ──────────────────────────────────────────────
console.log('Available configurations:');
const configs = listConfigs();
for (const name of configs) {
  const config = getConfig(name);
  console.log(`  ${name.padEnd(12)} → ${config.label}`);
}
console.log('');

// ─── Generate a prompt for GLM ───────────────────────────────────────────────
console.log('─'.repeat(60));
console.log('Generating GLM system prompt...\n');
const glmPrompt = generatePrompt('glm');
console.log(`GLM prompt: ${glmPrompt.length.toLocaleString()} characters, ${glmPrompt.split('\n').length} lines\n`);

// Show first 500 characters
console.log('First 500 characters:');
console.log(glmPrompt.substring(0, 500));
console.log('...\n');

// ─── Generate a prompt for Kimi ───────────────────────────────────────────────
console.log('─'.repeat(60));
console.log('Generating Kimi system prompt...\n');
const kimiPrompt = generatePrompt('kimi');
console.log(`Kimi prompt: ${kimiPrompt.length.toLocaleString()} characters, ${kimiPrompt.split('\n').length} lines\n`);

// ─── Generate a prompt with custom options ───────────────────────────────────
console.log('─'.repeat(60));
console.log('Generating custom prompt (DeepSeek with custom agent name)...\n');
const customPrompt = generatePrompt('deepseek', {
  agentName: 'MyCustomAgent',
  creator: 'My Company',
  includeApiNotes: false
});
console.log(`Custom prompt: ${customPrompt.length.toLocaleString()} characters\n`);

// Show the identity line
const identityLine = customPrompt.split('\n').find(l => l.includes('MyCustomAgent'));
console.log(`Identity line: ${identityLine}\n`);

// ─── Generate default prompt ─────────────────────────────────────────────────
console.log('─'.repeat(60));
console.log('Generating default (universal) prompt...\n');
const defaultPrompt = generatePrompt('default');
console.log(`Default prompt: ${defaultPrompt.length.toLocaleString()} characters, ${defaultPrompt.split('\n').length} lines\n`);

// ─── Show all config metadata ─────────────────────────────────────────────────
console.log('─'.repeat(60));
console.log('All configuration metadata:\n');
const allConfigs = getAllConfigs();
for (const config of allConfigs) {
  console.log(`  ${config.name.padEnd(12)} | ${config.label}`);
  console.log(`  ${' '.repeat(12)} | Features: ${Object.entries(config.features).filter(([,v]) => v === true).map(([k]) => k).join(', ')}`);
  console.log('');
}

console.log('═══════════════════════════════════════════════════════════════');
console.log('  Example complete!');
console.log('═══════════════════════════════════════════════════════════════');

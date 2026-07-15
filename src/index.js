/**
 * Global LLM System Prompt for Agents (Claude Fable 5) — Programmatic API
 * 
 * Use this module to generate system prompts programmatically
 * from your JavaScript/Node.js applications.
 * 
 * @example
 * const { generatePrompt, listConfigs } = require('global-llm-system-prompt-for-agents');
 * 
 * const prompt = generatePrompt('glm');
 * console.log(prompt);
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const CONFIGS_DIR = path.join(ROOT, 'configs');

// Re-export the build function from build.js
const builder = require('./build');

/**
 * Generate a system prompt for a specific model configuration.
 * @param {string} configName - The configuration name (e.g., 'glm', 'kimi', 'default')
 * @param {Object} [options] - Optional settings
 * @param {string} [options.agentName] - Override the agent name
 * @param {string} [options.creator] - Override the creator
 * @param {boolean} [options.includeApiNotes] - Include API notes in output (default: true)
 * @returns {string} The assembled system prompt
 */
function generatePrompt(configName = 'default', options = {}) {
  const configPath = path.join(CONFIGS_DIR, `${configName}.json`);
  
  if (!fs.existsSync(configPath)) {
    throw new Error(`Configuration "${configName}" not found. Available: ${listConfigs().join(', ')}`);
  }
  
  const config = JSON.parse(fs.readFileSync(configPath, 'utf8'));
  
  // Apply overrides
  if (options.agentName) config.identity.agent_name = options.agentName;
  if (options.creator) config.identity.creator = options.creator;
  if (options.includeApiNotes === false) delete config.api_notes;
  
  return builder._buildPromptPublic(config);
}

/**
 * List all available configuration names.
 * @returns {string[]} Array of configuration names
 */
function listConfigs() {
  return fs.readdirSync(CONFIGS_DIR)
    .filter(f => f.endsWith('.json'))
    .map(f => f.replace('.json', ''))
    .sort();
}

/**
 * Get details about a specific configuration.
 * @param {string} configName - The configuration name
 * @returns {Object} The configuration object
 */
function getConfig(configName) {
  const configPath = path.join(CONFIGS_DIR, `${configName}.json`);
  if (!fs.existsSync(configPath)) {
    throw new Error(`Configuration "${configName}" not found. Available: ${listConfigs().join(', ')}`);
  }
  return JSON.parse(fs.readFileSync(configPath, 'utf8'));
}

/**
 * Get a list of all configurations with their metadata.
 * @returns {Array} Array of configuration objects
 */
function getAllConfigs() {
  return listConfigs().map(name => getConfig(name));
}

module.exports = {
  generatePrompt,
  listConfigs,
  getConfig,
  getAllConfigs,
  version: '1.0.0'
};

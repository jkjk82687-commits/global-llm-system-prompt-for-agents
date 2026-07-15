/**
 * Global LLM System Prompt for Agents (Claude Fable 5) — Programmatic API
 *
 * Use this module to generate system prompts programmatically
 * from your JavaScript/Node.js applications.
 *
 * @example
 * const { generatePrompt, autoGenerate, listConfigs } = require('./src/index');
 *
 * // Generate for a specific config and tier
 * const prompt = generatePrompt('glm', { tier: 'full' });
 *
 * // Auto-detect model and generate the best prompt
 * const autoPrompt = autoGenerate('glm-4-plus');
 */

const fs = require('fs');
const path = require('path');
const { autoDetect, getTierInfo, listModels, TIER_INFO } = require('./model-registry');

const ROOT = path.resolve(__dirname, '..');
const CONFIGS_DIR = path.join(ROOT, 'configs');
const builder = require('./build');

/**
 * Generate a system prompt for a specific configuration and tier.
 * @param {string} configName - Configuration name (e.g., 'glm', 'kimi', 'default')
 * @param {Object} [options] - Optional settings
 * @param {string} [options.tier='full'] - Prompt tier: 'full', 'standard', or 'lite'
 * @param {string} [options.agentName] - Override the agent name
 * @param {string} [options.creator] - Override the creator
 * @param {boolean} [options.includeApiNotes=true] - Include API notes
 * @returns {string} The assembled system prompt
 */
function generatePrompt(configName = 'default', options = {}) {
  const tier = options.tier || 'full';
  const configPath = path.join(CONFIGS_DIR, `${configName}.json`);
  
  if (!fs.existsSync(configPath)) {
    throw new Error(`Configuration "${configName}" not found. Available: ${listConfigs().join(', ')}`);
  }
  
  const config = JSON.parse(fs.readFileSync(configPath, 'utf8'));
  
  if (options.agentName) config.identity.agent_name = options.agentName;
  if (options.creator) config.identity.creator = options.creator;
  if (options.includeApiNotes === false) delete config.api_notes;
  
  return builder._buildPromptPublic(config, tier);
}

/**
 * Auto-detect the best configuration and tier for a model, then generate the prompt.
 * This is the recommended function for harnesses — it automatically picks the
 * right prompt size based on the model's capabilities, preventing small models
 * from hanging on large prompts and minimizing token cost.
 *
 * @param {string} modelName - The model name (e.g., 'glm-4-plus', 'gpt-4o', 'mistral-7b')
 * @param {Object} [options] - Optional settings (same as generatePrompt)
 * @returns {Object} { prompt, config, tier, modelInfo, reason }
 */
function autoGenerate(modelName, options = {}) {
  const detection = autoDetect(modelName);
  const prompt = generatePrompt(detection.config, { ...options, tier: detection.tier });
  
  return {
    prompt,
    config: detection.config,
    tier: detection.tier,
    modelInfo: detection.modelInfo,
    reason: detection.reason
  };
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
 * @param {string} configName - Configuration name
 * @returns {Object} Configuration object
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

/**
 * Get tier information.
 * @param {string} tier - 'full', 'standard', or 'lite'
 * @returns {Object} Tier info with approxTokens, sections, etc.
 */
function getTier(tier) {
  return getTierInfo(tier);
}

module.exports = {
  generatePrompt,
  autoGenerate,
  listConfigs,
  getConfig,
  getAllConfigs,
  getTier,
  listModels,
  autoDetect,
  TIER_INFO,
  version: '1.0.0'
};

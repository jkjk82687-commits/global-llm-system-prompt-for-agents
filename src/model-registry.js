/**
 * Model Registry — Auto-detection of model capabilities
 * 
 * Maps model names to their capabilities and recommends the appropriate
 * prompt configuration and size tier. This prevents small models from
 * hanging on large system prompts and optimizes token usage.
 * 
 * Size tiers:
 *   - full:     Complete prompt (~36K chars / ~9K tokens) — for large models
 *   - standard: Condensed prompt (~15K chars / ~4K tokens) — for mid-size models
 *   - lite:     Minimal prompt (~5K chars / ~1.3K tokens) — for small models
 */

// ─── Model Registry ──────────────────────────────────────────────────────────
// Each entry: { contextWindow, minPromptTier, functionCalling, config, notes }
// contextWindow: approximate max context in tokens
// minPromptTier: minimum tier the model can handle without performance issues

const MODEL_REGISTRY = {
  // ─── OpenAI ───────────────────────────────────────────────────────────────
  'gpt-4o': { contextWindow: 128000, minPromptTier: 'full', functionCalling: true, config: 'gpt' },
  'gpt-4o-mini': { contextWindow: 128000, minPromptTier: 'standard', functionCalling: true, config: 'gpt' },
  'gpt-4-turbo': { contextWindow: 128000, minPromptTier: 'full', functionCalling: true, config: 'gpt' },
  'gpt-4': { contextWindow: 8192, minPromptTier: 'standard', functionCalling: true, config: 'gpt' },
  'gpt-3.5-turbo': { contextWindow: 16385, minPromptTier: 'lite', functionCalling: true, config: 'gpt' },
  'o1': { contextWindow: 200000, minPromptTier: 'full', functionCalling: false, config: 'gpt' },
  'o1-mini': { contextWindow: 128000, minPromptTier: 'standard', functionCalling: false, config: 'gpt' },
  'o3': { contextWindow: 200000, minPromptTier: 'full', functionCalling: true, config: 'gpt' },
  'o3-mini': { contextWindow: 200000, minPromptTier: 'standard', functionCalling: true, config: 'gpt' },
  'o4-mini': { contextWindow: 200000, minPromptTier: 'standard', functionCalling: true, config: 'gpt' },

  // ─── Anthropic Claude ─────────────────────────────────────────────────────
  'claude-fable-5': { contextWindow: 200000, minPromptTier: 'full', functionCalling: true, config: 'default' },
  'claude-opus-4': { contextWindow: 200000, minPromptTier: 'full', functionCalling: true, config: 'default' },
  'claude-sonnet-4': { contextWindow: 200000, minPromptTier: 'full', functionCalling: true, config: 'default' },
  'claude-haiku-4': { contextWindow: 200000, minPromptTier: 'standard', functionCalling: true, config: 'default' },
  'claude-3-5-sonnet': { contextWindow: 200000, minPromptTier: 'full', functionCalling: true, config: 'default' },
  'claude-3-haiku': { contextWindow: 200000, minPromptTier: 'standard', functionCalling: true, config: 'default' },

  // ─── GLM (Zhipu AI) ───────────────────────────────────────────────────────
  'glm-5': { contextWindow: 128000, minPromptTier: 'full', functionCalling: true, config: 'glm' },
  'glm-5.2': { contextWindow: 128000, minPromptTier: 'full', functionCalling: true, config: 'glm' },
  'glm-4-plus': { contextWindow: 128000, minPromptTier: 'full', functionCalling: true, config: 'glm' },
  'glm-4': { contextWindow: 128000, minPromptTier: 'full', functionCalling: true, config: 'glm' },
  'glm-4-flash': { contextWindow: 128000, minPromptTier: 'standard', functionCalling: true, config: 'glm' },
  'glm-4-air': { contextWindow: 128000, minPromptTier: 'standard', functionCalling: true, config: 'glm' },
  'chatglm3-turbo': { contextWindow: 32768, minPromptTier: 'lite', functionCalling: true, config: 'glm' },

  // ─── MiniMax ──────────────────────────────────────────────────────────────
  'minimax-m1': { contextWindow: 1000000, minPromptTier: 'full', functionCalling: true, config: 'minimax' },
  'minimax-text-01': { contextWindow: 1000000, minPromptTier: 'full', functionCalling: true, config: 'minimax' },
  'abab6.5-chat': { contextWindow: 245760, minPromptTier: 'full', functionCalling: true, config: 'minimax' },
  'abab6.5s-chat': { contextWindow: 245760, minPromptTier: 'standard', functionCalling: true, config: 'minimax' },
  'abab5.5-chat': { contextWindow: 16384, minPromptTier: 'lite', functionCalling: true, config: 'minimax' },

  // ─── Kimi (Moonshot AI) ───────────────────────────────────────────────────
  'kimi-k2': { contextWindow: 2000000, minPromptTier: 'full', functionCalling: true, config: 'kimi' },
  'moonshot-v1-128k': { contextWindow: 128000, minPromptTier: 'full', functionCalling: true, config: 'kimi' },
  'moonshot-v1-32k': { contextWindow: 32000, minPromptTier: 'standard', functionCalling: true, config: 'kimi' },
  'moonshot-v1-8k': { contextWindow: 8000, minPromptTier: 'lite', functionCalling: true, config: 'kimi' },

  // ─── MiMo (Xiaomi) ────────────────────────────────────────────────────────
  'mimo-7b-rl': { contextWindow: 32768, minPromptTier: 'standard', functionCalling: true, config: 'mimo' },
  'mimo-vl-7b': { contextWindow: 32768, minPromptTier: 'standard', functionCalling: true, config: 'mimo' },

  // ─── DeepSeek ─────────────────────────────────────────────────────────────
  'deepseek-v3': { contextWindow: 64000, minPromptTier: 'full', functionCalling: true, config: 'deepseek' },
  'deepseek-r1': { contextWindow: 64000, minPromptTier: 'full', functionCalling: true, config: 'deepseek' },
  'deepseek-chat': { contextWindow: 64000, minPromptTier: 'full', functionCalling: true, config: 'deepseek' },
  'deepseek-coder': { contextWindow: 64000, minPromptTier: 'full', functionCalling: true, config: 'deepseek' },
  'deepseek-v2': { contextWindow: 32768, minPromptTier: 'standard', functionCalling: true, config: 'deepseek' },

  // ─── Qwen (Alibaba) ───────────────────────────────────────────────────────
  'qwen-max': { contextWindow: 32768, minPromptTier: 'full', functionCalling: true, config: 'default' },
  'qwen-plus': { contextWindow: 131072, minPromptTier: 'full', functionCalling: true, config: 'default' },
  'qwen-turbo': { contextWindow: 131072, minPromptTier: 'standard', functionCalling: true, config: 'default' },
  'qwen2-72b': { contextWindow: 32768, minPromptTier: 'full', functionCalling: true, config: 'default' },
  'qwen2-7b': { contextWindow: 32768, minPromptTier: 'standard', functionCalling: true, config: 'default' },
  'qwen2-1.5b': { contextWindow: 32768, minPromptTier: 'lite', functionCalling: false, config: 'default' },

  // ─── Llama (Meta) ─────────────────────────────────────────────────────────
  'llama-3.1-405b': { contextWindow: 131072, minPromptTier: 'full', functionCalling: true, config: 'default' },
  'llama-3.1-70b': { contextWindow: 131072, minPromptTier: 'full', functionCalling: true, config: 'default' },
  'llama-3.1-8b': { contextWindow: 131072, minPromptTier: 'standard', functionCalling: true, config: 'default' },
  'llama-3-8b': { contextWindow: 8192, minPromptTier: 'lite', functionCalling: false, config: 'default' },

  // ─── Mistral ──────────────────────────────────────────────────────────────
  'mistral-large': { contextWindow: 131072, minPromptTier: 'full', functionCalling: true, config: 'default' },
  'mistral-medium': { contextWindow: 32768, minPromptTier: 'standard', functionCalling: true, config: 'default' },
  'mistral-small': { contextWindow: 32768, minPromptTier: 'standard', functionCalling: true, config: 'default' },
  'mistral-7b': { contextWindow: 32768, minPromptTier: 'lite', functionCalling: false, config: 'default' },

  // ─── Gemma (Google) ───────────────────────────────────────────────────────
  'gemma-2-27b': { contextWindow: 8192, minPromptTier: 'standard', functionCalling: false, config: 'default' },
  'gemma-2-9b': { contextWindow: 8192, minPromptTier: 'lite', functionCalling: false, config: 'default' },
  'gemma-2-2b': { contextWindow: 8192, minPromptTier: 'lite', functionCalling: false, config: 'default' },

  // ─── Phi (Microsoft) ──────────────────────────────────────────────────────
  'phi-3-medium': { contextWindow: 131072, minPromptTier: 'standard', functionCalling: false, config: 'default' },
  'phi-3-small': { contextWindow: 8192, minPromptTier: 'lite', functionCalling: false, config: 'default' },
  'phi-3-mini': { contextWindow: 131072, minPromptTier: 'lite', functionCalling: false, config: 'default' },
};

// ─── Tier definitions ────────────────────────────────────────────────────────

const TIER_INFO = {
  full: {
    label: 'Full',
    approxChars: 36000,
    approxTokens: 9000,
    description: 'Complete system prompt with all sections. For large models with 32K+ context windows.',
    sections: ['identity', 'behavior', 'safety', 'search', 'copyright', 'computer_use', 'coding_agent', 'tool_use']
  },
  standard: {
    label: 'Standard',
    approxChars: 15000,
    approxTokens: 4000,
    description: 'Condensed prompt with essential sections. For mid-size models with 16K+ context windows.',
    sections: ['identity', 'behavior', 'safety', 'search', 'coding_agent', 'tool_use']
  },
  lite: {
    label: 'Lite',
    approxChars: 5000,
    approxTokens: 1300,
    description: 'Minimal prompt with core directives only. For small models with 8K context windows.',
    sections: ['identity', 'safety', 'coding_agent']
  }
};

// ─── Functions ───────────────────────────────────────────────────────────────

/**
 * Look up a model in the registry.
 * @param {string} modelName - The model name (case-insensitive)
 * @returns {Object|null} Model info or null if not found
 */
function lookupModel(modelName) {
  if (!modelName) return null;
  const normalized = modelName.toLowerCase().trim();
  
  // Direct match
  if (MODEL_REGISTRY[normalized]) {
    return { name: normalized, ...MODEL_REGISTRY[normalized] };
  }
  
  // Fuzzy match — try partial matches
  for (const [key, value] of Object.entries(MODEL_REGISTRY)) {
    if (normalized.includes(key) || key.includes(normalized)) {
      return { name: key, ...value };
    }
  }
  
  return null;
}

/**
 * Auto-detect the best configuration and tier for a model.
 * @param {string} modelName - The model name
 * @returns {Object} { config, tier, modelInfo, reason }
 */
function autoDetect(modelName) {
  const modelInfo = lookupModel(modelName);
  
  if (!modelInfo) {
    // Unknown model — be conservative, use standard tier with default config
    return {
      config: 'default',
      tier: 'standard',
      modelInfo: null,
      reason: `Unknown model "${modelName}". Using standard tier with default config as a safe fallback.`
    };
  }
  
  return {
    config: modelInfo.config,
    tier: modelInfo.minPromptTier,
    modelInfo,
    reason: `Model "${modelName}" detected. Context window: ${modelInfo.contextWindow.toLocaleString()} tokens. Using ${modelInfo.minPromptTier} tier with ${modelInfo.config} config.`
  };
}

/**
 * Get tier information.
 * @param {string} tier - 'full', 'standard', or 'lite'
 * @returns {Object} Tier info
 */
function getTierInfo(tier) {
  return TIER_INFO[tier] || TIER_INFO.standard;
}

/**
 * List all registered models.
 * @returns {Array} Array of { name, ...info }
 */
function listModels() {
  return Object.entries(MODEL_REGISTRY).map(([name, info]) => ({ name, ...info }));
}

/**
 * List models by tier.
 * @param {string} tier - 'full', 'standard', or 'lite'
 * @returns {Array} Array of model names
 */
function listModelsByTier(tier) {
  return Object.entries(MODEL_REGISTRY)
    .filter(([, info]) => info.minPromptTier === tier)
    .map(([name]) => name);
}

module.exports = {
  lookupModel,
  autoDetect,
  getTierInfo,
  listModels,
  listModelsByTier,
  TIER_INFO,
  MODEL_REGISTRY
};

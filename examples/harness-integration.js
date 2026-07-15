/**
 * Example: Harness Integration (OpenClaw, Hermes, OpenCode, Claude Code, etc.)
 * 
 * Shows how agent harnesses can integrate the auto-detection system
 * to automatically use the right system prompt for any model.
 * 
 * This approach ensures:
 * 1. Small models don't hang on large prompts (auto-tier selection)
 * 2. No extra token cost (prompt size is optimized per model)
 * 3. All capable models are automatically supported
 */

const { autoGenerate, generatePrompt, listModels, TIER_INFO } = require('../src/index');

// ─── Harness Integration Pattern ──────────────────────────────────────────────

/**
 * The recommended integration for any agent harness.
 * 
 * Call this with the model name your harness is about to use.
 * It returns the optimal system prompt — no manual config needed.
 * 
 * @param {string} modelName - The model your harness will use
 * @returns {Object} { prompt, config, tier, tokens }
 */
function getOptimalPrompt(modelName) {
  const result = autoGenerate(modelName);
  
  return {
    prompt: result.prompt,
    config: result.config,
    tier: result.tier,
    tokens: Math.round(result.prompt.length / 4),
    reason: result.reason
  };
}

// ─── Demo ────────────────────────────────────────────────────────────────────

console.log('═══════════════════════════════════════════════════════════════');
console.log('  Harness Integration Example');
console.log('  Auto-detection for any model — no manual config needed');
console.log('═══════════════════════════════════════════════════════════════\n');

// Test with various models a harness might use
const testModels = [
  'glm-4-plus',        // Large model → full tier
  'glm-4-flash',       // Mid model → standard tier
  'chatglm3-turbo',    // Small model → lite tier
  'gpt-4o',            // Large model → full tier
  'gpt-3.5-turbo',     // Small model → lite tier
  'deepseek-v3',       // Large model → full tier
  'kimi-k2',           // Large model → full tier
  'moonshot-v1-8k',    // Small model → lite tier
  'mistral-7b',        // Small model → lite tier
  'llama-3.1-70b',     // Large model → full tier
  'qwen2-7b',          // Mid model → standard tier
  'phi-3-mini',        // Small model → lite tier
  'unknown-model-xyz', // Unknown → safe fallback (standard)
];

console.log('Model auto-detection results:\n');
console.log(`${'Model'.padEnd(25)} ${'Config'.padEnd(10)} ${'Tier'.padEnd(10)} ${'~Tokens'.padStart(8)}  Reason`);
console.log(`${'─'.repeat(25)} ${'─'.repeat(10)} ${'─'.repeat(10)} ${'─'.repeat(8)}  ${'─'.repeat(30)}`);

for (const model of testModels) {
  const result = getOptimalPrompt(model);
  console.log(`${model.padEnd(25)} ${result.config.padEnd(10)} ${result.tier.padEnd(10)} ${result.tokens.toString().padStart(8)}  ${result.reason.substring(0, 50)}`);
}

console.log('\n─'.repeat(80));
console.log('\nTier summary:');
for (const [tier, info] of Object.entries(TIER_INFO)) {
  console.log(`  ${tier.padEnd(10)} ~${info.approxTokens.toLocaleString().padStart(6)} tokens  ${info.description.substring(0, 60)}`);
}

console.log('\n─'.repeat(80));
console.log('\nIntegration code for your harness:\n');
console.log(`  const { autoGenerate } = require('global-llm-system-prompt-for-agents');
  
  // In your harness, before calling the LLM API:
  const { prompt, config, tier } = autoGenerate(modelName);
  
  // Use 'prompt' as the system message
  messages: [
    { role: 'system', content: prompt },
    { role: 'user', content: userMessage }
  ]`);

console.log('\n═══════════════════════════════════════════════════════════════');
console.log('  Done! Your harness now auto-adapts to any model.');
console.log('═══════════════════════════════════════════════════════════════');

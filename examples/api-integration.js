/**
 * Example: OpenAI-Compatible API Integration
 * 
 * Shows how to use the generated system prompt with an
 * OpenAI-compatible API endpoint (works with GLM, Kimi, DeepSeek, etc.)
 */

const { generatePrompt } = require('../src/index');

// ─── Pick your model config ──────────────────────────────────────────────────
// Options: 'default', 'glm', 'minimax', 'kimi', 'mimo', 'deepseek', 'gpt'
const MODEL_CONFIG = process.argv[2] || 'glm';

// Generate the system prompt
const systemPrompt = generatePrompt(MODEL_CONFIG);

// ─── API Configuration ───────────────────────────────────────────────────────
// These are example endpoints — replace with your actual API key and endpoint
const API_CONFIGS = {
  glm: {
    endpoint: 'https://open.bigmodel.cn/api/paas/v4/chat/completions',
    model: 'glm-4-plus',
    apiKey: process.env.GLM_API_KEY || 'your-glm-api-key'
  },
  kimi: {
    endpoint: 'https://api.moonshot.cn/v1/chat/completions',
    model: 'moonshot-v1-128k',
    apiKey: process.env.MOONSHOT_API_KEY || 'your-moonshot-api-key'
  },
  deepseek: {
    endpoint: 'https://api.deepseek.com/v1/chat/completions',
    model: 'deepseek-chat',
    apiKey: process.env.DEEPSEEK_API_KEY || 'your-deepseek-api-key'
  },
  minimax: {
    endpoint: 'https://api.minimax.chat/v1/text/chatcompletion_v2',
    model: 'abab6.5s-chat',
    apiKey: process.env.MINIMAX_API_KEY || 'your-minimax-api-key'
  },
  gpt: {
    endpoint: 'https://api.openai.com/v1/chat/completions',
    model: 'gpt-4o',
    apiKey: process.env.OPENAI_API_KEY || 'your-openai-api-key'
  },
  default: {
    endpoint: 'https://api.openai.com/v1/chat/completions',
    model: 'gpt-4o',
    apiKey: process.env.OPENAI_API_KEY || 'your-api-key'
  }
};

/**
 * Send a chat completion request using the generated system prompt.
 * 
 * @param {string} userMessage - The user's message
 * @param {string} configName - The model configuration name
 * @returns {Promise<string>} The assistant's response
 */
async function chatWithAgent(userMessage, configName = MODEL_CONFIG) {
  const apiConfig = API_CONFIGS[configName] || API_CONFIGS.default;
  const prompt = generatePrompt(configName);

  console.log(`Using config: ${configName}`);
  console.log(`Model: ${apiConfig.model}`);
  console.log(`Endpoint: ${apiConfig.endpoint}`);
  console.log(`System prompt: ${prompt.length.toLocaleString()} chars\n`);

  const response = await fetch(apiConfig.endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiConfig.apiKey}`
    },
    body: JSON.stringify({
      model: apiConfig.model,
      messages: [
        { role: 'system', content: prompt },
        { role: 'user', content: userMessage }
      ],
      temperature: 0.7,
      max_tokens: 4096
    })
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`API error (${response.status}): ${error}`);
  }

  const data = await response.json();
  return data.choices[0].message.content;
}

// ─── Example usage ───────────────────────────────────────────────────────────
async function main() {
  console.log('═══════════════════════════════════════════════════════════════');
  console.log('  Example: API Integration with Global LLM System Prompt');
  console.log('═══════════════════════════════════════════════════════════════\n');

  const userMessage = 'Write a Python function that reads a CSV file and returns the data as a list of dictionaries. Include error handling.';

  try {
    // Note: This will only work if you have a valid API key set
    // const response = await chatWithAgent(userMessage);
    // console.log('Response:', response);
    
    console.log('To use this example:');
    console.log('1. Set your API key: set GLM_API_KEY=your-key-here');
    console.log('2. Uncomment the chatWithAgent call above');
    console.log('3. Run: node examples/api-integration.js glm\n');
    
    console.log('The system prompt is ready to use with any OpenAI-compatible API.');
    console.log(`Generated prompt length: ${generatePrompt(MODEL_CONFIG).length.toLocaleString()} characters`);
  } catch (error) {
    console.error('Error:', error.message);
  }
}

main();

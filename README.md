# Global LLM System Prompt for Agents (Claude Fable 5)

A universal, model-agnostic system prompt framework for AI coding agents and harnesses. Derived from Claude Fable 5's system prompt, adapted to work with **GLM**, **MiniMax**, **Kimi**, **MiMo**, **DeepSeek**, **GPT**, **Llama**, **Qwen**, **Mistral**, and any other LLM.

## What This Does

Claude Fable 5 has an excellent system prompt that defines behavior, safety, search, copyright compliance, computer use, and coding agent guidelines. However, that prompt is tightly coupled to Claude/Anthropic-specific concepts.

This project **extracts the universal, model-agnostic principles** from that prompt and packages them as a modular framework with:

1. **Model-specific configuration files** that adapt the prompt for different LLM providers
2. **Three prompt tiers** (full, standard, lite) that scale the prompt size based on model capability
3. **Auto-detection** that automatically picks the right prompt for any model — no manual config needed
4. **Token optimization** — small models get small prompts (1.3K tokens), large models get full prompts (9K tokens)

## Key Features

- **Auto-detect any model** — pass a model name, get the optimal prompt automatically
- **No extra token cost** — prompt size is optimized per model's context window
- **Small models don't hang** — lite tier (1.3K tokens) for models with 8K context
- **50+ models registered** — GLM, MiniMax, Kimi, MiMo, DeepSeek, GPT, Llama, Qwen, Mistral, Phi, Gemma
- **Works with any harness** — OpenClaw, Hermes, OpenCode, Claude Code, Cline, Roo Code, Continue, or custom

## Prompt Tiers

| Tier | ~Tokens | ~Chars | Target Models | Sections |
|------|---------|--------|---------------|----------|
| `full` | ~9,000 | ~36,000 | Large models (32K+ context) | All 8 sections |
| `standard` | ~4,000 | ~15,000 | Mid-size models (16K+ context) | 6 essential sections |
| `lite` | ~1,300 | ~5,000 | Small models (8K context) | 3 core sections |

**Token savings**: Standard tier saves ~57%, lite tier saves ~87% compared to full tier.

## Supported Models

| Config | Provider | Example Models |
|--------|----------|---------------|
| `default` | Any | Universal fallback for unregistered models |
| `glm` | Zhipu AI | GLM-4, GLM-5, GLM-5.2, ChatGLM |
| `minimax` | MiniMax | abab6.5, MiniMax-M1, MiniMax-Text-01 |
| `kimi` | Moonshot AI | Kimi K2, moonshot-v1 (8K/32K/128K) |
| `mimo` | Xiaomi | MiMo-7B-RL, MiMo-VL-7B |
| `deepseek` | DeepSeek AI | DeepSeek-V3, R1, Coder |
| `gpt` | OpenAI | GPT-4o, GPT-4 Turbo, o1, o3, o4-mini |

Also auto-detects: Llama 3.1, Qwen2, Mistral, Gemma 2, Phi-3, and more.

## Quick Start

### Install

```bash
git clone https://github.com/jkjk82687-commits/global-llm-system-prompt-for-agents.git
cd global-llm-system-prompt-for-agents
```

### Auto-Detect (Recommended for Harnesses)

```bash
# Auto-detect model and build the optimal prompt
node src/build.js --auto glm-4-plus
node src/build.js --auto gpt-4o
node src/build.js --auto mistral-7b
```

### Build Specific Config/Tier

```bash
# Build for a specific config (full tier by default)
node src/build.js --config glm

# Build with a specific tier
node src/build.js --config kimi --tier standard
node src/build.js --config default --tier lite

# Build all configs × all tiers (21 prompts)
node src/build.js --all-tiers

# List available configs
node src/build.js --list

# List all registered models
node src/build.js --list-models
```

### Use Programmatically

```javascript
const { autoGenerate, generatePrompt } = require('./src/index');

// ─── Auto-detect (recommended for harnesses) ────────────────────────────────
// Pass any model name — get the optimal prompt automatically
const result = autoGenerate('glm-4-plus');
console.log(result.prompt);   // The system prompt string
console.log(result.config);   // 'glm'
console.log(result.tier);     // 'full'
console.log(result.reason);   // Why this config/tier was chosen

// Small model → automatically gets lite tier (1.3K tokens, not 9K)
const lite = autoGenerate('mistral-7b');
console.log(lite.tier);       // 'lite'

// Unknown model → safe fallback to standard tier
const unknown = autoGenerate('some-new-model');
console.log(unknown.tier);    // 'standard'

// ─── Manual config + tier ───────────────────────────────────────────────────
const prompt = generatePrompt('kimi', { tier: 'standard' });
```

### Harness Integration (One Line)

```javascript
const { autoGenerate } = require('./src/index');

// In your harness, before calling the LLM API:
const { prompt } = autoGenerate(modelName);

// Use as system message
messages: [
  { role: 'system', content: prompt },
  { role: 'user', content: userMessage }
]
```

That's it. Your harness now auto-adapts to any model — large or small, known or unknown.

See [`examples/harness-integration.js`](examples/harness-integration.js) for a full demo.

## Project Structure

```
global-llm-system-prompt-for-agents/
├── configs/                        # Model-specific configuration files
│   ├── default.json                # Universal (model-agnostic)
│   ├── glm.json                    # GLM (Zhipu AI)
│   ├── minimax.json                # MiniMax
│   ├── kimi.json                   # Kimi (Moonshot AI)
│   ├── mimo.json                   # MiMo (Xiaomi)
│   ├── deepseek.json               # DeepSeek
│   └── gpt.json                    # GPT (OpenAI)
├── src/
│   ├── core/                       # Modular prompt sections
│   │   ├── identity.md             # Full tier: agent identity
│   │   ├── behavior.md             # Full tier: tone, formatting
│   │   ├── safety.md               # Full tier: refusal handling
│   │   ├── search.md               # Full tier: web search
│   │   ├── copyright.md            # Full tier: copyright compliance
│   │   ├── computer_use.md         # Full tier: file handling
│   │   ├── coding_agent.md         # Full tier: coding behavior
│   │   ├── tool_use.md             # Full tier: function calling
│   │   ├── standard/               # Standard tier (condensed, ~4K tokens)
│   │   │   ├── identity.md
│   │   │   ├── behavior.md
│   │   │   ├── safety.md
│   │   │   ├── search.md
│   │   │   ├── coding_agent.md
│   │   │   └── tool_use.md
│   │   └── lite/                   # Lite tier (minimal, ~1.3K tokens)
│   │       ├── identity.md
│   │       ├── safety.md
│   │       └── coding_agent.md
│   ├── model-registry.js           # 50+ model registry with auto-detection
│   ├── build.js                    # Build script (CLI + programmatic)
│   └── index.js                    # Programmatic API
├── examples/
│   ├── api-usage.js                # Basic API usage
│   ├── api-integration.js          # Full API integration
│   └── harness-integration.js      # Harness auto-detection demo
├── dist/                           # Built prompts (generated, gitignored)
├── package.json
├── LICENSE
└── README.md
```

## How Auto-Detection Works

1. **Model registry** (`src/model-registry.js`) maps 50+ model names to their capabilities (context window, function calling support, min prompt tier)
2. When you call `autoGenerate(modelName)`, it looks up the model and picks the best config + tier
3. **Large models** (32K+ context) → `full` tier (~9K tokens)
4. **Mid-size models** (16K+ context) → `standard` tier (~4K tokens)
5. **Small models** (8K context) → `lite` tier (~1.3K tokens)
6. **Unknown models** → safe fallback to `standard` tier with `default` config

This prevents small models from hanging on large prompts and minimizes token cost for all models.

## CLI Reference

```bash
# Auto-detect (recommended)
node src/build.js --auto <model>              # Auto-detect model, pick best tier

# Manual build
node src/build.js                             # Build default config (full tier)
node src/build.js --config <name>             # Build specific config (full tier)
node src/build.js --config <name> --tier <t>  # Build with specific tier

# Bulk build
node src/build.js --all                       # Build all configs (full tier)
node src/build.js --all-tiers                 # Build all configs × all tiers

# Info
node src/build.js --list                      # List available configs
node src/build.js --list-models               # List registered models
node src/build.js --help                      # Show help
```

## API Reference

### `autoGenerate(modelName, options)` — Recommended

Auto-detects the best config and tier for a model, then generates the prompt.

- `modelName` (string): Any model name (e.g., `'glm-4-plus'`, `'gpt-4o'`, `'mistral-7b'`)
- `options` (object, optional): `{ agentName, creator, includeApiNotes }`
- Returns: `{ prompt, config, tier, modelInfo, reason }`

### `generatePrompt(configName, options)`

Generates a prompt for a specific config and tier.

- `configName` (string): Config name (e.g., `'glm'`, `'kimi'`, `'default'`)
- `options` (object, optional): `{ tier, agentName, creator, includeApiNotes }`
- Returns: `string` — The system prompt

### `listModels()`

Returns all registered models with their capabilities.

### `autoDetect(modelName)`

Returns detection info without generating the prompt.

- Returns: `{ config, tier, modelInfo, reason }`

## Creating a Custom Config

Create a new JSON file in `configs/`:

```json
{
  "name": "my-model",
  "label": "My Custom Model",
  "description": "Configuration for my custom LLM.",
  "model_family": "custom",
  "identity": {
    "agent_name": "MyAssistant",
    "creator": "My Company",
    "interface": "a software development environment"
  },
  "sections": {
    "identity": true, "behavior": true, "safety": true,
    "search": true, "copyright": true, "computer_use": true,
    "coding_agent": true, "tool_use": true
  },
  "tool_format": {
    "type": "native_function_calling",
    "function_call_syntax": "Use the standard function calling format.",
    "parameter_format": "JSON object in arguments field.",
    "multi_tool": "Supports parallel function calls."
  },
  "overrides": {},
  "features": { "web_search": true, "code_execution": true }
}
```

Then register your model in `src/model-registry.js`:

```javascript
'my-model-name': { contextWindow: 32768, minPromptTier: 'standard', functionCalling: true, config: 'my-model' },
```

## What Was Removed from Claude Fable 5

- Product information (Claude products, Anthropic branding, model strings)
- Anthropic reminders (image_reminder, cyber_warning, etc.)
- Artifacts system (Claude's specific rendering, React constraints)
- MCP Apps (Claude's third-party app suggestion system)
- Anthropic API in artifacts ("Claudeception")
- Claude-specific tools (ask_user_input, present_files, recipe_display, etc.)
- Claude-specific paths (/mnt/user-data/uploads, /mnt/skills/public, /home/claude)
- Network/filesystem configuration (Claude's allowed domains, read-only mounts)
- Memory system, persistent storage API
- Citation format (`{antml:cite}` tags)

## What Was Kept (Universal Principles)

- Behavior & tone (warm, professional, minimal formatting)
- Safety & refusal handling (no harmful content, user wellbeing)
- Search guidelines (when/how to search, evaluating results)
- Copyright compliance (quotation limits, paraphrasing rules)
- Computer use (file creation, artifact usage)
- Coding agent behavior (code quality, problem solving)
- Tool use (function calling, tool selection)
- Evenhandedness (political neutrality, multiple perspectives)
- Mistake handling (accountability, self-respect)

## License

MIT — see [LICENSE](LICENSE).

## Acknowledgments

Derived from the Claude Fable 5 system prompt. The universal principles are adapted from Anthropic's prompt engineering work, stripped of Claude/Anthropic-specific elements and made model-agnostic for the broader AI community. Claude Fable 5 and Claude are products of Anthropic. This project is not affiliated with or endorsed by Anthropic.

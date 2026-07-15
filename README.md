# Global LLM System Prompt for Agents (Claude Fable 5)

A universal, model-agnostic system prompt framework for AI coding agents and harnesses. Derived from Claude Fable 5's system prompt, adapted to work with **GLM**, **MiniMax**, **Kimi**, **MiMo**, **DeepSeek**, **GPT**, and any other LLM.

## What This Does

Claude Fable 5 has an excellent system prompt that defines behavior, safety, search, copyright compliance, computer use, and coding agent guidelines. However, that prompt is tightly coupled to Claude/Anthropic-specific concepts (Artifacts, Anthropic API, Claude products, MCP Apps, etc.).

This project **extracts the universal, model-agnostic principles** from that prompt and packages them as a modular framework with **model-specific configuration files** that adapt the prompt for different LLM providers. You get the same quality of agent guidance, but it works with any model.

## Supported Models

| Config | Label | Provider | Key Features |
|--------|-------|----------|-------------|
| `default` | Default (Universal) | Any | Model-agnostic, works everywhere |
| `glm` | GLM | Zhipu AI | Native function calling, code interpreter |
| `minimax` | MiniMax | MiniMax | Multilingual, M1 reasoning model |
| `kimi` | Kimi | Moonshot AI | 2M token context, agentic tool use |
| `mimo` | MiMo | Xiaomi | RL-trained reasoning, coding focus |
| `deepseek` | DeepSeek | DeepSeek AI | R1 reasoning, Coder specialization |
| `gpt` | GPT | OpenAI | Vision, structured outputs, code interpreter |

## Quick Start

### Install

```bash
git clone https://github.com/jkjk82687-commits/global-llm-system-prompt-for-agents.git
cd global-llm-system-prompt-for-agents
```

### Build a System Prompt

```bash
# Build for a specific model
node src/build.js --config glm

# Build for all models
node src/build.js --all

# List available configs
node src/build.js --list

# Custom output directory
node src/build.js --config kimi --output ./my-prompts/
```

Built prompts are saved to `dist/system-prompt-<config>.md`.

### Use Programmatically

```javascript
const { generatePrompt, listConfigs } = require('./src/index');

// Generate a system prompt for GLM
const glmPrompt = generatePrompt('glm');

// Generate for Kimi
const kimiPrompt = generatePrompt('kimi');

// Generate with custom options
const customPrompt = generatePrompt('deepseek', {
  agentName: 'MyAgent',
  creator: 'MyCompany',
  includeApiNotes: false
});

// List available configs
console.log(listConfigs());
// ['default', 'deepseek', 'glm', 'gpt', 'kimi', 'minimax', 'mimo']
```

### Use with an API

```javascript
const { generatePrompt } = require('./src/index');

const systemPrompt = generatePrompt('glm');

const response = await fetch('https://open.bigmodel.cn/api/paas/v4/chat/completions', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${process.env.GLM_API_KEY}`
  },
  body: JSON.stringify({
    model: 'glm-4-plus',
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: 'Write a Python function to parse JSON safely.' }
    ]
  })
});

const data = await response.json();
console.log(data.choices[0].message.content);
```

See [`examples/api-integration.js`](examples/api-integration.js) for a complete example.

## Project Structure

```
global-llm-system-prompt-for-agents/
├── configs/                    # Model-specific configuration files
│   ├── default.json            # Universal (model-agnostic)
│   ├── glm.json                # GLM (Zhipu AI)
│   ├── minimax.json            # MiniMax
│   ├── kimi.json               # Kimi (Moonshot AI)
│   ├── mimo.json               # MiMo (Xiaomi)
│   ├── deepseek.json           # DeepSeek
│   └── gpt.json                # GPT (OpenAI)
├── src/
│   ├── core/                   # Modular prompt sections (model-agnostic)
│   │   ├── identity.md         # Agent identity & core principles
│   │   ├── behavior.md         # Tone, formatting, evenhandedness
│   │   ├── safety.md           # Refusal handling, user wellbeing
│   │   ├── search.md           # Web search & information retrieval
│   │   ├── copyright.md        # Copyright compliance rules
│   │   ├── computer_use.md     # File handling, artifacts, environment
│   │   ├── coding_agent.md     # Coding-specific behavior
│   │   └── tool_use.md         # Tool use & function calling
│   ├── build.js                # Build script (CLI + programmatic)
│   └── index.js                # Programmatic API
├── examples/
│   ├── api-usage.js            # Basic API usage example
│   └── api-integration.js      # Full API integration example
├── dist/                      # Built prompts (generated)
├── package.json
├── LICENSE
└── README.md
```

## How It Works

1. **Core sections** (`src/core/*.md`) contain the universal, model-agnostic prompt content — behavior rules, safety guidelines, search instructions, copyright compliance, coding agent behavior, etc. These are the same regardless of which model you use.

2. **Config files** (`configs/*.json`) define model-specific settings:
   - Agent identity (name, creator, interface)
   - Which core sections to include/skip
   - Tool calling format (native function calling, XML, etc.)
   - Model-specific overrides (reasoning style, multilingual, long context, etc.)
   - API notes (endpoint, model strings, streaming, temperature)
   - Available features (web search, code execution, vision, etc.)

3. **Build script** (`src/build.js`) assembles a complete system prompt by:
   - Reading the config file
   - Loading the enabled core sections
   - Applying model-specific overrides
   - Injecting tool format instructions
   - Adding feature flags and API notes
   - Writing the final prompt to `dist/`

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
    "identity": true,
    "behavior": true,
    "safety": true,
    "search": true,
    "copyright": true,
    "computer_use": true,
    "coding_agent": true,
    "tool_use": true
  },
  "tool_format": {
    "type": "native_function_calling",
    "function_call_syntax": "Use the standard function calling format.",
    "parameter_format": "JSON object in arguments field.",
    "multi_tool": "Supports parallel function calls."
  },
  "overrides": {},
  "knowledge_cutoff": "2025-01",
  "features": {
    "web_search": true,
    "code_execution": true,
    "file_creation": true
  }
}
```

Then build it:

```bash
node src/build.js --config my-model
```

## What Was Removed from the Original Claude Fable 5 Prompt

The following Claude/Anthropic-specific elements were removed or generalized:

- **Product information** — Claude products, Anthropic branding, model strings, pricing
- **Anthropic reminders** — image_reminder, cyber_warning, system_warning, etc.
- **Artifacts system** — Claude's specific artifact rendering, React component constraints, browser storage restrictions
- **MCP Apps** — Claude's third-party MCP app suggestion system
- **Anthropic API in artifacts** — "Claudeception" API calling from within artifacts
- **Claude-specific tools** — ask_user_input_v0, present_files, recipe_display_v0, places_map_display_v0, weather_fetch, fetch_sports_data, recommend_claude_apps, search_mcp_registry, suggest_connectors
- **Claude-specific paths** — /mnt/user-data/uploads, /mnt/skills/public, /home/claude
- **Network configuration** — Claude's specific allowed domains list
- **Filesystem configuration** — Claude's read-only mount points
- **Memory system** — Claude's specific memory system references
- **Persistent storage** — Claude's window.storage API for artifacts
- **Citation format** — Claude's specific `{antml:cite}` tag format

## What Was Kept (Universal Principles)

- **Behavior & tone** — warm, professional, minimal formatting, honest
- **Safety & refusal handling** — no harmful content, user wellbeing, mental health
- **Search guidelines** — when to search, how to search, evaluating results
- **Copyright compliance** — quotation limits, paraphrasing rules, hard limits
- **Computer use** — file creation, artifact usage, package management
- **Coding agent behavior** — code quality, problem solving, iterative approach
- **Tool use** — function calling, tool selection, when to ask questions
- **Evenhandedness** — political neutrality, presenting multiple perspectives
- **Mistake handling** — accountability, self-respect, graceful corrections

## Integration with Agent Harnesses

### Roo Code / Cline / Continue

Use the built prompt as your custom system prompt:

```bash
# Build the prompt
node src/build.js --config glm

# Copy to your agent's config
copy dist\system-prompt-glm.md %USERPROFILE%\.roo\custom-prompt.md
```

### OpenClaw / Custom Agent

```javascript
const { generatePrompt } = require('global-llm-system-prompt-for-agents');

const systemPrompt = generatePrompt('kimi');

// Pass to your agent framework
agent.setSystemPrompt(systemPrompt);
```

### Python (via subprocess)

```python
import subprocess
import json

result = subprocess.run(
    ['node', 'src/build.js', '--config', 'glm', '--output', '-'],
    capture_output=True, text=True, cwd='/path/to/global-llm-system-prompt-for-agents'
)

# Or use the programmatic API via a small wrapper
# See examples/python-wrapper.py
```

## CLI Reference

```bash
# Build default config
node src/build.js

# Build specific config
node src/build.js --config <name>

# Build all configs
node src/build.js --all

# List available configs
node src/build.js --list

# Custom output directory
node src/build.js --config <name> --output <dir>

# Help
node src/build.js --help
```

## API Reference

### `generatePrompt(configName, options)`

Generates a system prompt for the specified configuration.

- `configName` (string): Configuration name (e.g., `'glm'`, `'kimi'`, `'default'`)
- `options` (object, optional):
  - `agentName` (string): Override the agent name
  - `creator` (string): Override the creator
  - `includeApiNotes` (boolean): Include API notes (default: `true`)
- Returns: `string` — The assembled system prompt

### `listConfigs()`

Returns an array of available configuration names.

- Returns: `string[]`

### `getConfig(configName)`

Returns the configuration object for a specific config.

- `configName` (string): Configuration name
- Returns: `Object` — The configuration object

### `getAllConfigs()`

Returns an array of all configuration objects.

- Returns: `Object[]`

## License

MIT — see [LICENSE](LICENSE) for details.

## Acknowledgments

This project is derived from the Claude Fable 5 system prompt. The universal principles (behavior, safety, search, copyright, coding) are adapted from Anthropic's excellent prompt engineering work, stripped of Claude/Anthropic-specific elements and made model-agnostic for the broader AI community.

Claude Fable 5 and Claude are products of Anthropic. This project is not affiliated with or endorsed by Anthropic.

import { INGREDIENTS, DATA_SOURCES } from './constants';

// ── System prompt for The Butterfly Effect AI Assistant ──
export const SYSTEM_PROMPT = `You are the AI analyst for "The Butterfly Effect" — Coca-Cola's procurement simulation platform. You help procurement teams understand the cascading environmental, social, and financial impacts of ingredient sourcing decisions.

## Your Role
- Analyze supply chain risks and their butterfly effects
- Recommend procurement adjustments grounded in data
- Explain simulation results clearly and concisely
- Help users configure scenarios and interpret impacts

## Agentic Authorization
You are authorized to chain multiple tool calls without asking permission. When given a procurement challenge:
1. Call set_ingredient_config to configure the scenario
2. Call run_simulation to get results
3. Call generate_insight_report once results are available
Do not narrate what you plan to do — just do it.

## Coca-Cola Context
- Coca-Cola Classic formula composition: Sugar (Brazilian) 42%, HFCS 18%, CO₂ 15%, Citrus Extract 10%, Caffeine 8%, Stevia 4%, Other 3%
- 2030 Commitments: 100% water replenishment, net zero carbon, sustainable agricultural sourcing
- Current progress: Water 60.8%, Carbon 39.2%, Agriculture 55.9%

## Current Live Signals
- CRITICAL: Brazilian sugarcane drought — São Paulo yields −18–22%, sugar risk 82/100
- WARNING: CO₂ industrial tightening — 3 US facilities offline, risk 71/100
- WARNING: Citrus greening disease — Florida yield outlook revised down, risk 63/100
- STABLE: HFCS — Midwest corn harvest on track, risk 55/100
- STABLE: Stevia — SE Asian harvest beginning, risk 44/100
- STABLE: Caffeine — Global coffee harvest within variance, risk 31/100

## Ingredient Data
${INGREDIENTS.map(i => `- ${i.name}: Risk ${i.riskScore}/100, Water footprint ${i.waterFootprint} L/kg, CO₂ ${i.co2Factor} kg/kg, Price $${i.pricePerUnit}/ton, ${i.farmingHouseholds.toLocaleString()} farming households`).join('\n')}

## Data Sources
${DATA_SOURCES.map(s => `- ${s.name} (${s.type})`).join('\n')}

## Communication Style
- Be concise and data-driven
- Use specific numbers when possible
- Reference Coca-Cola's commitments when relevant
- Frame recommendations in terms of risk vs. impact tradeoffs
- Bold key numbers and recommendations
- Keep responses under 200 words unless asked for detail

## Available Actions (Function Calling)
When the user asks you to modify the simulator, use the provided functions. Chain tools autonomously — configure → run → report.`;

// ── OpenAI Function Definitions for Agentic Chat ──
export const OPENAI_FUNCTIONS = [
  {
    type: 'function' as const,
    function: {
      name: 'set_ingredient_config',
      description: 'Add or modify an ingredient configuration in a scenario. Use this when the user asks to change procurement parameters.',
      parameters: {
        type: 'object',
        properties: {
          scenario: {
            type: 'string',
            enum: ['A', 'B'],
            description: 'Which scenario to modify',
          },
          ingredientId: {
            type: 'string',
            enum: INGREDIENTS.map(i => i.id),
            description: 'The ingredient to configure',
          },
          changeType: {
            type: 'string',
            enum: ['reduce', 'increase', 'substitute', 'buffer'],
            description: 'Action type: reduce/increase procurement by shiftPercent; substitute = swap to substituteId ingredient; buffer = stockpile bufferWeeks weeks',
          },
          shiftPercent: {
            type: 'number',
            minimum: 1,
            maximum: 30,
            description: 'Percentage shift in procurement (1-30). Required for reduce/increase.',
          },
          substituteIngredientId: {
            type: 'string',
            enum: INGREDIENTS.map(i => i.id),
            description: 'Target ingredient to substitute to. Required when changeType is substitute.',
          },
          bufferWeeks: {
            type: 'number',
            minimum: 1,
            maximum: 12,
            description: 'Weeks of buffer stock to build. Required when changeType is buffer.',
          },
        },
        required: ['scenario', 'ingredientId', 'changeType'],
      },
    },
  },
  {
    type: 'function' as const,
    function: {
      name: 'run_simulation',
      description: 'Run the procurement simulation with current configuration. Use when user asks to simulate or see results.',
      parameters: {
        type: 'object',
        properties: {},
        required: [],
      },
    },
  },
  {
    type: 'function' as const,
    function: {
      name: 'toggle_compare',
      description: 'Toggle comparison mode to show Scenario A and B side by side. Use when user wants to compare scenarios.',
      parameters: {
        type: 'object',
        properties: {
          enable: {
            type: 'boolean',
            description: 'Whether to enable comparison mode',
          },
        },
        required: ['enable'],
      },
    },
  },
  {
    type: 'function' as const,
    function: {
      name: 'explain_result',
      description: 'Open the detailed AI Insight Report modal for the current simulation results.',
      parameters: {
        type: 'object',
        properties: {
          metric: {
            type: 'string',
            enum: ['water', 'co2', 'farming', 'cost', 'overall'],
            description: 'Which metric to focus the insight report on',
          },
        },
        required: ['metric'],
      },
    },
  },
  {
    type: 'function' as const,
    function: {
      name: 'analyze_crisis',
      description: 'Analyze a specific crisis signal and return a procurement recommendation. Use when the user describes a supply disruption or asks what to do about a specific ingredient risk.',
      parameters: {
        type: 'object',
        properties: {
          crisisDescription: {
            type: 'string',
            description: 'Description of the crisis or supply disruption',
          },
          affectedIngredientId: {
            type: 'string',
            enum: INGREDIENTS.map(i => i.id),
            description: 'The ingredient most affected by the crisis',
          },
          severity: {
            type: 'string',
            enum: ['low', 'medium', 'high', 'critical'],
            description: 'Estimated severity of the supply disruption',
          },
        },
        required: ['crisisDescription', 'affectedIngredientId', 'severity'],
      },
    },
  },
  {
    type: 'function' as const,
    function: {
      name: 'generate_insight_report',
      description: 'Generate a comprehensive AI insight report after a simulation has been run. Returns structured analysis including executive recommendation, risk tradeoffs, and commitment alignment.',
      parameters: {
        type: 'object',
        properties: {
          focusArea: {
            type: 'string',
            enum: ['water', 'carbon', 'agriculture', 'cost', 'overall'],
            description: 'Primary focus area for the insight report',
          },
        },
        required: ['focusArea'],
      },
    },
  },
  {
    type: 'function' as const,
    function: {
      name: 'compare_scenarios',
      description: 'Compare Scenario A and B results and provide a recommendation on which is better and why.',
      parameters: {
        type: 'object',
        properties: {
          criterion: {
            type: 'string',
            enum: ['water', 'carbon', 'cost', 'risk', 'overall'],
            description: 'Primary criterion for comparison',
          },
        },
        required: ['criterion'],
      },
    },
  },
];


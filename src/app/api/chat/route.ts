import { NextResponse } from 'next/server';
import OpenAI from 'openai';
import { SYSTEM_PROMPT, OPENAI_FUNCTIONS } from '@/lib/openai';
import { INGREDIENTS, COMMITMENTS } from '@/lib/constants';
import type { InsightReport } from '@/types';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY || '',
});

// ── Server-side tool execution helpers ──

async function executeAnalyzeCrisis(args: {
  crisisDescription: string;
  affectedIngredientId: string;
  severity: string;
}, context: Record<string, unknown>): Promise<string> {
  const ingredient = INGREDIENTS.find(i => i.id === args.affectedIngredientId);
  const prompt = `You are analyzing a supply chain crisis for Coca-Cola procurement.

Crisis: ${args.crisisDescription}
Affected Ingredient: ${ingredient?.name ?? args.affectedIngredientId} (Risk: ${ingredient?.riskScore}/100)
Severity: ${args.severity}
Current simulator state: ${JSON.stringify(context, null, 2)}

Provide a concise procurement recommendation (under 100 words). Include:
1. Immediate action (reduce/substitute/buffer)
2. Quantified impact estimate
3. Which alternate supplier to consider if applicable

Be specific with numbers.`;

  const resp = await openai.chat.completions.create({
    model: 'gpt-4o',
    messages: [{ role: 'user', content: prompt }],
    max_tokens: 200,
    temperature: 0.5,
  });
  return resp.choices[0].message.content ?? 'Crisis analysis unavailable.';
}

async function executeGenerateInsightReport(
  args: { focusArea: string },
  context: Record<string, unknown>
): Promise<InsightReport> {
  const resultA = context.resultA as Record<string, unknown> | null;
  if (!resultA) {
    return {
      executiveAction: 'Run a simulation first to generate an insight report.',
      justification: '',
      tradeoffs: '',
      commitmentAlignment: '',
      sources: 'Water Footprint Network · FAO AQUASTAT · IPCC AR6',
      confidence: 0,
    };
  }

  const prompt = `You are generating a structured AI Insight Report for a Coca-Cola procurement simulation.

Focus area: ${args.focusArea}
Simulation results: ${JSON.stringify(resultA, null, 2)}
Coca-Cola 2030 commitments: Water Replenishment ${COMMITMENTS.waterReplenishment.current}% (target 100%), Net Zero Carbon ${COMMITMENTS.netZeroCarbon.current}% (target 100%), Sustainable Ag ${COMMITMENTS.sustainableAg.current}% (target 100%)
Config: ${JSON.stringify(context.scenarioA, null, 2)}

Return a JSON object with these exact fields:
{
  "executiveAction": "One bold headline recommendation (under 20 words)",
  "justification": "2-3 sentences with specific numbers from the simulation justifying the recommendation",
  "tradeoffs": "2-3 bullet points covering: key gains, key risks, mitigations",
  "commitmentAlignment": "1-2 sentences on how this advances or hinders the 2030 commitments",
  "sources": "Comma-separated data sources used",
  "confidence": <number 65-95 based on data quality>
}

Return ONLY valid JSON.`;

  const resp = await openai.chat.completions.create({
    model: 'gpt-4o',
    messages: [{ role: 'user', content: prompt }],
    max_tokens: 500,
    temperature: 0.4,
    response_format: { type: 'json_object' },
  });

  try {
    const parsed = JSON.parse(resp.choices[0].message.content ?? '{}') as InsightReport;
    return parsed;
  } catch {
    return {
      executiveAction: 'Insight generation failed — please retry.',
      justification: resp.choices[0].message.content ?? '',
      tradeoffs: '',
      commitmentAlignment: '',
      sources: 'Water Footprint Network · FAO AQUASTAT · IPCC AR6',
      confidence: 70,
    };
  }
}

async function executeCompareScenarios(
  args: { criterion: string },
  context: Record<string, unknown>
): Promise<string> {
  const { resultA, resultB, scenarioA, scenarioB } = context;
  if (!resultA || !resultB) {
    return 'Both scenarios need simulation results for comparison. Enable compare mode and run the simulation.';
  }

  const prompt = `Compare these two Coca-Cola procurement scenarios on criterion: ${args.criterion}

Scenario A config: ${JSON.stringify(scenarioA, null, 2)}
Scenario A results: ${JSON.stringify(resultA, null, 2)}

Scenario B config: ${JSON.stringify(scenarioB, null, 2)}
Scenario B results: ${JSON.stringify(resultB, null, 2)}

Provide a concise comparison (under 120 words) stating which scenario is better for ${args.criterion} and why, with specific numbers.`;

  const resp = await openai.chat.completions.create({
    model: 'gpt-4o',
    messages: [{ role: 'user', content: prompt }],
    max_tokens: 250,
    temperature: 0.5,
  });
  return resp.choices[0].message.content ?? 'Comparison unavailable.';
}

// ── Main POST handler ──

export async function POST(request: Request) {
  try {
    const { messages, context } = await request.json() as {
      messages: Array<{ role: string; content: string }>;
      context: Record<string, unknown>;
    };

    // Demo mode guard
    if (!process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY === 'sk-your-key-here') {
      return NextResponse.json({
        message: "Running in demo mode (no OpenAI key). Add your key to `.env.local` for full AI capabilities.",
        actions: [],
      });
    }

    const contextPrompt = `${SYSTEM_PROMPT}\n\n## Current Simulation State\n${JSON.stringify(context, null, 2)}`;

    // Build working message list for the agentic loop
    const workingMessages: OpenAI.Chat.ChatCompletionMessageParam[] = [
      { role: 'system', content: contextPrompt },
      ...messages.slice(-10) as OpenAI.Chat.ChatCompletionMessageParam[],
    ];

    const actions: Array<{ type: string; payload?: Record<string, unknown> }> = [];
    let finalMessage = '';
    const MAX_ITERATIONS = 3;

    // ── 3-iteration agentic loop ──
    for (let i = 0; i < MAX_ITERATIONS; i++) {
      const response = await openai.chat.completions.create({
        model: 'gpt-4o',
        messages: workingMessages,
        tools: OPENAI_FUNCTIONS,
        tool_choice: 'auto',
        temperature: 0.7,
        max_tokens: 1200,
      });

      const choice = response.choices[0];

      // No tool calls → final response, break
      if (!choice.message.tool_calls || choice.message.tool_calls.length === 0) {
        finalMessage = choice.message.content ?? '';
        break;
      }

      // Push assistant's message with tool_calls into working history
      workingMessages.push(choice.message);

      // Process each tool call
      for (const toolCall of choice.message.tool_calls) {
        if (!('function' in toolCall)) continue;
        const fn = (toolCall as { function: { name: string; arguments: string }; id: string }).function;
        const args = JSON.parse(fn.arguments) as Record<string, unknown>;
        let toolResultContent = '';

        if (fn.name === 'analyze_crisis') {
          // Server-side: run analysis and inject result
          toolResultContent = await executeAnalyzeCrisis(
            args as Parameters<typeof executeAnalyzeCrisis>[0],
            context
          );
        } else if (fn.name === 'generate_insight_report') {
          // Server-side: generate structured report and send as special action
          const report = await executeGenerateInsightReport(
            args as Parameters<typeof executeGenerateInsightReport>[0],
            context
          );
          actions.push({ type: 'insight_report', payload: report as unknown as Record<string, unknown> });
          toolResultContent = `Insight report generated: "${report.executiveAction}"`;
        } else if (fn.name === 'compare_scenarios') {
          // Server-side: compare and inject result
          toolResultContent = await executeCompareScenarios(
            args as Parameters<typeof executeCompareScenarios>[0],
            context
          );
        } else {
          // Client-side mutation tools — queue for client execution
          switch (fn.name) {
            case 'set_ingredient_config':
              actions.push({ type: 'set_config', payload: args });
              toolResultContent = `Queued: ingredient config updated for ${args.ingredientId ?? 'ingredient'} in Scenario ${args.scenario ?? 'A'}.`;
              break;
            case 'run_simulation':
              actions.push({ type: 'run_simulation' });
              toolResultContent = 'Queued: simulation will run on client.';
              break;
            case 'toggle_compare':
              actions.push({ type: 'toggle_compare', payload: args });
              toolResultContent = `Queued: compare mode ${args.enable ? 'enabled' : 'disabled'}.`;
              break;
            case 'explain_result':
              actions.push({ type: 'explain_result', payload: args });
              toolResultContent = 'Queued: insight report modal will open on client.';
              break;
            default:
              toolResultContent = 'Unknown tool.';
          }
        }

        // Add tool result to working messages
        workingMessages.push({
          role: 'tool',
          tool_call_id: toolCall.id,
          content: toolResultContent,
        });
      }

      // After all tool calls processed: if last iteration, get a final response
      if (i === MAX_ITERATIONS - 1) {
        const finalResp = await openai.chat.completions.create({
          model: 'gpt-4o',
          messages: workingMessages,
          temperature: 0.7,
          max_tokens: 300,
        });
        finalMessage = finalResp.choices[0].message.content ?? '';
      }
    }

    return NextResponse.json({
      message: finalMessage || "Done! I've updated the simulator.",
      actions,
    });
  } catch (error) {
    console.error('OpenAI API error:', error);
    return NextResponse.json({
      message: "I encountered an issue connecting to the AI service. The simulator still works with built-in calculations — try running a simulation directly.",
      actions: [],
    });
  }
}


import { NextResponse } from 'next/server';
import OpenAI from 'openai';
import { COMMITMENTS } from '@/lib/constants';
import type { InsightReport } from '@/types';

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY || '' });

export async function POST(request: Request) {
  try {
    const { resultA, scenarioA } = await request.json() as {
      resultA: Record<string, unknown>;
      scenarioA: Record<string, unknown>;
    };

    // Demo mode
    if (!process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY === 'sk-your-key-here') {
      const demo: InsightReport = {
        executiveAction: 'Reduce cane sugar by 10% and shift to beet sugar to cut water usage by 18%.',
        justification: 'The simulation shows a 18% reduction in water footprint (−0.43 m³/unit) by switching 10% of cane sugar volume to beet sugar. Cane sugar carries a 3.5× higher water intensity, so even a partial substitution materially moves the needle on the Guarani Aquifer stress metric.',
        tradeoffs: '- **Gain:** Water footprint −18%, CO₂ footprint −4%, cost neutral\n- **Risk:** Beet sugar price volatility in Q1/Q2; supplier contracts need 90-day notice\n- **Mitigation:** Hedge 30% of beet sugar volume at forward rate; build 6-week buffer stock before transition',
        commitmentAlignment: 'This action advances the Water Replenishment commitment (+3 pp toward the 100% target) and incrementally supports Net Zero Carbon through reduced agricultural transport emissions.',
        sources: 'Water Footprint Network · FAO AQUASTAT · IPCC AR6 · Coca-Cola 2030 TCFD Report',
        confidence: 78,
      };
      return NextResponse.json(demo);
    }

    const prompt = `You are generating a structured AI Insight Report for a Coca-Cola procurement simulation.

Focus area: overall sustainability and financial impact
Simulation results: ${JSON.stringify(resultA, null, 2)}
Coca-Cola 2030 commitments: Water Replenishment ${COMMITMENTS.waterReplenishment.current}% (target 100%), Net Zero Carbon ${COMMITMENTS.netZeroCarbon.current}% (target 100%), Sustainable Ag ${COMMITMENTS.sustainableAg.current}% (target 100%)
Scenario config: ${JSON.stringify(scenarioA, null, 2)}

Return a JSON object with these exact fields:
{
  "executiveAction": "One bold headline recommendation (under 20 words)",
  "justification": "2-3 sentences with specific numbers from the simulation justifying the recommendation",
  "tradeoffs": "2-3 bullet points (use '- **Label:** text' format) covering: key gains, key risks, mitigations",
  "commitmentAlignment": "1-2 sentences on how this advances or hinders the 2030 commitments",
  "sources": "Comma-separated data sources used",
  "confidence": <number 65-95 based on data quality>
}

Return ONLY valid JSON.`;

    const resp = await openai.chat.completions.create({
      model: 'gpt-4o',
      messages: [{ role: 'user', content: prompt }],
      max_tokens: 600,
      temperature: 0.4,
      response_format: { type: 'json_object' },
    });

    const parsed = JSON.parse(resp.choices[0].message.content ?? '{}') as InsightReport;
    return NextResponse.json(parsed);
  } catch (err) {
    console.error('/api/insight error:', err);
    return NextResponse.json(
      { error: 'Failed to generate insight report.' },
      { status: 500 }
    );
  }
}

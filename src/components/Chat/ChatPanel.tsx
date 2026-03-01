'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { useStore } from '@/lib/store';
import { ChatMessage, SimulationLogEntry, InsightReport } from '@/types';
import { formatWater, formatCO2, formatCost, formatFarming } from '@/lib/simulation';

function chipStyle(type: string) {
  switch (type) {
    case 'water': return { background: 'var(--blue-dim)', color: 'var(--blue)', border: '1px solid rgba(74,124,219,0.15)' };
    case 'carbon': return { background: 'var(--green-dim)', color: 'var(--green)', border: '1px solid rgba(74,124,89,0.15)' };
    case 'agri': return { background: 'var(--amber-dim)', color: 'var(--amber)', border: '1px solid rgba(201,150,58,0.15)' };
    case 'risk': return { background: 'var(--accent-dim)', color: 'var(--accent)', border: '1px solid rgba(201,100,66,0.15)' };
    default: return {};
  }
}

function parseMarkdown(text: string): string {
  const lines = text.split('\n');
  const processed = lines.map(line => {
    const bullet = line.match(/^[-•▸]\s+(.+)/);
    if (bullet) {
      return `<li style="margin:2px 0;padding-left:4px">${bullet[1].replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')}</li>`;
    }
    return line.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
  });
  // Wrap consecutive <li> runs in <ul>
  let html = '';
  let inList = false;
  for (const p of processed) {
    if (p.startsWith('<li')) {
      if (!inList) { html += '<ul style="margin:4px 0;padding-left:16px">'; inList = true; }
      html += p;
    } else {
      if (inList) { html += '</ul>'; inList = false; }
      html += p + '<br/>';
    }
  }
  if (inList) html += '</ul>';
  return html;
}

export default function ChatPanel() {
  const {
    messages, addMessage, chatTab, setChatTab,
    scenarioA, scenarioB, comparing, resultA, resultB,
    simStatus, runSim, toggleCompare,
    updateIngredientA, updateIngredientB, addIngredientA,
    simulationLog, restoreScenario,
    setInsightReport, toggleInsightModal,
  } = useStore();

  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom]);

  // When simulation completes, inject AI recommendation into chat
  useEffect(() => {
    if (simStatus === 'complete' && resultA) {
      const recMsg: ChatMessage = {
        id: `rec-${Date.now()}`,
        role: 'assistant',
        content: generateRecommendation(resultA, resultB),
        timestamp: new Date(),
        isRecommendation: true,
      };

      // Check if we already have a recent recommendation
      const lastMsg = messages[messages.length - 1];
      if (!lastMsg?.isRecommendation) {
        setTimeout(() => addMessage(recMsg), 800);
      }
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [simStatus]);

  function generateRecommendation(resA: typeof resultA, resB: typeof resultB): string {
    if (!resA) return '';

    let rec = `**🦋 Butterfly Effect Analysis Complete**\n\n`;

    if (resA.waterSaved > 500000) {
      rec += `Proceed with a **gradual reduction** of Brazilian sugar procurement. At the current configuration, water savings of approximately **${formatWater(resA.waterSaved)}** are secured in the Guarani Aquifer basin while avoiding over-reliance on alternative supply chains.\n\n`;
    } else {
      rec += `The current configuration yields modest water savings of **${formatWater(resA.waterSaved)}**. Consider increasing the procurement shift for greater environmental impact.\n\n`;
    }

    rec += `**Key impacts:** ${formatCO2(resA.co2Avoided)} CO₂ avoided, ${formatFarming(resA.farmingImpact)} farming households affected, ${formatCost(resA.procurementCostDelta)} cost delta per 1,000 gal.\n\n`;

    rec += `**Issue a ${resA.secondOrder.supplierNotice} advance procurement signal** to existing suppliers to protect farming communities — consistent with Coca-Cola's commitment to sustainable agricultural sourcing.\n\n`;

    if (resB) {
      rec += `**Scenario comparison:** Scenario B shows ${resB.waterSaved > resA.waterSaved ? 'greater' : 'lesser'} environmental impact but ${Math.abs(resB.procurementCostDelta) > Math.abs(resA.procurementCostDelta) ? 'higher cost exposure' : 'better cost efficiency'}. `;
      if (resB.farmingImpact > resA.farmingImpact * 1.3) {
        rec += `Note: Scenario B affects significantly more farming households (${formatFarming(resB.farmingImpact)}) — a longer transition window is recommended.`;
      }
    }

    rec += `\n\n*Sources: Water Footprint Network · FAO AQUASTAT · IPCC AR6 · USDA*`;

    return rec;
  }

  async function handleSend() {
    const text = input.trim();
    if (!text || isLoading) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: text,
      timestamp: new Date(),
    };
    addMessage(userMsg);
    setInput('');
    setIsLoading(true);

    try {
      const context = {
        scenarioA,
        scenarioB,
        comparing,
        resultA,
        resultB,
        simStatus,
      };

      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [...messages, userMsg].map(m => ({
            role: m.role,
            content: m.content,
          })),
          context,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to get response');
      }

      const data = await response.json();

      // Handle function calls (agentic actions)
      if (data.actions && data.actions.length > 0) {
        for (const action of data.actions) {
          handleAIAction(action);
        }
      }

      // Add AI response
      const aiMsg: ChatMessage = {
        id: `ai-${Date.now()}`,
        role: 'assistant',
        content: data.message || 'I\'ve processed your request.',
        timestamp: new Date(),
        isAction: data.actions && data.actions.length > 0,
        actionType: data.actions?.[0]?.type,
      };
      addMessage(aiMsg);
    } catch {
      // Fallback response when API is not configured
      const fallbackMsg: ChatMessage = {
        id: `ai-${Date.now()}`,
        role: 'assistant',
        content: generateFallbackResponse(text),
        timestamp: new Date(),
      };
      addMessage(fallbackMsg);
    } finally {
      setIsLoading(false);
    }
  }

  function handleAIAction(action: { type: string; payload?: Record<string, unknown> }) {
    switch (action.type) {
      case 'set_config': {
        const { scenario, ingredientId, changeType, shiftPercent } = action.payload || {};
        if (scenario === 'B') {
          updateIngredientB(0, {
            ingredientId: ingredientId as string,
            changeType: changeType as 'reduce' | 'increase',
            shiftPercent: shiftPercent as number,
          });
        } else {
          updateIngredientA(0, {
            ingredientId: ingredientId as string,
            changeType: changeType as 'reduce' | 'increase',
            shiftPercent: shiftPercent as number,
          });
        }
        break;
      }
      case 'run_simulation':
        setTimeout(() => runSim(), 500);
        break;
      case 'toggle_compare':
        if (!comparing) toggleCompare();
        break;
      case 'explain_result':
        toggleInsightModal();
        break;
      case 'insight_report': {
        const report = action.payload as unknown as InsightReport;
        setInsightReport(report);
        toggleInsightModal();
        break;
      }
      default:
        break;
    }
  }

  function generateFallbackResponse(userText: string): string {
    const lower = userText.toLowerCase();

    if (lower.includes('water footprint') || lower.includes('water')) {
      return "Brazilian sugarcane has a water footprint of **1,782 L/kg** compared to stevia at **400 L/kg** — a 4.5x difference. At current procurement volumes, a 10% shift saves approximately **1.1M m³** annually in the Guarani Aquifer basin. Want me to run this scenario?";
    }
    if (lower.includes('farming') || lower.includes('community') || lower.includes('household')) {
      return "Scenario A with a gradual 10% shift affects ~**340,000 farming households** but with a 6-month advance notice, income stability is preserved. A 15% shift (Scenario B) impacts **510,000 HH** and requires at least 9 months transition time. The lower-impact path better aligns with Coca-Cola's sustainable agriculture commitments.";
    }
    if (lower.includes('cost') || lower.includes('price') || lower.includes('budget')) {
      return "At 10% reduction, procurement costs decrease by approximately **−$4.20/1,000 gal** due to reduced spot-market exposure. At 15%, costs actually increase by **+$2.10/1,000 gal** because the abrupt shift forces spot purchases at premium rates.";
    }
    if (lower.includes('compare') || lower.includes('scenario b')) {
      return "I'll set up **Scenario B** for comparison. Toggle the Compare button in the toolbar, then hit Run Simulation to see both cascades side by side.";
    }
    if (lower.includes('run') || lower.includes('simulate')) {
      return "Click **Run Simulation** in the toolbar, or I can run it for you. The simulation uses hardcoded coefficients from Water Footprint Network, FAO, and IPCC AR6 data to compute cascading impacts.";
    }
    if (lower.includes('reduce') || lower.includes('increase') || lower.includes('%')) {
      return "I can adjust the procurement shift for you. Currently configured at **10% reduction** of Brazilian sugar. What percentage and ingredient would you like to test?";
    }

    return "I can help you explore supply chain scenarios, analyze risk impacts, or configure the simulator. Try asking about **water footprints**, **farming community impacts**, or **cost comparisons** between different procurement strategies.";
  }

  function handleSuggestion(text: string) {
    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: text,
      timestamp: new Date(),
    };
    addMessage(userMsg);

    setTimeout(() => {
      const fallbackMsg: ChatMessage = {
        id: `ai-${Date.now()}`,
        role: 'assistant',
        content: generateFallbackResponse(text),
        timestamp: new Date(),
      };
      addMessage(fallbackMsg);
    }, 600);
  }

  const suggestions = simStatus === 'complete'
    ? [
      'Which scenario better protects farming communities?',
      'What are the cost implications of Scenario B?',
      'How does this affect our 2030 water targets?',
    ]
    : [
      "What's the water footprint of Brazilian sugar vs stevia?",
      'Which scenario better protects farming communities?',
      'Show me the lowest-risk configuration',
    ];

  return (
    <aside className="chat-panel">
      {/* Tabs */}
      <div className="chat-tab-bar">
        <button
          className={`chat-tab ${chatTab === 'assistant' ? 'active' : ''}`}
          onClick={() => setChatTab('assistant')}
        >
          AI Assistant
        </button>
        <button
          className={`chat-tab ${chatTab === 'history' ? 'active' : ''}`}
          onClick={() => setChatTab('history')}
        >
          History
        </button>
      </div>

      {/* ASSISTANT TAB */}
      {chatTab === 'assistant' && (
        <>
          <div style={{
            flex: 1, overflowY: 'auto', padding: 12,
            display: 'flex', flexDirection: 'column', gap: 10,
          }}>
            {messages.map((msg) => (
              <div
                key={msg.id}
                style={{
                  display: 'flex', flexDirection: 'column', gap: 3,
                  alignItems: msg.role === 'user' ? 'flex-end' : 'flex-start',
                }}
              >
                {msg.isRecommendation ? (
                  <div className="bubble bubble-rec" style={{ maxWidth: '95%', padding: 14 }}>
                    <div style={{
                      display: 'flex', alignItems: 'center', gap: 6,
                      marginBottom: 8,
                    }}>
                      <div style={{
                        width: 17, height: 17, borderRadius: '50%',
                        background: 'linear-gradient(135deg, var(--accent), var(--accent2))',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: 8, color: 'white',
                        animation: 'orbglow 3s ease-in-out infinite',
                      }}>
                        ✦
                      </div>
                      <span style={{
                        fontFamily: "'Inter', sans-serif", fontSize: 10,
                        letterSpacing: '0.02em', color: 'var(--text3)',
                        fontWeight: 500, fontStyle: 'normal',
                      }}>
                        AI Recommendation
                      </span>
                    </div>
                    <div dangerouslySetInnerHTML={{ __html: parseMarkdown(msg.content) }} />
                  </div>
                ) : (
                  <div className={`bubble ${msg.role === 'user' ? 'bubble-user' : 'bubble-ai'}`}>
                    {msg.isAction && (
                      <div style={{
                        fontSize: 10, fontFamily: "'Inter', sans-serif",
                        color: msg.role === 'user' ? 'rgba(255,255,255,0.7)' : 'var(--accent)',
                        marginBottom: 4,
                      }}>
                        ⚡ Action Executed
                      </div>
                    )}
                    <div dangerouslySetInnerHTML={{ __html: parseMarkdown(msg.content) }} />
                  </div>
                )}
                <div style={{
                  fontFamily: "'Inter', sans-serif", fontSize: 9,
                  color: 'var(--text4)',
                }}>
                  {new Intl.DateTimeFormat('en-US', { hour: '2-digit', minute: '2-digit', hour12: true }).format(msg.timestamp)}
                </div>
              </div>
            ))}

            {isLoading && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 3, alignItems: 'flex-start' }}>
                <div className="bubble bubble-ai" style={{ display: 'flex', gap: 4, padding: '12px 16px' }}>
                  <div style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--text4)', animation: 'blink 1s ease infinite' }} />
                  <div style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--text4)', animation: 'blink 1s ease infinite 0.2s' }} />
                  <div style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--text4)', animation: 'blink 1s ease infinite 0.4s' }} />
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Suggestions */}
          <div style={{
            padding: '8px 12px', borderTop: '1px solid var(--border)',
            display: 'flex', flexDirection: 'column', gap: 5, flexShrink: 0,
          }}>
            <div style={{
              fontFamily: "'Inter', sans-serif", fontSize: 10,
              letterSpacing: '0.02em', color: 'var(--text4)',
              fontWeight: 500,
            }}>
              Try asking
            </div>
            {suggestions.map((s) => (
              <div key={s} className="sugg" onClick={() => handleSuggestion(s)}>
                {s}
              </div>
            ))}
          </div>

          {/* Input */}
          <div style={{
            padding: '10px 12px', borderTop: '1px solid var(--border)',
            background: 'var(--surface2)', flexShrink: 0,
          }}>
            <div style={{ display: 'flex', gap: 7, alignItems: 'flex-end' }}>
              <textarea
                ref={inputRef}
                value={input}
                onChange={(e) => {
                  setInput(e.target.value);
                  const el = e.target;
                  el.style.height = 'auto';
                  el.style.height = Math.min(el.scrollHeight, 120) + 'px';
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSend();
                  }
                }}
                placeholder="Ask anything or request a scenario update…"
                rows={1}
                className="chat-input"
              />
              <button
                onClick={handleSend}
                disabled={isLoading || !input.trim()}
                className="chat-send-btn"
              >
                →
              </button>
            </div>
          </div>
        </>
      )}

      {/* HISTORY TAB */}
      {chatTab === 'history' && (
        <div style={{
          flex: 1, overflowY: 'auto', padding: 10,
          display: 'flex', flexDirection: 'column', gap: 6,
        }}>
          {simulationLog.length === 0 ? (
            <div style={{
              padding: 20, textAlign: 'center',
              fontFamily: "'Inter', sans-serif", fontSize: 11,
              color: 'var(--text4)',
            }}>
              No simulations yet. Run a scenario to see history.
            </div>
          ) : (
            [...simulationLog].reverse().map((entry: SimulationLogEntry, index: number) => {
              const isFirst = index === 0;
              const date = new Date(entry.timestamp);
              const dateStr = new Intl.DateTimeFormat('en-US', {
                month: 'short', day: 'numeric',
                hour: '2-digit', minute: '2-digit', hour12: true,
              }).format(date);
              return (
                <div
                  key={entry.id}
                  onClick={() => restoreScenario(entry)}
                  style={{
                    padding: '10px 12px',
                    background: isFirst ? 'var(--accent-dim)' : 'var(--bg)',
                    border: `1px solid ${isFirst ? 'var(--accent)' : 'var(--border)'}`,
                    borderRadius: 7, cursor: 'pointer',
                    transition: 'all 0.2s',
                  }}
                >
                  <div style={{ fontSize: 12, color: 'var(--text)', fontWeight: 500, marginBottom: 2 }}>
                    {entry.label}
                  </div>
                  <div style={{
                    fontFamily: "'Inter', sans-serif", fontSize: 10,
                    color: 'var(--text3)',
                  }}>
                    {dateStr}
                  </div>
                  <div style={{ display: 'flex', gap: 4, marginTop: 6, flexWrap: 'wrap' }}>
                    {entry.resultA && (
                      <>
                        <span style={{
                          fontFamily: "'Inter', sans-serif", fontSize: 9,
                          padding: '2px 5px', borderRadius: 3,
                          ...chipStyle('water'),
                        }}>
                          {formatWater(entry.resultA.waterSaved)}
                        </span>
                        <span style={{
                          fontFamily: "'Inter', sans-serif", fontSize: 9,
                          padding: '2px 5px', borderRadius: 3,
                          ...chipStyle('carbon'),
                        }}>
                          {formatCO2(entry.resultA.co2Avoided)}
                        </span>
                        <span style={{
                          fontFamily: "'Inter', sans-serif", fontSize: 9,
                          padding: '2px 5px', borderRadius: 3,
                          ...chipStyle('risk'),
                        }}>
                          {formatCost(entry.resultA.procurementCostDelta)}
                        </span>
                      </>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}
    </aside>
  );
}

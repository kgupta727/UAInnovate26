'use client';

import { useEffect, useCallback, useState } from 'react';
import { createPortal } from 'react-dom';
import { useStore } from '@/lib/store';
import { DATA_SOURCES, COMMITMENTS } from '@/lib/constants';

function parseMarkdownBold(text: string): React.ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={i} style={{ color: 'var(--text)', fontWeight: 600 }}>{part.slice(2, -2)}</strong>;
    }
    return part;
  });
}

function parseBulletList(text: string): React.ReactNode {
  if (!text) return null;
  const lines = text.split('\n').filter(Boolean);
  return (
    <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 8 }}>
      {lines.map((line, i) => {
        const clean = line.replace(/^[-•*]\s*/, '');
        return (
          <li key={i} style={{ display: 'flex', gap: 8, alignItems: 'flex-start', fontSize: 13, color: 'var(--text2)', lineHeight: 1.6 }}>
            <span style={{ color: 'var(--accent)', marginTop: 2, flexShrink: 0 }}>▸</span>
            <span>{parseMarkdownBold(clean)}</span>
          </li>
        );
      })}
    </ul>
  );
}

export default function InsightReport() {
  const { insightReport, showInsightModal, toggleInsightModal, resultA } = useStore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => { setMounted(true); }, []);

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (e.key === 'Escape') toggleInsightModal();
  }, [toggleInsightModal]);

  useEffect(() => {
    if (showInsightModal) {
      document.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
      document.body.classList.add('modal-open');
    }
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
      document.body.classList.remove('modal-open');
    };
  }, [showInsightModal, handleKeyDown]);

  if (!showInsightModal || !mounted) return null;

  const report = insightReport;

  const handleExport = () => {
    const data = JSON.stringify({ report, simulationResult: resultA }, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `butterfly-effect-insight-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label="AI Insight Report"
      onClick={toggleInsightModal}
      style={{
        position: 'fixed', inset: 0, zIndex: 99999,
        background: 'rgba(0,0,0,0.7)',
        backdropFilter: 'blur(8px)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: 24,
      }}
    >
      {/* Modal panel */}
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: 'var(--surface)',
          border: '1px solid var(--border)',
          borderRadius: 16,
          width: '100%',
          maxWidth: 720,
          maxHeight: '90vh',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          boxShadow: '0 24px 80px rgba(0,0,0,0.4)',
        }}
      >
        {/* Header */}
        <div style={{
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          padding: '18px 24px',
          borderBottom: '1px solid var(--border)',
          background: 'var(--bg)',
        }}>
          <div>
            <div style={{
              fontFamily: "'Lora', Georgia, serif",
              fontSize: 18, fontWeight: 700,
              color: 'var(--text)',
            }}>
              AI Insight Report
            </div>
            <div style={{ fontSize: 11, color: 'var(--text4)', marginTop: 2 }}>
              Coca-Cola Procurement Intelligence · {new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            {report && (
              <span style={{
                fontSize: 11, padding: '3px 8px', borderRadius: 4,
                background: 'var(--green-dim)', color: 'var(--green)',
                fontFamily: "'Inter', sans-serif", fontWeight: 600,
              }}>
                {report.confidence}% confidence
              </span>
            )}
            <button
              onClick={toggleInsightModal}
              style={{
                width: 28, height: 28, borderRadius: 6,
                background: 'transparent', border: '1px solid var(--border)',
                color: 'var(--text3)', cursor: 'pointer', fontSize: 16,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}
            >
              ×
            </button>
          </div>
        </div>

        {/* Scrollable body */}
        <div style={{
          flex: 1, overflowY: 'auto', padding: '20px 24px',
          display: 'flex', flexDirection: 'column', gap: 20,
        }}>
          {!report ? (
            <div style={{
              textAlign: 'center', padding: '60px 24px',
              color: 'var(--text3)', fontSize: 14,
            }}>
              <div style={{ fontSize: 32, marginBottom: 16 }}>🔬</div>
              <div style={{ fontWeight: 500, marginBottom: 8 }}>No insight report yet</div>
              <div style={{ fontSize: 12, color: 'var(--text4)' }}>
                Run a simulation and ask the AI to analyze it, or click "View Full AI Insights" after simulation.
              </div>
            </div>
          ) : (
            <>
              {/* Section 1: Executive Recommendation */}
              <div style={{
                background: 'var(--accent-dim)',
                border: '1px solid var(--accent)',
                borderRadius: 10, padding: '16px 20px',
              }}>
                <div style={{
                  fontFamily: "'Inter', sans-serif", fontSize: 10,
                  color: 'var(--accent)', fontWeight: 600, letterSpacing: '0.1em',
                  marginBottom: 8, textTransform: 'uppercase',
                }}>
                  Executive Recommendation
                </div>
                <div style={{
                  fontFamily: "'Lora', Georgia, serif",
                  fontSize: 22, fontWeight: 700, color: 'var(--text)',
                  lineHeight: 1.3,
                }}>
                  {report.executiveAction}
                </div>
              </div>

              {/* Section 2: Justification */}
              <div className="card">
                <div className="card-header">
                  <div className="card-title">Justification</div>
                  <div style={{ fontSize: 10, color: 'var(--text4)' }}>Based on simulation results</div>
                </div>
                <div className="card-body">
                  <p style={{ fontSize: 13, color: 'var(--text2)', lineHeight: 1.7, margin: 0 }}>
                    {parseMarkdownBold(report.justification)}
                  </p>
                </div>
              </div>

              {/* Section 3: Risk & Tradeoff Analysis */}
              <div className="card">
                <div className="card-header">
                  <div className="card-title">Risk & Tradeoff Analysis</div>
                </div>
                <div className="card-body">
                  {parseBulletList(report.tradeoffs)}
                </div>
              </div>

              {/* Section 4: Commitment Alignment */}
              {resultA && (
                <div className="card">
                  <div className="card-header">
                    <div className="card-title">Commitment Alignment</div>
                    <div style={{ fontSize: 10, color: 'var(--text4)' }}>2030 targets</div>
                  </div>
                  <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                    {[
                      { icon: '💧', label: 'Water Replenishment', key: 'waterReplenishment' as const, delta: resultA.commitmentDeltas.waterReplenishment, fill: 'var(--blue)' },
                      { icon: '🌿', label: 'Net Zero Carbon', key: 'netZeroCarbon' as const, delta: resultA.commitmentDeltas.netZeroCarbon, fill: 'var(--green)' },
                      { icon: '🌾', label: 'Sustainable Agriculture', key: 'sustainableAg' as const, delta: resultA.commitmentDeltas.sustainableAg, fill: 'var(--amber)' },
                    ].map((c) => {
                      const current = COMMITMENTS[c.key].current;
                      const newVal = Math.min(100, current + c.delta);
                      return (
                        <div key={c.key}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
                            <span style={{ fontSize: 12, color: 'var(--text)', fontWeight: 500 }}>
                              {c.icon} {c.label}
                            </span>
                            <span style={{ fontSize: 11, color: 'var(--text3)', fontFamily: "'Inter', sans-serif" }}>
                              {current}% → <span style={{ color: 'var(--green)', fontWeight: 600 }}>{newVal.toFixed(1)}%</span>
                              <span style={{ color: 'var(--green)', marginLeft: 6 }}>↑ +{c.delta.toFixed(1)}%</span>
                            </span>
                          </div>
                          <div className="commit-track">
                            <div style={{ height: '100%', width: `${current}%`, background: 'var(--border)', borderRadius: 3 }} />
                            <div style={{ position: 'absolute', top: 0, left: 0, height: '100%', width: `${newVal}%`, background: c.fill, borderRadius: 3, transition: 'width 0.6s ease' }} />
                          </div>
                          <p style={{ fontSize: 11, color: 'var(--text4)', marginTop: 4 }}>
                            {parseMarkdownBold(report.commitmentAlignment)}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Section 5: Traceable Sources */}
              <div className="card">
                <div className="card-header">
                  <div className="card-title">Traceable Sources</div>
                  <div style={{ fontSize: 10, color: 'var(--green)' }}>
                    {DATA_SOURCES.filter(s => s.verified).length} verified
                  </div>
                </div>
                <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {DATA_SOURCES.filter(s => s.verified).map((source) => (
                    <div key={source.name} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div>
                        <a
                          href={source.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{ fontSize: 12, color: 'var(--accent)', textDecoration: 'none', fontWeight: 500 }}
                        >
                          {source.name}
                        </a>
                        <span style={{ fontSize: 11, color: 'var(--text4)', marginLeft: 6 }}>· {source.type}</span>
                      </div>
                      <span style={{
                        fontSize: 9, padding: '2px 6px', borderRadius: 3,
                        background: 'var(--green-dim)', color: 'var(--green)',
                      }}>
                        VERIFIED
                      </span>
                    </div>
                  ))}
                  {report.sources && (
                    <div style={{ marginTop: 8, fontSize: 11, color: 'var(--text4)', lineHeight: 1.5 }}>
                      AI analysis also referenced: {report.sources}
                    </div>
                  )}
                </div>
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        <div style={{
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          padding: '14px 24px',
          borderTop: '1px solid var(--border)',
          background: 'var(--bg)',
        }}>
          <div style={{ fontSize: 11, color: 'var(--text4)' }}>
            Outputs are probabilistic estimates · ±{resultA?.uncertainty ?? 18}% uncertainty
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            {report && (
              <button
                onClick={handleExport}
                style={{
                  padding: '7px 14px',
                  background: 'var(--bg)',
                  border: '1px solid var(--border)',
                  borderRadius: 6,
                  fontSize: 12, color: 'var(--text2)',
                  cursor: 'pointer', fontFamily: "'Inter', sans-serif",
                }}
              >
                Export JSON
              </button>
            )}
            <button
              onClick={toggleInsightModal}
              style={{
                padding: '7px 14px',
                background: 'var(--accent)',
                border: 'none',
                borderRadius: 6,
                fontSize: 12, color: '#fff',
                cursor: 'pointer', fontFamily: "'Inter', sans-serif",
                fontWeight: 500,
              }}
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}

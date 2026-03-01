'use client';

import { useStore } from '@/lib/store';
import { FEED_ITEMS } from '@/lib/constants';
import SupplierMap from './SupplierMap';
import IngredientCards from './IngredientCards';
import ConfigPanel from './ConfigPanel';
import CascadeTimeline from './CascadeTimeline';
import DependencyChart from './DependencyChart';
import InsightReport from '@/components/InsightReport';

export default function Simulator() {
  const {
    comparing, toggleCompare, simStatus, runSim, resetSim,
    resultA, resultB, showInsights,
    crisisMode, activeCrisisId, toggleCrisisMode,
    toggleInsightModal,
  } = useStore();

  const isRunning = simStatus === 'running';
  const isComplete = simStatus === 'complete';

  // Find the active crisis feed item
  const activeFeedItem = activeCrisisId ? FEED_ITEMS.find(f => f.id === activeCrisisId) : null;
  const badgeText = activeFeedItem
    ? `AI-surfaced · ${activeFeedItem.tag.charAt(0) + activeFeedItem.tag.slice(1).toLowerCase()} signal active`
    : 'AI-surfaced · Monitoring signals';

  return (
    <main className="simulator">
      {/* Insight Report Modal */}
      <InsightReport />

      {/* Toolbar */}
      <div className="sim-toolbar">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            fontFamily: "'Lora', serif", fontSize: 15,
            fontWeight: 600, color: 'var(--text)',
          }}>
            Procurement Simulator
          </div>
          <div style={{
            fontFamily: "'Inter', sans-serif",
            fontSize: 10, fontWeight: 700,
            letterSpacing: '0.04em',
            color: activeFeedItem?.tagType === 'critical' ? 'var(--accent)' : activeFeedItem?.tagType === 'warning' ? 'var(--amber)' : 'var(--green)',
            background: activeFeedItem?.tagType === 'critical' ? 'var(--accent-dim)' : activeFeedItem?.tagType === 'warning' ? 'rgba(215,167,87,0.12)' : 'var(--green-dim)',
            border: `1.5px solid ${activeFeedItem?.tagType === 'critical' ? 'rgba(201,100,66,0.25)' : activeFeedItem?.tagType === 'warning' ? 'rgba(215,167,87,0.25)' : 'rgba(106,170,130,0.25)'}`,
            padding: '3px 10px', borderRadius: 999,
            display: 'flex', alignItems: 'center', gap: 5,
          }}>
            <span style={{
              width: 5, height: 5, borderRadius: '50%',
              background: activeFeedItem?.tagType === 'critical' ? 'var(--accent)' : activeFeedItem?.tagType === 'warning' ? 'var(--amber)' : 'var(--green)',
              display: 'inline-block',
              animation: 'blink 2s ease infinite',
            }} />
            {badgeText}
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          {/* Crisis Mode toggle */}
          <button
            className="btn-secondary"
            onClick={toggleCrisisMode}
            style={{
              display: 'flex', alignItems: 'center', gap: 6,
              ...(crisisMode ? {
                background: 'rgba(215,167,87,0.12)',
                borderColor: 'rgba(215,167,87,0.35)',
                color: 'var(--amber)',
              } : {}),
            }}
          >
            <span style={{ fontSize: 11 }}>⚡</span>
            {crisisMode ? 'Crisis Mode' : 'Crisis'}
          </button>
          <button
            className={`btn-secondary`}
            onClick={toggleCompare}
            style={{
              display: 'flex', alignItems: 'center', gap: 6,
              ...(comparing ? {
                background: 'var(--accent-dim)',
                borderColor: 'rgba(201,100,66,0.3)',
                color: 'var(--accent)',
              } : {}),
            }}
          >
            <span style={{ fontSize: 11 }}>⊞</span>
            Compare
          </button>
          <button className="btn-secondary" onClick={resetSim}>↺ Reset</button>
          <button
            className="btn-primary"
            onClick={runSim}
            disabled={isRunning}
            style={{
              opacity: isRunning ? 0.7 : 1,
              cursor: isRunning ? 'wait' : 'pointer',
            }}
          >
            {isRunning ? '⟳ Running...' : '▶ Run Simulation'}
          </button>
        </div>
      </div>

      {/* Body */}
      <div className="sim-body">
        {/* AI Insights — toggled from feed bar */}
        {showInsights && (
          <div className="insights-panel">
            <SupplierMap />
            <IngredientCards />
            {isComplete && resultA && <DependencyChart />}
          </div>
        )}

        {/* Configuration + Results */}
        {comparing ? (
          <div style={{
            display: 'grid', gridTemplateColumns: '1fr 1fr',
            gap: 16,
          }}>
            {/* Scenario A */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div style={{
                display: 'flex', alignItems: 'center', gap: 8,
                padding: '8px 12px', background: 'var(--surface)',
                border: '1px solid var(--border)', borderRadius: 8,
              }}>
                <div style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--accent)' }} />
                <div style={{ fontFamily: "'Inter', sans-serif", fontSize: 10, letterSpacing: '0.02em', color: 'var(--text3)', fontWeight: 500 }}>
                  Scenario A
                </div>
              </div>
              <ConfigPanel scenario="A" />
              {resultA && <CascadeTimeline result={resultA} scenario="A" visible={isComplete} />}
            </div>

            {/* Scenario B */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div style={{
                display: 'flex', alignItems: 'center', gap: 8,
                padding: '8px 12px', background: 'var(--surface)',
                border: '1px solid var(--border)', borderRadius: 8,
              }}>
                <div style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--blue)' }} />
                <div style={{ fontFamily: "'Inter', sans-serif", fontSize: 10, letterSpacing: '0.02em', color: 'var(--text3)', fontWeight: 500 }}>
                  Scenario B — Alternative
                </div>
              </div>
              <ConfigPanel scenario="B" />
              {resultB && <CascadeTimeline result={resultB} scenario="B" visible={isComplete} />}
            </div>
          </div>
        ) : (
          <>
            {/* Dynamic crisis / signal context banner */}
            {activeFeedItem ? (
              <div style={{
                background: 'var(--surface)',
                border: '1px solid var(--border)',
                borderLeft: `3px solid ${activeFeedItem.tagType === 'critical' ? 'var(--accent)' : activeFeedItem.tagType === 'warning' ? 'var(--amber)' : 'var(--green)'}`,
                borderRadius: 8, padding: '12px 14px',
                display: 'flex', gap: 10, alignItems: 'flex-start',
              }}>
                <span style={{ fontSize: 16, flexShrink: 0 }}>⚡</span>
                <div style={{ flex: 1 }}>
                  <div style={{
                    fontFamily: "'Inter', sans-serif", fontSize: 10,
                    letterSpacing: '0.02em',
                    color: activeFeedItem.tagType === 'critical' ? 'var(--accent)' : activeFeedItem.tagType === 'warning' ? 'var(--amber)' : 'var(--green)',
                    marginBottom: 3, fontWeight: 500,
                  }}>
                    {activeFeedItem.tag} · Live signal
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--text)', lineHeight: 1.5 }}>
                    {activeFeedItem.text}
                  </div>
                </div>
              </div>
            ) : (
              <div style={{
                background: 'var(--surface)',
                border: '1px solid var(--border)',
                borderLeft: '3px solid var(--accent)',
                borderRadius: 8, padding: '12px 14px',
                display: 'flex', gap: 10, alignItems: 'flex-start',
              }}>
                <span style={{ fontSize: 16, flexShrink: 0 }}>⚡</span>
                <div>
                  <div style={{ fontFamily: "'Inter', sans-serif", fontSize: 10, letterSpacing: '0.02em', color: 'var(--accent)', marginBottom: 3, fontWeight: 500 }}>
                    AI-surfaced · Highest priority signal
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--text)', lineHeight: 1.5 }}>
                    Brazilian sugarcane drought — sugar risk <strong>82/100</strong>.{' '}
                    <span style={{ color: 'var(--text3)' }}>Scenario pre-loaded. Adjust and run to model response.</span>
                  </div>
                </div>
              </div>
            )}

            <ConfigPanel scenario="A" />

            {resultA && (
              <>
                <CascadeTimeline result={resultA} scenario="A" visible={isComplete} />
                {isComplete && (
                  <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                    <button
                      onClick={toggleInsightModal}
                      className="btn-secondary"
                      style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12 }}
                    >
                      <span>🔬</span> View Full AI Insights
                    </button>
                  </div>
                )}
              </>
            )}
          </>
        )}

      </div>
    </main>
  );
}

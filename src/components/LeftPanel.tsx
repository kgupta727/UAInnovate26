'use client';

import { useStore } from '@/lib/store';
import { COMMITMENTS, DATA_SOURCES } from '@/lib/constants';

function fmtNum(n: number): string {
  return new Intl.NumberFormat('en-US').format(n);
}

export default function LeftPanel() {
  const { leftPanelOpen, resultA, setLeftPanelOpen } = useStore();

  const isVisible = leftPanelOpen && !!resultA;

  const commitments = resultA ? [
    {
      key: 'waterReplenishment' as const,
      icon: '💧',
      label: 'Water Replenishment',
      current: COMMITMENTS.waterReplenishment.current,
      delta: resultA.commitmentDeltas.waterReplenishment,
      fillClass: 'fill-water',
      sub: `This scenario saves ${fmtNum(Math.abs(resultA.waterSaved))} m³ in drought-stressed basins`,
    },
    {
      key: 'netZeroCarbon' as const,
      icon: '🌿',
      label: 'Net Zero Carbon',
      current: COMMITMENTS.netZeroCarbon.current,
      delta: resultA.commitmentDeltas.netZeroCarbon,
      fillClass: 'fill-carbon',
      sub: `${fmtNum(Math.abs(resultA.co2Avoided))} tCO₂ avoided from agricultural + transport emissions`,
    },
    {
      key: 'sustainableAg' as const,
      icon: '🌾',
      label: 'Sustainable Agriculture',
      current: COMMITMENTS.sustainableAg.current,
      delta: resultA.commitmentDeltas.sustainableAg,
      fillClass: 'fill-agri',
      sub: `${resultA.secondOrder.supplierNotice} advance notice protects ${fmtNum(resultA.farmingImpact)} farming households`,
    },
  ] : [];

  return (
    <div className="left-panel">
      {isVisible && resultA && (
        <div style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 12 }}>
          {/* Panel header */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{
              fontFamily: "'Inter', sans-serif", fontSize: 11,
              letterSpacing: '0.02em', color: 'var(--accent)',
              fontWeight: 600,
            }}>
              Insights Panel
            </div>
            <button
              onClick={() => setLeftPanelOpen(false)}
              style={{
                width: 20, height: 20, borderRadius: 4,
                background: 'transparent', border: '1px solid var(--border)',
                color: 'var(--text4)', cursor: 'pointer', fontSize: 12,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}
            >
              ×
            </button>
          </div>

          {/* Confidence & Uncertainty */}
          <div className="card">
            <div className="card-header">
              <div className="card-title">Confidence & Uncertainty</div>
              <div style={{ fontSize: 10, color: 'var(--green)' }}>
                Model confidence: {resultA.confidence}%
              </div>
            </div>
            <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div style={{ fontSize: 11, color: 'var(--text3)', fontWeight: 300, lineHeight: 1.6 }}>
                Outputs represent probability ranges derived from Water Footprint Network coefficients, FAO agricultural data, and IPCC AR6 emissions factors.
              </div>
              <div style={{ display: 'flex', gap: 6 }}>
                {[
                  { label: 'DATA SOURCES', value: `${DATA_SOURCES.filter(s => s.verified).length} verified`, color: 'var(--text2)' },
                  { label: 'UNCERTAINTY', value: `±${resultA.uncertainty}%`, color: 'var(--amber)' },
                  { label: 'LAST UPDATED', value: 'Live', color: 'var(--text2)' },
                ].map((item) => (
                  <div key={item.label} style={{
                    flex: 1, background: 'var(--bg)',
                    border: '1px solid var(--border)',
                    borderRadius: 6, padding: 8, textAlign: 'center',
                  }}>
                    <div style={{
                      fontFamily: "'Inter', sans-serif", fontSize: 9,
                      color: 'var(--text3)', marginBottom: 3,
                    }}>
                      {item.label}
                    </div>
                    <div style={{ fontSize: 11, color: item.color }}>
                      {item.value}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Coca-Cola Commitment Alignment */}
          <div className="card">
            <div className="card-header">
              <div className="card-title">Commitment Alignment</div>
              <div style={{ fontSize: 10, color: 'var(--text4)' }}>2030 targets</div>
            </div>
            <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {commitments.map((c) => {
                const newVal = Math.min(100, c.current + c.delta);
                return (
                  <div key={c.key}>
                    <div style={{
                      display: 'flex', justifyContent: 'space-between',
                      alignItems: 'baseline', marginBottom: 5,
                    }}>
                      <div style={{ fontSize: 12, color: 'var(--text)', fontWeight: 500 }}>
                        {c.icon} {c.label}
                      </div>
                      <div style={{
                        fontFamily: "'Inter', sans-serif", fontSize: 11,
                        color: 'var(--text3)',
                      }}>
                        {newVal.toFixed(0)}%{' '}
                        <span style={{ color: 'var(--green)', fontWeight: 500 }}>
                          ↑ +{c.delta.toFixed(1)}%
                        </span>
                      </div>
                    </div>
                    <div className="commit-track">
                      <div className={`commit-fill ${c.fillClass}`} style={{ width: `${newVal}%` }} />
                    </div>
                    <div style={{ fontSize: 10, color: 'var(--text4)', marginTop: 3 }}>
                      {c.sub}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Data Sources */}
          <div className="card">
            <div className="card-header">
              <div className="card-title">Data Sources</div>
              <div style={{ fontSize: 10, color: 'var(--text4)' }}>
                {DATA_SOURCES.length} sources
              </div>
            </div>
            <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {DATA_SOURCES.map((source) => (
                <div key={source.name} style={{
                  display: 'flex', alignItems: 'center', gap: 8,
                  padding: '6px 8px', background: 'var(--bg)',
                  borderRadius: 4, border: '1px solid var(--border)',
                }}>
                  <div style={{
                    width: 6, height: 6, borderRadius: '50%',
                    background: source.verified ? 'var(--green)' : 'var(--text4)',
                    flexShrink: 0,
                  }} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 11, color: 'var(--text)', fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {source.name}
                    </div>
                    <div style={{ fontSize: 9, color: 'var(--text4)', fontFamily: "'Inter', sans-serif" }}>
                      {source.type}
                    </div>
                  </div>
                  <span style={{ fontSize: 9, color: source.verified ? 'var(--green)' : 'var(--text4)' }}>
                    {source.verified ? '✓' : '—'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

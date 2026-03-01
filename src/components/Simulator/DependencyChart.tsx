'use client';

import { INGREDIENTS, OTHER_SHARE } from '@/lib/constants';

function getRiskColor(riskScore: number) {
  if (riskScore >= 70) return 'var(--accent)';
  if (riskScore >= 50) return 'var(--amber)';
  return 'var(--green)';
}

const COLORS = ['#C96442', '#D4A84A', '#6B8E6B', '#4A7CDB', '#9B7CB5', '#4A7C59', '#A09890'];

export default function DependencyChart() {
  const items = [
    ...INGREDIENTS.map((ing, i) => ({
      id: ing.id,
      name: ing.name,
      share: ing.formulaShare,
      riskScore: ing.riskScore,
      riskLevel: ing.riskLevel,
      color: COLORS[i % COLORS.length],
    })),
    {
      id: 'other',
      name: 'Other',
      share: OTHER_SHARE,
      riskScore: 20,
      riskLevel: 'stable' as const,
      color: COLORS[6],
    },
  ];

  // Calculate cumulative positions
  let cumulative = 0;
  const bars = items.map(item => {
    const start = cumulative;
    cumulative += item.share;
    return { ...item, start, end: cumulative };
  });

  return (
    <div className="card">
      <div className="card-header">
        <div className="card-title">Formula Composition — Risk Overlay</div>
        <div style={{ fontSize: 10, color: 'var(--text4)' }}>
          Coca-Cola Classic · Ingredient dependency
        </div>
      </div>
      <div style={{ padding: 14 }}>
        {/* Stacked horizontal bar */}
        <div style={{
          width: '100%', height: 32, borderRadius: 6,
          overflow: 'hidden', display: 'flex',
          border: '1px solid var(--border)',
        }}>
          {bars.map((bar) => (
            <div
              key={bar.id}
              title={`${bar.name}: ${bar.share}% — Risk ${bar.riskScore}/100`}
              style={{
                width: `${bar.share}%`,
                height: '100%',
                background: bar.color,
                opacity: 0.7 + (bar.riskScore / 300),
                position: 'relative',
                cursor: 'pointer',
                transition: 'opacity 0.2s',
                borderRight: '1px solid rgba(255,255,255,0.2)',
              }}
              onMouseEnter={(e) => { (e.target as HTMLElement).style.opacity = '1'; }}
              onMouseLeave={(e) => { (e.target as HTMLElement).style.opacity = `${0.7 + bar.riskScore / 300}`; }}
            >
              {bar.share >= 10 && (
                <div style={{
                  position: 'absolute', inset: 0,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 9, fontFamily: "'Inter', sans-serif",
                  color: 'white', fontWeight: 500,
                  textShadow: '0 1px 2px rgba(0,0,0,0.3)',
                }}>
                  {bar.share}%
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Legend */}
        <div style={{
          display: 'flex', flexWrap: 'wrap', gap: '6px 14px', marginTop: 10,
        }}>
          {bars.filter(b => b.share >= 4).map((bar) => (
            <div key={bar.id} style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
              <div style={{
                width: 8, height: 8, borderRadius: 2,
                background: bar.color,
              }} />
              <span style={{ fontSize: 10, color: 'var(--text2)' }}>
                {bar.name}
              </span>
              <span style={{
                fontSize: 10, fontFamily: "'Inter', sans-serif",
                color: getRiskColor(bar.riskScore),
                fontWeight: 500,
              }}>
                {bar.riskScore}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

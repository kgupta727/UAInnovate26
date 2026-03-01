'use client';

import { INGREDIENTS } from '@/lib/constants';
import { useStore } from '@/lib/store';

function getRiskColor(score: number) {
  if (score >= 70) return 'var(--accent)';
  if (score >= 50) return 'var(--amber)';
  return 'var(--green)';
}

function TinySparkline({ data, color }: { data: number[]; color: string }) {
  const max = Math.max(...data);
  const min = Math.min(...data);
  const range = max - min || 1;
  const h = 28;
  const w = 80;
  const points = data.map((v, i) =>
    `${(i / (data.length - 1)) * w},${h - ((v - min) / range) * h}`
  ).join(' ');

  return (
    <svg width={w} height={h} style={{ display: 'block' }}>
      <polyline
        points={points}
        fill="none"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.7"
      />
      {/* End dot */}
      {data.length > 0 && (
        <circle
          cx={w}
          cy={h - ((data[data.length - 1] - min) / range) * h}
          r="2.5"
          fill={color}
        />
      )}
    </svg>
  );
}

export default function IngredientCards() {
  const { selectedIngredientId, setSelectedIngredient, updateIngredientA } = useStore();

  return (
    <div className="card">
      <div className="card-header">
        <div className="card-title">Ingredient Risk Monitor</div>
        <div style={{ fontSize: 10, color: 'var(--text4)' }}>
          Click to pre-select for simulation
        </div>
      </div>
      <div style={{
        padding: '12px 14px',
        display: 'flex',
        gap: 10,
        overflowX: 'auto',
        overflowY: 'hidden',
      }}>
        {INGREDIENTS.map((ingredient) => {
          const color = getRiskColor(ingredient.riskScore);
          const isSelected = selectedIngredientId === ingredient.id;
          const isAlert = ingredient.riskLevel === 'critical';
          const trendIcon = ingredient.priceTrend === 'up' ? '↑' : ingredient.priceTrend === 'down' ? '↓' : '→';

          return (
            <div
              key={ingredient.id}
              className={`ingredient-status-card ${isSelected ? 'selected' : ''} ${isAlert ? 'alert' : ''}`}
              onClick={() => {
                const nowSelected = !isSelected;
                setSelectedIngredient(nowSelected ? ingredient.id : null);
                if (nowSelected) {
                  updateIngredientA(0, {
                    ingredientId: ingredient.id,
                    changeType: 'reduce',
                    shiftPercent: 10,
                  });
                }
              }}
            >
              {/* Top row: name + risk */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
                <div>
                  <div style={{ fontSize: 12, fontWeight: 500, color: 'var(--text)', marginBottom: 2 }}>
                    {ingredient.name}
                  </div>
                  <div style={{ fontSize: 10, fontFamily: "'Inter', sans-serif", color: 'var(--text3)' }}>
                    {ingredient.category}
                  </div>
                </div>
                <div style={{
                  fontFamily: "'Inter', sans-serif", fontSize: 18,
                  fontWeight: 600, color, lineHeight: 1,
                }}>
                  {ingredient.riskScore}
                </div>
              </div>

              {/* Sparkline */}
              <div style={{ marginBottom: 8 }}>
                <TinySparkline data={ingredient.sparklineData} color={color} />
              </div>

              {/* Bottom row */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className={`tag ${ingredient.riskLevel === 'critical' ? 'tag-crit' : ingredient.riskLevel === 'warning' ? 'tag-warn' : 'tag-ok'}`}>
                  {ingredient.riskLevel.toUpperCase()}
                </span>
                <div style={{
                  fontSize: 10, color: ingredient.priceTrend === 'up' ? 'var(--accent)' : ingredient.priceTrend === 'down' ? 'var(--green)' : 'var(--text3)',
                  fontFamily: "'Inter', sans-serif",
                }}>
                  ${ingredient.pricePerUnit}/t {trendIcon}
                </div>
              </div>

              {/* Status text */}
              <div style={{ fontSize: 9, color: 'var(--text4)', marginTop: 6, lineHeight: 1.4, minHeight: 26 }}>
                {ingredient.statusText}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

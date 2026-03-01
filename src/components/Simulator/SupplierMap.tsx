'use client';

import { useState } from 'react';
import { SUPPLIERS } from '@/lib/constants';
import { useStore } from '@/lib/store';
import { SupplierNode } from '@/types';

const ZONES = [
  { id: 'americas',    label: 'Americas',     supplierIds: ['sao-paulo', 'midwest', 'florida', 'co2-us'] },
  { id: 'global',      label: 'Global',       supplierIds: ['global'] },
  { id: 'asia-pacific',label: 'Asia-Pacific', supplierIds: ['se-asia'] },
];

const RISK_COLOR: Record<string, string> = {
  critical: 'var(--accent)',
  warning:  'var(--amber)',
  stable:   'var(--green)',
};
const RISK_BG: Record<string, string> = {
  critical: 'var(--accent-dim)',
  warning:  'rgba(180,130,60,0.12)',
  stable:   'var(--green-dim)',
};
const RISK_LABEL: Record<string, string> = {
  critical: 'Critical',
  warning:  'Warning',
  stable:   'Stable',
};

function SupplierCard({ supplier, hovered, onHover, isComplete }: {
  supplier: SupplierNode;
  hovered: boolean;
  onHover: (id: string | null) => void;
  isComplete: boolean;
}) {
  const color  = RISK_COLOR[supplier.riskLevel];
  const bg     = RISK_BG[supplier.riskLevel];
  const dimmed = isComplete && supplier.riskLevel === 'critical';

  return (
    <div
      onMouseEnter={() => onHover(supplier.id)}
      onMouseLeave={() => onHover(null)}
      style={{
        background: hovered ? bg : 'var(--surface)',
        border: `1.5px solid ${hovered ? color : 'var(--border)'}`,
        borderRadius: 10,
        padding: '8px 10px',
        cursor: 'default',
        transition: 'all 0.18s',
        opacity: dimmed ? 0.4 : 1,
        minWidth: 130,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6, marginBottom: 4 }}>
        <span style={{ fontFamily: "'Inter', sans-serif", fontSize: 11, fontWeight: 700, color: 'var(--text)' }}>
          {supplier.name}
        </span>
        <span style={{
          fontSize: 9, fontWeight: 700, fontFamily: "'Inter', sans-serif",
          color, background: bg,
          border: `1px solid ${color}`,
          borderRadius: 999, padding: '1px 6px',
        }}>
          {RISK_LABEL[supplier.riskLevel]}
        </span>
      </div>
      <div style={{ fontSize: 10, color: 'var(--text)', opacity: 0.55, fontFamily: "'Inter', sans-serif", marginBottom: 5 }}>
        {supplier.region}
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        <div style={{ flex: 1, height: 3, background: 'var(--border)', borderRadius: 99, overflow: 'hidden' }}>
          <div style={{
            width: `${supplier.riskScore}%`, height: '100%',
            background: color, borderRadius: 99,
            transition: 'width 0.4s ease',
          }} />
        </div>
        <span style={{ fontSize: 10, fontWeight: 700, fontFamily: "'Inter', sans-serif", color, minWidth: 20 }}>
          {supplier.riskScore}
        </span>
      </div>
    </div>
  );
}

function ZoneColumn({ emoji, label, suppliers, hovered, onHover, isComplete, align }: {
  emoji: string; label: string;
  suppliers: SupplierNode[];
  hovered: string | null;
  onHover: (id: string | null) => void;
  isComplete: boolean;
  align: 'left' | 'right';
}) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8, alignItems: align === 'right' ? 'flex-start' : 'flex-end' }}>
      <div style={{
        fontSize: 9, fontWeight: 700, letterSpacing: '0.07em', textTransform: 'uppercase',
        color: 'var(--text)', opacity: 0.4, fontFamily: "'Inter', sans-serif",
        paddingLeft: align === 'right' ? 2 : 0, paddingRight: align === 'left' ? 2 : 0,
      }}>
        {emoji} {label}
      </div>
      {suppliers.map(s => (
        <SupplierCard key={s.id} supplier={s} hovered={hovered === s.id} onHover={onHover} isComplete={isComplete} />
      ))}
    </div>
  );
}

function ConnectorSVG({ suppliers, side, hovered }: { suppliers: SupplierNode[]; side: 'left' | 'right'; hovered?: string | null }) {
  const totalH = Math.max(suppliers.length * 56, 80);
  const midY   = totalH / 2;
  return (
    <svg width="56" height={totalH} style={{ overflow: 'visible', flexShrink: 0, alignSelf: 'center' }}>
      {suppliers.map((s, i) => {
        const y      = (i + 0.5) * (totalH / suppliers.length);
        const x1     = side === 'left' ? 46 : 10;
        const x2     = side === 'left' ? 10 : 46;
        const color  = RISK_COLOR[s.riskLevel];
        const dashed = s.riskLevel === 'critical';
        const active = hovered === s.id;
        return (
          <polyline
            key={s.id}
            points={`${x1},${y} ${x1 + (x2 - x1) * 0.45},${midY} ${x2},${midY}`}
            fill="none"
            stroke={active ? color : 'var(--border)'}
            strokeWidth={active ? 2 : 1.5}
            strokeDasharray={dashed ? '4,3' : undefined}
            opacity={active ? 0.9 : 0.45}
            style={{ transition: 'all 0.18s' }}
          />
        );
      })}
    </svg>
  );
}

export default function SupplierMap() {
  const { simStatus } = useStore();
  const isComplete = simStatus === 'complete';
  const [hovered, setHovered] = useState<string | null>(null);

  const americasSuppliers  = SUPPLIERS.filter(s => ZONES[0].supplierIds.includes(s.id));
  const globalSuppliers    = SUPPLIERS.filter(s => ZONES[1].supplierIds.includes(s.id));
  const asiaSuppliers      = SUPPLIERS.filter(s => ZONES[2].supplierIds.includes(s.id));
  const rightSuppliers     = [...globalSuppliers, ...asiaSuppliers];

  const criticalCount = SUPPLIERS.filter(s => s.riskLevel === 'critical').length;
  const warningCount  = SUPPLIERS.filter(s => s.riskLevel === 'warning').length;

  return (
    <div className="card">
      <div className="card-header" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div className="card-title">Supplier Network — Risk Map</div>
        <div style={{ display: 'flex', gap: 6 }}>
          {criticalCount > 0 && (
            <span style={{
              fontSize: 9, fontWeight: 700, fontFamily: "'Inter', sans-serif",
              color: 'var(--accent)', background: 'var(--accent-dim)',
              border: '1px solid rgba(201,100,66,0.25)', borderRadius: 999, padding: '2px 8px',
            }}>{criticalCount} Critical</span>
          )}
          {warningCount > 0 && (
            <span style={{
              fontSize: 9, fontWeight: 700, fontFamily: "'Inter', sans-serif",
              color: 'var(--amber)', background: 'rgba(180,130,60,0.12)',
              border: '1px solid rgba(180,130,60,0.25)', borderRadius: 999, padding: '2px 8px',
            }}>{warningCount} Warning</span>
          )}
          {isComplete && (
            <span style={{
              fontSize: 9, fontWeight: 700, fontFamily: "'Inter', sans-serif",
              color: 'var(--green)', background: 'var(--green-dim)',
              border: '1px solid rgba(74,124,89,0.25)', borderRadius: 999, padding: '2px 8px',
            }}>Flows updated</span>
          )}
        </div>
      </div>

      <div style={{ padding: '10px 14px 14px' }}>
        {/* 3-column layout: Americas | connectors | HQ | connectors | Global+Asia */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 56px auto 56px 1fr', gap: 0, alignItems: 'center', minHeight: 200 }}>

          {/* Americas */}
          <ZoneColumn emoji="🌎" label="Americas" align="left" suppliers={americasSuppliers} hovered={hovered} onHover={setHovered} isComplete={isComplete} />

          {/* Americas → HQ lines */}
          <ConnectorSVG suppliers={americasSuppliers} side="left" hovered={hovered} />

          {/* HQ */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 5, padding: '0 14px' }}>
            <div style={{
              width: 52, height: 52, borderRadius: '50%',
              background: 'var(--surface)', border: '2.5px solid var(--accent)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: '0 0 0 6px var(--accent-dim), 0 4px 16px rgba(201,100,66,0.18)',
            }}>
              <span style={{ fontSize: 10, fontWeight: 800, color: 'var(--accent)', fontFamily: "'Inter', sans-serif", letterSpacing: '0.04em' }}>HQ</span>
            </div>
            <span style={{ fontSize: 9, fontWeight: 600, color: 'var(--text)', opacity: 0.45, fontFamily: "'Inter', sans-serif", letterSpacing: '0.06em', textTransform: 'uppercase' }}>Atlanta</span>
          </div>

          {/* HQ → right lines */}
          <ConnectorSVG suppliers={rightSuppliers} side="right" hovered={hovered} />

          {/* Global + Asia-Pacific */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, alignItems: 'flex-start' }}>
            {globalSuppliers.length > 0 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div style={{ fontSize: 9, fontWeight: 700, letterSpacing: '0.07em', textTransform: 'uppercase', color: 'var(--text)', opacity: 0.4, fontFamily: "'Inter', sans-serif", paddingLeft: 2 }}>🌐 Global</div>
                {globalSuppliers.map(s => (
                  <SupplierCard key={s.id} supplier={s} hovered={hovered === s.id} onHover={setHovered} isComplete={isComplete} />
                ))}
              </div>
            )}
            {asiaSuppliers.length > 0 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div style={{ fontSize: 9, fontWeight: 700, letterSpacing: '0.07em', textTransform: 'uppercase', color: 'var(--text)', opacity: 0.4, fontFamily: "'Inter', sans-serif", paddingLeft: 2 }}>🌏 Asia-Pacific</div>
                {asiaSuppliers.map(s => (
                  <SupplierCard key={s.id} supplier={s} hovered={hovered === s.id} onHover={setHovered} isComplete={isComplete} />
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Legend */}
        <div style={{ display: 'flex', gap: 14, marginTop: 12, paddingTop: 10, borderTop: '1px solid var(--border)', alignItems: 'center' }}>
          <span style={{ fontSize: 9, fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', fontFamily: "'Inter', sans-serif", color: 'var(--text)', opacity: 0.4 }}>Risk</span>
          {(['critical', 'warning', 'stable'] as const).map(level => (
            <div key={level} style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
              <div style={{ width: 7, height: 7, borderRadius: '50%', background: RISK_COLOR[level] }} />
              <span style={{ fontSize: 10, fontFamily: "'Inter', sans-serif", color: 'var(--text)', fontWeight: 500 }}>{RISK_LABEL[level]}</span>
            </div>
          ))}
          <span style={{ marginLeft: 'auto', fontSize: 10, fontFamily: "'Inter', sans-serif", color: 'var(--text)', opacity: 0.4 }}>
            Hover a card to highlight its supply route
          </span>
        </div>
      </div>
    </div>
  );
}

'use client';

import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ImpactResult } from '@/types';
import { formatWater, formatCO2 } from '@/lib/simulation';
import { useStore } from '@/lib/store';
import { INGREDIENTS } from '@/lib/constants';
import ScrollStack, { ScrollStackItem } from '@/components/ui/ScrollStack';

interface CascadeTimelineProps {
  result: ImpactResult;
  scenario: 'A' | 'B';
  visible: boolean;
}

function ArcProgress({ value, max, color, size = 64 }: { value: number; max: number; color: string; size?: number }) {
  const r = (size - 10) / 2;
  const circ = 2 * Math.PI * r;
  const pct = Math.min(Math.max(value / max, 0), 1);
  return (
    <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--border)" strokeWidth={5} />
      <motion.circle
        cx={size / 2} cy={size / 2} r={r}
        fill="none" stroke={color} strokeWidth={5}
        strokeLinecap="round"
        strokeDasharray={circ}
        initial={{ strokeDashoffset: circ }}
        animate={{ strokeDashoffset: circ * (1 - pct) }}
        transition={{ duration: 1.5, ease: [0.16, 1, 0.3, 1] as [number, number, number, number], delay: 0.2 }}
      />
    </svg>
  );
}

function AnimBar({ pct, color, delay = 0 }: { pct: number; color: string; delay?: number }) {
  return (
    <div style={{ height: 4, background: 'var(--border)', borderRadius: 4, overflow: 'hidden', flex: 1 }}>
      <motion.div
        initial={{ width: 0 }}
        animate={{ width: `${Math.min(pct * 100, 100)}%` }}
        transition={{ duration: 1.4, ease: [0.16, 1, 0.3, 1] as [number, number, number, number], delay }}
        style={{ height: '100%', background: color, borderRadius: 4 }}
      />
    </div>
  );
}

interface NodePanelProps { activeStep: number; accentColor: string; }

function CascadeNodePanel({ activeStep, accentColor }: NodePanelProps) {
  const NODE_Y = [72, 192, 322, 442];
  const NODE_COLORS = ['#737373', 'var(--blue)', 'var(--green)', accentColor];
  const NODE_NAMES = ['Micro\nShift', 'System\nRipple', 'Secondary\nWaves', 'Global\nTransform'];
  const NODE_LABELS = ['Micro Shift', 'System Ripple', 'Secondary Waves', 'Global Transformation'];
  const spineH = NODE_Y[3] - NODE_Y[0];
  const spineProgress = activeStep === 0 ? 0 : (NODE_Y[Math.min(activeStep, 3)] - NODE_Y[0]) / spineH;

  // branch angles per step count: 2, 4, 6, 8 branches
  const branchAngles = [
    [-30, 30],
    [-40, -15, 15, 40],
    [-50, -28, -10, 10, 28, 50],
    [-55, -38, -22, -8, 8, 22, 38, 55],
  ];

  return (
    <div style={{ width: 108, flexShrink: 0, position: 'relative', overflow: 'hidden', display: 'flex', alignItems: 'stretch' }}>
      <svg viewBox="0 0 108 520" style={{ width: '100%', height: '100%', minHeight: 460, overflow: 'visible' }}>
        {/* vertical spine background */}
        <line x1={54} y1={NODE_Y[0]} x2={54} y2={NODE_Y[3]} stroke="var(--border)" strokeWidth={1.5} />

        {/* animated spine fill */}
        <motion.line
          x1={54} y1={NODE_Y[0]} x2={54}
          y2={NODE_Y[0] + spineH * spineProgress}
          stroke={NODE_COLORS[Math.max(0, activeStep)]}
          strokeWidth={2}
          initial={{ y2: NODE_Y[0] }}
          animate={{ y2: NODE_Y[0] + spineH * spineProgress }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          style={{ filter: activeStep > 0 ? `drop-shadow(0 0 3px ${NODE_COLORS[activeStep]})` : 'none' }}
        />

        {/* nodes */}
        {NODE_Y.map((cy, i) => {
          const lit = activeStep >= i;
          const color = NODE_COLORS[i];
          const branches = lit ? branchAngles[i] : [];
          return (
            <g key={i}>

              {/* branches */}
              {branches.map((angleDeg, bi) => {
                const rad = (angleDeg * Math.PI) / 180;
                const len = 18 + Math.abs(angleDeg) * 0.18;
                const x2 = 54 + Math.sin(rad) * len;
                const y2b = cy - Math.cos(rad) * len;
                return (
                  <motion.line
                    key={bi}
                    x1={54} y1={cy} x2={x2} y2={y2b}
                    stroke={color}
                    strokeWidth={1}
                    strokeOpacity={0.55}
                    initial={{ pathLength: 0, opacity: 0 }}
                    animate={{ pathLength: 1, opacity: 1 }}
                    transition={{ duration: 0.5, delay: 0.1 * bi + 0.15, ease: 'easeOut' }}
                  />
                );
              })}

              {/* ripple rings (only when lit) */}
              {lit && [0, 1].map(ri => (
                <motion.circle
                  key={`r${ri}`}
                  cx={54} cy={cy}
                  r={8}
                  fill="none"
                  stroke={color}
                  strokeWidth={1.2}
                  initial={{ r: 8, opacity: 0.7 }}
                  animate={{ r: [8, 36 + i * 4], opacity: [0.6, 0] }}
                  transition={{
                    repeat: Infinity,
                    duration: 2.2,
                    delay: ri * 1.1 + i * 0.2,
                    ease: 'easeOut',
                  }}
                />
              ))}

              {/* outer glow ring (step 4 only, bigger pulse) */}
              {i === 3 && lit && (
                <motion.circle
                  cx={54} cy={cy} r={10}
                  fill="none" stroke={color} strokeWidth={1.5}
                  initial={{ r: 12, opacity: 0.5 }}
                  animate={{ r: [12, 52], opacity: [0.5, 0] }}
                  transition={{ repeat: Infinity, duration: 3.2, ease: 'easeOut', delay: 0.6 }}
                />
              )}

              {/* main node circle */}
              <motion.circle
                cx={54} cy={cy} r={7}
                fill={lit ? color : 'var(--bg2)'}
                stroke={lit ? color : 'var(--border)'}
                strokeWidth={1.5}
                animate={{
                  r: lit ? 8 : 5,
                  fillOpacity: lit ? 1 : 0.4,
                }}
                transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                style={lit ? { filter: `drop-shadow(0 0 5px ${color})` } : {}}
              />

              {/* inner dot */}
              <circle cx={54} cy={cy} r={2.5} fill={lit ? 'var(--bg)' : 'var(--border)'} />

              {/* phase label to the right */}
              <text
                x={66}
                y={cy - 5}
                fontSize={7}
                fontWeight={700}
                letterSpacing={0.4}
                fill={lit ? color : 'var(--text4)'}
                fontFamily="Inter, sans-serif"
                style={{ textTransform: 'uppercase' as const }}
              >
                {NODE_LABELS[i].split(' ').map((word, wi) => (
                  <tspan key={wi} x={66} dy={wi === 0 ? 0 : 9}>{word}</tspan>
                ))}
              </text>

            </g>
          );
        })}
      </svg>
    </div>
  );
}

const labelStyle: React.CSSProperties = {
  fontFamily: "'Inter', sans-serif", fontSize: 9, fontWeight: 600,
  color: 'var(--text4)', textTransform: 'uppercase', letterSpacing: '0.05em',
};

export default function CascadeTimeline({ result, scenario, visible }: CascadeTimelineProps) {
  const accentColor = scenario === 'A' ? 'var(--accent)' : 'var(--blue)';
  const { scenarioA, scenarioB, toggleInsightModal, setInsightReport, insightReport } = useStore();
  const config = scenario === 'A' ? scenarioA : scenarioB;
  const scrollerWrapRef = useRef<HTMLDivElement>(null);
  const [activeStep, setActiveStep] = useState(0);
  const [loadingInsight, setLoadingInsight] = useState(false);

  const handleInsightClick = async () => {
    // If we already have a report, just open the modal
    if (insightReport) { toggleInsightModal(); return; }
    setLoadingInsight(true);
    try {
      const res = await fetch('/api/insight', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ resultA: result, scenarioA: config }),
      });
      if (res.ok) {
        const report = await res.json();
        setInsightReport(report);
      }
    } catch {
      // silently fall through — modal will show placeholder
    } finally {
      setLoadingInsight(false);
      toggleInsightModal();
    }
  };

  useEffect(() => {
    if (!visible) { setActiveStep(0); return; }
    // small delay so Lenis + DOM are ready
    const t = setTimeout(() => {
      const wrapper = scrollerWrapRef.current;
      if (!wrapper) return;
      const scroller = wrapper.querySelector('.cascade-scroller') as HTMLElement | null;
      if (!scroller) return;
      const cards = Array.from(scroller.querySelectorAll('.scroll-stack-card')) as HTMLElement[];
      if (!cards.length) return;
      // seed step 0 immediately
      setActiveStep(0);
      const obs = new IntersectionObserver(
        (entries) => {
          entries.forEach(entry => {
            if (entry.isIntersecting) {
              const idx = cards.indexOf(entry.target as HTMLElement);
              if (idx >= 0) setActiveStep(prev => Math.max(prev, idx));
            }
          });
        },
        { root: scroller, threshold: 0.15 }
      );
      cards.forEach(c => obs.observe(c));
      return () => obs.disconnect();
    }, 350);
    return () => clearTimeout(t);
  }, [visible]);

  const decisionLines = config.ingredients.map(cfg => {
    const ing = INGREDIENTS.find(i => i.id === cfg.ingredientId);
    if (!cfg || !ing) return null;
    const subName = INGREDIENTS.find(i => i.id === cfg.substituteIngredientId)?.name;
    const actionMap: Record<string, string> = {
      reduce: `Reduce ${ing.name} by ${cfg.shiftPercent}%`,
      increase: `Increase ${ing.name} by ${cfg.shiftPercent}%`,
      substitute: `Substitute ${ing.name} → ${subName ?? 'alternative ingredient'}`,
      buffer: `Build ${cfg.bufferWeeks ?? 4}-week buffer stock · ${ing.name}`,
    };
    return { text: actionMap[cfg.changeType] ?? cfg.changeType };
  }).filter(Boolean) as { text: string }[];

  const costPositive = result.procurementCostDelta < 0;
  const costAbs = Math.abs(result.procurementCostDelta);

  const commitments = [
    { key: 'Water Replenishment', delta: result.commitmentDeltas.waterReplenishment, current: 87, target: 100, color: 'var(--blue)',  icon: '💧', desc: '2030 pledge'    },
    { key: 'Net-Zero Carbon',     delta: result.commitmentDeltas.netZeroCarbon,       current: 28, target: 100, color: 'var(--green)', icon: '🌿',    desc: '2050 target'   },
    { key: 'Sustainable Ag',      delta: result.commitmentDeltas.sustainableAg,       current: 61, target: 100, color: 'var(--amber)', icon: '🌾',   desc: '2025 deadline' },
  ];

  const cardStyles = [
    { rgb: '90,90,90',   accent: '#737373',      iconBg: 'rgba(90,90,90,0.12)',  iconBorder: 'rgba(90,90,90,0.35)'   },
    { rgb: '74,124,219', accent: 'var(--blue)',   iconBg: 'var(--blue-dim)',      iconBorder: 'rgba(74,124,219,0.3)'  },
    { rgb: '74,124,89',  accent: 'var(--green)',  iconBg: 'rgba(74,124,89,0.1)', iconBorder: 'rgba(74,124,89,0.3)'   },
    {
      rgb:        scenario === 'A' ? '201,100,66' : '74,124,219',
      accent:     accentColor,
      iconBg:     scenario === 'A' ? 'var(--accent-dim)' : 'var(--blue-dim)',
      iconBorder: scenario === 'A' ? 'rgba(201,100,66,0.3)' : 'rgba(74,124,219,0.3)',
    },
  ];

  const cardBase = (rgb: string): React.CSSProperties => ({
    background: 'var(--surface)',
    border: '1px solid var(--border)',
    borderTop: `3px solid rgba(${rgb}, 0.7)`,
    borderRadius: 10,
    overflow: 'hidden',
    boxShadow: `0 4px 24px rgba(0,0,0,0.07), 0 0 0 1px rgba(${rgb},0.04)`,
  });

  const renderHead = (
    cs: typeof cardStyles[0],
    icon: string,
    step: string,
    horizon: string,
    title: string,
    sub: string,
  ) => (
    <div style={{ padding: '12px 16px 10px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'flex-start', gap: 12 }}>
      <motion.div
        initial={{ scale: 0, rotate: -20 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: 'spring', stiffness: 350, damping: 20, delay: 0.1 }}
        style={{ width: 34, height: 34, borderRadius: 8, background: cs.iconBg, border: `1.5px solid ${cs.iconBorder}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 17, flexShrink: 0 }}
      >
        {icon}
      </motion.div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 3 }}>
          <span style={{ fontSize: 9, fontWeight: 700, letterSpacing: '0.08em', color: cs.accent, textTransform: 'uppercase', fontFamily: "'Inter', sans-serif" }}>{step}</span>
          <span style={{ fontSize: 9, color: 'var(--text4)', background: 'var(--bg2)', border: '1px solid var(--border)', padding: '1px 7px', borderRadius: 999 }}>{horizon}</span>
        </div>
        <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--text)', fontFamily: "'Lora', Georgia, serif", lineHeight: 1.3 }}>{title}</div>
        <div style={{ fontSize: 10, color: 'var(--text4)', marginTop: 3, lineHeight: 1.5, fontStyle: 'italic' }}>{sub}</div>
      </div>
    </div>
  );

  if (!visible) return null;

  return (
    <div className="card" style={{ overflow: 'hidden', padding: 0, display: 'flex', flexDirection: 'column' }}>
      <div className="card-header" style={{ padding: '14px 18px 12px', flexShrink: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontSize: 15 }}>{'🦋'}</span>
          <div className="card-title">{`Butterfly Effect — Impact Cascade${scenario !== 'A' ? ` · Scenario ${scenario}` : ''}`}</div>
        </div>
        <div style={{ fontSize: 10, color: 'var(--green)', display: 'flex', alignItems: 'center', gap: 5 }}>
          <div style={{ width: 5, height: 5, borderRadius: '50%', background: 'var(--green)', animation: 'blink 2s ease infinite' }} />
          {`Simulation complete · confidence ${result.confidence}%`}
        </div>
      </div>

      {/* scroll area + node panel side by side */}
      <div ref={scrollerWrapRef} style={{ flex: 1, minHeight: 0, maxHeight: 510, display: 'flex', overflow: 'hidden', isolation: 'isolate', contain: 'layout paint' }}>

        {/* scrollable card stack */}
        <div style={{ flex: 1, minWidth: 0 }}>
          <ScrollStack
            className="cascade-scroller"
            itemDistance={220}
            itemStackDistance={28}
            stackPosition="25%"
            scaleEndPosition="12%"
            baseScale={0.88}
            itemScale={0.025}
            blurAmount={1}
            innerPadding="10vh 10px 55rem"
          >

            {/* CARD 1 — MICRO SHIFT */}
            <ScrollStackItem style={cardBase(cardStyles[0].rgb)}>
              {renderHead(cardStyles[0], '⚡', 'Phase 1 · Micro Shift', 'T+0 · Immediate',
                'The Micro Shift',
                'A tiny adjustment triggers an unexpected ripple. The chain reaction starts the moment your team acts.'
              )}
              <div style={{ padding: '12px 16px 14px' }}>
                <p style={{ fontSize: 10, color: 'var(--text3)', marginBottom: 10, lineHeight: 1.6 }}>
                  {`${decisionLines.length > 0 ? `${decisionLines.length} decision${decisionLines.length > 1 ? 's have' : ' has'}` : 'A procurement configuration has'} been encoded into the simulation. A subtle change in ingredient mix unlocks the first ripple.`}
                </p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                  {decisionLines.length > 0 ? decisionLines.map((d, i) => (
                    <motion.div key={i}
                      initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.08 * i + 0.2, duration: 0.35 }}
                      style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderLeft: `3px solid ${accentColor}`, borderRadius: 6, padding: '8px 12px', fontSize: 12, color: 'var(--text)', fontWeight: 500, fontFamily: "'Inter', sans-serif", display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div style={{ width: 5, height: 5, borderRadius: '50%', background: accentColor, flexShrink: 0 }} />
                      {d.text}
                    </motion.div>
                  )) : (
                    <div style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderLeft: `3px solid ${accentColor}`, borderRadius: 6, padding: '8px 12px', fontSize: 12, color: 'var(--text2)' }}>A simple adjustment sets everything in motion.</div>
                  )}
                </div>
              </div>
            </ScrollStackItem>

            {/* CARD 2 — SYSTEM RIPPLE */}
            <ScrollStackItem style={cardBase(cardStyles[1].rgb)}>
              {renderHead(cardStyles[1], '🔄', 'Phase 2 · System Ripple', 'Hours 1–72 · Operational',
                'The System Reacts',
                'Costs, emissions, and supply react instantly. The local system begins reorganizing around the new input.'
              )}
              <div style={{ padding: '12px 16px 14px' }}>
                <div style={{ background: costPositive ? 'var(--green-dim)' : 'var(--accent-dim)', border: `1px solid ${costPositive ? 'rgba(74,124,89,0.25)' : 'rgba(201,100,66,0.25)'}`, borderRadius: 8, padding: '12px 14px', marginBottom: 10, display: 'flex', alignItems: 'flex-start', gap: 12 }}>
                  <div>
                    <div style={{ fontSize: 30, fontWeight: 800, color: costPositive ? 'var(--green)' : 'var(--accent)', fontFamily: "'Inter', sans-serif", lineHeight: 1, letterSpacing: '-0.02em' }}>
                      {costPositive ? '−' : '+'} ${costAbs.toFixed(2)}
                    </div>
                    <div style={{ fontSize: 9, color: 'var(--text4)', marginTop: 2 }}>per 1,000 gal concentrate</div>
                  </div>
                  <div style={{ flex: 1, borderLeft: '1px solid var(--border)', paddingLeft: 12 }}>
                    <div style={{ fontSize: 10, fontWeight: 600, color: costPositive ? 'var(--green)' : 'var(--accent)', marginBottom: 3 }}>
                      {costPositive ? 'Cost efficiency gained' : 'Cost exposure added'}
                    </div>
                    <div style={{ fontSize: 10, color: 'var(--text3)', lineHeight: 1.5 }}>
                      {costPositive
                        ? `Procurement pressure redistributes across the network. Scale this across a quarter's volume and it is material.`
                        : `A cost increase — measure it against water, carbon, and community benefits. The system is reorganizing.`}
                    </div>
                  </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: result.reroutedIngredients && result.reroutedIngredients.length > 0 ? '1fr 1fr' : '1fr', gap: 8 }}>
                  <div style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 6, padding: '9px 12px' }}>
                    <div style={{ ...labelStyle, marginBottom: 8 }}>Constraint Feasibility</div>
                    {result.feasibility ? [
                      { label: 'Budget', ok: result.feasibility.budgetOk },
                      { label: 'Risk threshold', ok: result.feasibility.riskOk },
                      { label: 'Quality floor', ok: result.feasibility.qualityOk },
                    ].map(f => (
                      <div key={f.label} style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 5 }}>
                        <div style={{ width: 14, height: 14, borderRadius: '50%', flexShrink: 0, background: f.ok ? 'rgba(74,124,89,0.1)' : 'rgba(201,100,66,0.1)', border: `1.5px solid ${f.ok ? 'var(--green)' : 'var(--accent)'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 7, color: f.ok ? 'var(--green)' : 'var(--accent)', fontWeight: 700 }}>{f.ok ? '✓' : '✗'}</div>
                        <div style={{ fontSize: 10, color: 'var(--text2)' }}>{f.label}</div>
                      </div>
                    )) : <div style={{ fontSize: 10, color: 'var(--text4)' }}>No constraints configured</div>}
                  </div>
                  {result.reroutedIngredients && result.reroutedIngredients.length > 0 && (
                    <div style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 6, padding: '9px 12px' }}>
                      <div style={{ ...labelStyle, marginBottom: 8 }}>Rerouted Suppliers</div>
                      {result.reroutedIngredients.map((r, i) => (
                        <div key={i} style={{ fontSize: 10, color: 'var(--blue)', marginBottom: 5, display: 'flex', alignItems: 'flex-start', gap: 5 }}>
                          <span style={{ flexShrink: 0 }}>{'🔄'}</span>
                          <span><strong>{r.ingredientName}</strong><span style={{ color: 'var(--text4)' }}> {r.fromRegion} → {r.toRegion}</span></span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </ScrollStackItem>

            {/* CARD 3 — SECONDARY WAVES */}
            <ScrollStackItem style={cardBase(cardStyles[2].rgb)}>
              {renderHead(cardStyles[2], '🌊', 'Phase 3 · Secondary Waves', 'Months 1–12 · Environmental',
                'The World Moves',
                'Communities and ecosystems feel the impact. A small adjustment begins reshaping entire landscapes.'
              )}
              <div style={{ padding: '12px 16px 14px' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {([
                    {
                      icon: '💧',
                      label: 'Water Conserved',
                      fmt: formatWater(result.waterSaved),
                      pct: Math.abs(result.waterSaved) / 2000000,
                      color: 'var(--blue)',
                      positive: result.waterSaved > 0,
                      sub: `${formatWater(result.waterRange[0])} – ${formatWater(result.waterRange[1])} · ±18% confidence band`,
                      drama: `Ripple effects alter regional water stability. That’s roughly ${Math.max(1, Math.round(Math.abs(result.waterSaved) / 2500)).toLocaleString()} days of drinking water for a city of one million people.`,
                    },
                    {
                      icon: '🌫️',
                      label: 'Carbon Avoided',
                      fmt: formatCO2(result.co2Avoided),
                      pct: Math.abs(result.co2Avoided) / 200000,
                      color: 'var(--green)',
                      positive: result.co2Avoided > 0,
                      sub: `${formatCO2(result.co2Range[0])} – ${formatCO2(result.co2Range[1])} · agriculture + transport`,
                      drama: `The equivalent of taking ${Math.max(1, Math.round(Math.abs(result.co2Avoided) / 4.6)).toLocaleString()} cars off the road for a full year. Unintended consequences can be good.`,
                    },
                    {
                      icon: '🌾',
                      label: 'Farming Households',
                      fmt: (() => { const s = Math.abs(result.farmingImpact); return (s >= 1000 ? (s / 1000).toFixed(0) + 'k' : s.toString()) + ' HH'; })(),
                      pct: Math.abs(result.farmingImpact) / 200000,
                      color: 'var(--amber)',
                      positive: true,
                      sub: 'Households receiving a stable, predictable demand signal',
                      drama: 'These families can now plan planting seasons around a reliable buyer. That is economic dignity, measured in harvests.',
                    },
                  ] as const).map((row, i) => (
                    <motion.div key={row.label}
                      initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.12 * i + 0.06, duration: 0.4 }}
                      style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 7, padding: '10px 12px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
                        <span style={{ fontSize: 22, flexShrink: 0 }}>{row.icon}</span>
                        <div style={{ flex: 1 }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 5 }}>
                            <div style={labelStyle}>{row.label}</div>
                            <div style={{ fontSize: 16, fontWeight: 700, color: row.positive ? row.color : 'var(--accent)', fontFamily: "'Inter', sans-serif" }}>{row.fmt}</div>
                          </div>
                          <AnimBar pct={row.pct} color={row.positive ? row.color : 'var(--accent)'} delay={0.2 + 0.12 * i} />
                        </div>
                      </div>
                      <div style={{ fontSize: 9, color: 'var(--text4)', lineHeight: 1.45 }}>{row.sub}</div>
                      <div style={{ fontSize: 10, color: 'var(--text3)', fontStyle: 'italic', marginTop: 5, lineHeight: 1.5, borderTop: '1px solid var(--border)', paddingTop: 5 }}>{row.drama}</div>
                    </motion.div>
                  ))}
                </div>
              </div>
            </ScrollStackItem>

            {/* CARD 4 — GLOBAL TRANSFORMATION */}
            <ScrollStackItem style={cardBase(cardStyles[3].rgb)}>
              {renderHead(cardStyles[3], '🌍', 'Phase 4 · Global Transformation', 'Years 1–5 · Strategic',
                'The Macro Outcome',
                'A small decision reshapes the global impact profile. Long-term sustainability has transformed.'
              )}
              <div style={{ padding: '12px 16px 16px' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8, marginBottom: 12 }}>
                  {commitments.map((c, i) => (
                    <motion.div key={c.key}
                      initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 0.12 * i, duration: 0.45, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] }}
                      style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 8, padding: '12px 8px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
                      <div style={{ position: 'relative', width: 64, height: 64 }}>
                        <ArcProgress value={c.current + c.delta} max={c.target} color={c.color} size={64} />
                        <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          <span style={{ fontSize: 17 }}>{c.icon}</span>
                        </div>
                      </div>
                      <div style={{ textAlign: 'center' }}>
                        <div style={{ fontSize: 9, fontWeight: 700, color: 'var(--text3)', fontFamily: "'Inter', sans-serif", textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: 2 }}>{c.key}</div>
                        {c.delta > 0.05
                          ? <div style={{ fontSize: 12, color: c.color, fontWeight: 700, fontFamily: "'Inter', sans-serif" }}>+{c.delta.toFixed(1)}%</div>
                          : <div style={{ fontSize: 10, color: 'var(--text4)' }}>No change</div>}
                        <div style={{ fontSize: 9, color: 'var(--text4)', marginTop: 1 }}>{c.desc}</div>
                      </div>
                    </motion.div>
                  ))}
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 14 }}>
                  {[
                    { label: 'Guarani Aquifer', value: result.secondOrder.aquiferStress, sub: 'São Paulo groundwater index', good: result.secondOrder.aquiferStress.includes('↓') },
                    { label: 'High-Stress Farmland', value: result.secondOrder.agriculturalLand, sub: `Hectares released · ${result.secondOrder.supplierNotice} transition`, good: result.secondOrder.agriculturalLand.includes('−') },
                  ].map(item => (
                    <div key={item.label} style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 6, padding: '9px 11px' }}>
                      <div style={labelStyle}>{item.label}</div>
                      <div style={{ fontSize: 15, fontWeight: 700, marginTop: 4, color: item.good ? 'var(--green)' : 'var(--accent)', fontFamily: "'Inter', sans-serif" }}>{item.value}</div>
                      <div style={{ fontSize: 9, color: 'var(--text4)', marginTop: 1 }}>{item.sub}</div>
                    </div>
                  ))}
                </div>
                <div style={{ marginBottom: 12, background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 6, padding: '9px 12px' }}>
                  <div style={{ ...labelStyle, marginBottom: 4 }}>System Equilibrium</div>
                  <div style={{ fontSize: 10, color: 'var(--text3)', lineHeight: 1.6 }}>
                    {'The entire ecosystem has reorganized around your decision. Long-term commitments realign. The future risk trajectory has altered. Small → big. Local → global. Immediate → generational.'}
                  </div>
                </div>
                <button
                  onClick={handleInsightClick}
                  disabled={loadingInsight}
                  style={{ width: '100%', padding: '10px 16px', background: 'var(--accent-dim)', border: '1px solid rgba(201,100,66,0.3)', borderRadius: 8, fontSize: 12, color: 'var(--accent)', cursor: loadingInsight ? 'wait' : 'pointer', fontFamily: "'Inter', sans-serif", fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, opacity: loadingInsight ? 0.7 : 1 }}>
                  <span>{loadingInsight ? '⏳' : '🔬'}</span>
                  {loadingInsight ? 'Generating Report…' : 'Unlock the Full AI Insight Report'}
                  {!loadingInsight && <span>→</span>}
                </button>
              </div>
            </ScrollStackItem>

          </ScrollStack>
        </div>

        {/* node network panel */}
        <CascadeNodePanel activeStep={activeStep} accentColor={accentColor} />

      </div>
    </div>
  );
}

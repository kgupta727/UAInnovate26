'use client';

import { useState } from 'react';
import { useStore } from '@/lib/store';
import { INGREDIENTS, SCENARIO_PRESETS, QUALITY_LEVELS } from '@/lib/constants';
import { ChangeType, IngredientConfig } from '@/types';
import CustomSelect from '@/components/ui/CustomSelect';

interface ConfigPanelProps {
  scenario: 'A' | 'B';
}

export default function ConfigPanel({ scenario }: ConfigPanelProps) {
  const store = useStore();
  const config = scenario === 'A' ? store.scenarioA : store.scenarioB;
  const updateIngredient = scenario === 'A' ? store.updateIngredientA : store.updateIngredientB;
  const addIngredient = scenario === 'A' ? store.addIngredientA : store.addIngredientB;
  const removeIngredient = scenario === 'A' ? store.removeIngredientA : store.removeIngredientB;
  const applyPreset = scenario === 'A' ? store.applyPresetA : store.applyPresetB;
  const setConstraints = scenario === 'A' ? store.setConstraintsA : store.setConstraintsB;

  const [constraintsOpen, setConstraintsOpen] = useState(false);

  const accentColor = scenario === 'A' ? 'var(--accent)' : 'var(--blue)';

  // Get ingredients not yet selected
  const selectedIds = config.ingredients.map(c => c.ingredientId);
  const availableIngredients = INGREDIENTS.filter(i => !selectedIds.includes(i.id));

  const handleAddIngredient = () => {
    if (availableIngredients.length === 0) return;
    const newConfig: IngredientConfig = {
      ingredientId: availableIngredients[0].id,
      changeType: 'reduce',
      shiftPercent: 10,
    };
    addIngredient(newConfig);
  };

  const constraints = config.constraints || {};

  return (
    <div className="card">
      <div className="card-header">
        <div className="card-title">
          {scenario === 'A' ? 'Scenario Configuration' : 'Scenario B — Configuration'}
        </div>
        <div style={{ fontSize: 10, color: 'var(--text4)' }}>
          {config.ingredients.length} ingredient{config.ingredients.length !== 1 ? 's' : ''} configured
        </div>
      </div>
      <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

        {/* ── SCENARIO PRESETS ── */}
        <div>
          <div className="field-label" style={{ marginBottom: 6 }}>Quick Presets</div>
          <div style={{ display: 'flex', gap: 6 }}>
            {SCENARIO_PRESETS.map((preset) => {
              const isActive = config.activePresetId === preset.id;
              return (
                <button
                  key={preset.id}
                  onClick={() => applyPreset(preset.id)}
                  className="preset-chip"
                  style={{
                    flex: 1,
                    padding: '8px 6px',
                    background: isActive ? 'var(--accent-dim)' : 'var(--bg)',
                    border: `1px solid ${isActive ? 'var(--accent)' : 'var(--border)'}`,
                    borderRadius: 8,
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 4,
                    position: 'relative',
                    overflow: 'hidden',
                  }}
                >
                  {isActive && (
                    <div style={{
                      position: 'absolute', top: 0, left: 0, right: 0, height: 2,
                      background: preset.accentColor,
                    }} />
                  )}
                  <span style={{ fontSize: 16, lineHeight: 1 }}>{preset.icon}</span>
                  <span style={{
                    fontSize: 10, fontWeight: 500,
                    color: isActive ? 'var(--accent)' : 'var(--text2)',
                    fontFamily: "'Inter', sans-serif",
                    textAlign: 'center',
                    lineHeight: 1.2,
                  }}>
                    {preset.name}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* ── INGREDIENT CONFIGS ── */}
        {config.ingredients.map((ingredientConfig, index) => {
          const ingredient = INGREDIENTS.find(i => i.id === ingredientConfig.ingredientId);
          if (!ingredient) return null;

          const altSupplier = ingredientConfig.sourceRegion
            ? ingredient.alternateSuppliers.find(s => s.id === ingredientConfig.sourceRegion)
            : null;

          // Compute delta vs default when alternate is selected
          const waterDelta = altSupplier
            ? Math.round(((altSupplier.waterFootprint - ingredient.waterFootprint) / ingredient.waterFootprint) * 100)
            : 0;
          const co2Delta = altSupplier
            ? Math.round(((altSupplier.co2Factor - ingredient.co2Factor) / ingredient.co2Factor) * 100)
            : 0;
          const costDelta = altSupplier
            ? Math.round(((altSupplier.pricePerUnit - ingredient.pricePerUnit) / ingredient.pricePerUnit) * 100)
            : 0;

          return (
            <div key={index} style={{
              background: 'var(--bg)', border: '1px solid var(--border)',
              borderRadius: 8, padding: 12,
              borderLeft: `3px solid ${accentColor}`,
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                <div style={{ fontSize: 11, fontFamily: "'Inter', sans-serif", color: accentColor }}>
                  Ingredient {index + 1}
                </div>
                {config.ingredients.length > 1 && (
                  <button
                    onClick={() => removeIngredient(index)}
                    style={{
                      width: 20, height: 20, borderRadius: 4,
                      background: 'transparent', border: '1px solid var(--border)',
                      color: 'var(--text4)', cursor: 'pointer', fontSize: 12,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      lineHeight: 1,
                    }}
                  >
                    ×
                  </button>
                )}
              </div>

              {/* Ingredient select */}
              <div style={{ marginBottom: 10 }}>
                <div className="field-label">Ingredient</div>
                <CustomSelect
                  value={ingredientConfig.ingredientId}
                  options={INGREDIENTS.map(i => ({
                    value: i.id,
                    label: `${i.name}${i.riskLevel === 'critical' ? ' ⚠' : i.riskLevel === 'warning' ? ' !' : ''}`,
                    disabled: selectedIds.includes(i.id) && i.id !== ingredientConfig.ingredientId,
                  }))}
                  onChange={(val) => updateIngredient(index, { ingredientId: val, sourceRegion: undefined })}
                />
              </div>

              {/* ── SOURCE REGION SELECTOR ── */}
              <div style={{ marginBottom: 10 }}>
                <div className="field-label">Source Region</div>
                <CustomSelect
                  value={ingredientConfig.sourceRegion || 'default'}
                  options={[
                    {
                      value: 'default',
                      label: `📍 ${ingredient.supplier.region} — ${ingredient.supplier.name}`,
                      meta: 'default',
                    },
                    ...ingredient.alternateSuppliers.map(alt => ({
                      value: alt.id,
                      label: `${alt.flag} ${alt.region} — ${alt.name}`,
                    })),
                  ]}
                  onChange={(val) => updateIngredient(index, {
                    sourceRegion: val === 'default' ? undefined : val,
                  })}
                  triggerStyle={altSupplier ? { borderColor: 'var(--blue)', background: 'var(--blue-dim)' } : undefined}
                />

                {/* Region comparison delta */}
                {altSupplier && (
                  <div className="region-delta">
                    <span style={{ fontWeight: 500, color: 'var(--blue)', fontSize: 10 }}>
                      {altSupplier.flag} Rerouted to {altSupplier.region}
                    </span>
                    <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
                      <span className={`delta-chip ${waterDelta <= 0 ? 'delta-pos' : 'delta-neg'}`}>
                        💧 {waterDelta > 0 ? '+' : ''}{waterDelta}%
                      </span>
                      <span className={`delta-chip ${co2Delta <= 0 ? 'delta-pos' : 'delta-neg'}`}>
                        🌿 {co2Delta > 0 ? '+' : ''}{co2Delta}%
                      </span>
                      <span className={`delta-chip ${costDelta <= 0 ? 'delta-pos' : 'delta-neg'}`}>
                        💰 {costDelta > 0 ? '+' : ''}{costDelta}%
                      </span>
                      <span className={`delta-chip ${altSupplier.riskScore < ingredient.riskScore ? 'delta-pos' : 'delta-neg'}`}>
                        ⚡ Risk {altSupplier.riskScore}
                      </span>
                    </div>
                    <div style={{ fontSize: 9, color: 'var(--text4)', marginTop: 3 }}>
                      {altSupplier.note}
                    </div>
                  </div>
                )}
              </div>

              {/* Change type */}
              {(() => {
                const sameCategorySubstitutes = INGREDIENTS.filter(
                  i => i.id !== ingredientConfig.ingredientId && i.category === ingredient.category
                );
                const canSubstitute = sameCategorySubstitutes.length > 0;
                return (
                  <div style={{ marginBottom: 10 }}>
                    <div className="field-label">Change Type</div>
                    <div className="seg-ctrl" style={{ gridTemplateColumns: '1fr 1fr 1fr 1fr' }}>
                      {(['reduce', 'increase', 'substitute', 'buffer'] as ChangeType[]).map((type) => (
                        <button
                          key={type}
                          className={`seg-opt ${ingredientConfig.changeType === type ? 'on' : ''}`}
                          onClick={() => updateIngredient(index, { changeType: type })}
                          disabled={type === 'substitute' && !canSubstitute}
                          title={type === 'substitute' && !canSubstitute ? `No same-category substitute available for ${ingredient.category}` : undefined}
                          style={type === 'substitute' && !canSubstitute ? { opacity: 0.35, cursor: 'not-allowed' } : undefined}
                        >
                          {type === 'reduce' ? 'Reduce' : type === 'increase' ? 'Increase' : type === 'substitute' ? 'Subst.' : 'Buffer'}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })()}

              {/* Substitute ingredient selector — same category only */}
              {ingredientConfig.changeType === 'substitute' && (() => {
                const substitutes = INGREDIENTS.filter(
                  i => i.id !== ingredientConfig.ingredientId && i.category === ingredient.category
                );
                const defaultSub = substitutes.find(i => i.id === ingredient.substituteId) ?? substitutes[0];
                return (
                  <div style={{ marginBottom: 10 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                      <div className="field-label" style={{ marginBottom: 0 }}>Substitute With</div>
                      <span style={{
                        fontSize: 9, fontFamily: "'Inter', sans-serif",
                        color: 'var(--text4)', background: 'var(--surface)',
                        border: '1px solid var(--border)', borderRadius: 3,
                        padding: '1px 5px',
                      }}>
                        {ingredient.category} only
                      </span>
                    </div>
                    <CustomSelect
                      value={ingredientConfig.substituteIngredientId || defaultSub?.id || ''}
                      options={substitutes.map(i => ({
                        value: i.id,
                        label: `${i.name}${i.riskLevel === 'critical' ? ' ⚠' : i.riskLevel === 'warning' ? ' !' : ''}`,
                      }))}
                      onChange={(val) => updateIngredient(index, { substituteIngredientId: val })}
                      triggerStyle={{ borderColor: 'var(--blue)', background: 'var(--blue-dim)' }}
                    />
                  </div>
                );
              })()}

              {/* Buffer weeks slider */}
              {ingredientConfig.changeType === 'buffer' && (
                <div style={{ marginBottom: 10 }}>
                  <div className="field-label">
                    Buffer Duration —{' '}
                    <span style={{ color: accentColor }}>{ingredientConfig.bufferWeeks ?? 4} weeks</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <input
                      type="range"
                      className="slider"
                      min={1}
                      max={12}
                      value={ingredientConfig.bufferWeeks ?? 4}
                      style={{'--val': `${Math.round(((ingredientConfig.bufferWeeks ?? 4) - 1) / 11 * 100)}%`} as React.CSSProperties}
                      onChange={(e) => updateIngredient(index, { bufferWeeks: parseInt(e.target.value) })}
                    />
                    <div style={{
                      fontFamily: "'Inter', sans-serif", fontSize: 12,
                      color: accentColor, minWidth: 32, textAlign: 'right',
                    }}>
                      {ingredientConfig.bufferWeeks ?? 4}w
                    </div>
                  </div>
                </div>
              )}

              {/* Shift slider — hidden for buffer mode */}
              {ingredientConfig.changeType !== 'buffer' && (
              <div>
                <div className="field-label">
                  Procurement Shift —{' '}
                  <span style={{ color: accentColor }}>{ingredientConfig.shiftPercent}%</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <input
                    type="range"
                    className="slider"
                    min={1}
                    max={30}
                    value={ingredientConfig.shiftPercent}
                    style={{'--val': `${Math.round((ingredientConfig.shiftPercent - 1) / 29 * 100)}%`} as React.CSSProperties}
                    onChange={(e) => updateIngredient(index, { shiftPercent: parseInt(e.target.value) })}
                  />
                  <div style={{
                    fontFamily: "'Inter', sans-serif", fontSize: 12,
                    color: accentColor, minWidth: 32, textAlign: 'right',
                  }}>
                    {ingredientConfig.shiftPercent}%
                  </div>
                </div>
              </div>
              )}

              {/* Ingredient info hint */}
              <div style={{
                marginTop: 8, padding: '6px 8px',
                background: 'var(--surface)', borderRadius: 8,
                fontSize: 10, color: 'var(--text)', fontFamily: "'Inter', sans-serif",
                opacity: 0.7,
              }}>
                Risk {(altSupplier || ingredient).riskScore}/100 · Water {(altSupplier || ingredient).waterFootprint} L/kg · CO₂ {(altSupplier || ingredient).co2Factor} kg/kg · {new Intl.NumberFormat('en-US').format((altSupplier || ingredient).farmingHouseholds)} HH
              </div>
            </div>
          );
        })}

        {/* Add ingredient button */}
        {availableIngredients.length > 0 && (
          <button
            onClick={handleAddIngredient}
            className="btn-add-ingredient"
          >
            + Add Ingredient
          </button>
        )}

        {/* ── CONSTRAINTS SECTION ── */}
        <div style={{
          border: '1px solid var(--border)',
          borderRadius: 8,
          overflow: 'hidden',
        }}>
          <button
            onClick={() => setConstraintsOpen(!constraintsOpen)}
            style={{
              width: '100%',
              padding: '10px 12px',
              background: constraintsOpen ? 'var(--bg)' : 'transparent',
              border: 'none',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              transition: 'all 0.2s',
            }}
          >
            <div style={{
              display: 'flex', alignItems: 'center', gap: 6,
              fontSize: 11, fontWeight: 500, color: 'var(--text2)',
              fontFamily: "'Inter', sans-serif",
            }}>
              <span style={{ fontSize: 13 }}>⚙</span>
              Constraints & Guardrails
              {(constraints.maxBudgetDelta !== undefined || constraints.riskTolerance !== undefined || constraints.qualityFloor) && (
                <span style={{
                  fontSize: 9, padding: '1px 5px', borderRadius: 3,
                  background: 'var(--green-dim)', color: 'var(--green)',
                  fontWeight: 500,
                }}>
                  Active
                </span>
              )}
            </div>
            <span style={{
              fontSize: 11, color: 'var(--text4)',
              transform: constraintsOpen ? 'rotate(180deg)' : 'rotate(0deg)',
              transition: 'transform 0.2s',
              display: 'inline-block',
            }}>
              ▾
            </span>
          </button>

          {constraintsOpen && (
            <div style={{
              padding: '12px',
              background: 'var(--bg)',
              display: 'flex', flexDirection: 'column', gap: 14,
              borderTop: '1px solid var(--border)',
            }}>
              {/* Budget ceiling */}
              <div>
                <div className="field-label" style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Budget Ceiling</span>
                  <span style={{ color: constraints.maxBudgetDelta !== undefined ? accentColor : 'var(--text4)', fontSize: 10 }}>
                    {constraints.maxBudgetDelta !== undefined ? `±$${constraints.maxBudgetDelta}/1k gal` : 'No limit'}
                  </span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <input
                    type="range"
                    className="slider"
                    min={0}
                    max={20}
                    step={1}
                    value={constraints.maxBudgetDelta ?? 10}
                    style={{'--val': `${Math.round((constraints.maxBudgetDelta ?? 10) / 20 * 100)}%`} as React.CSSProperties}
                    onChange={(e) => {
                      const val = parseInt(e.target.value);
                      setConstraints({ maxBudgetDelta: val === 0 ? undefined : val });
                    }}
                  />
                  <button
                    onClick={() => setConstraints({ maxBudgetDelta: undefined })}
                    style={{
                      fontSize: 9, padding: '2px 6px', borderRadius: 3,
                      background: constraints.maxBudgetDelta !== undefined ? 'var(--accent-dim)' : 'var(--bg)',
                      border: '1px solid var(--border)',
                      color: 'var(--text3)', cursor: 'pointer',
                    }}
                  >
                    {constraints.maxBudgetDelta !== undefined ? 'Clear' : 'Off'}
                  </button>
                </div>
              </div>

              {/* Risk tolerance */}
              <div>
                <div className="field-label" style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Risk Tolerance</span>
                  <span style={{
                    color: constraints.riskTolerance !== undefined
                      ? (constraints.riskTolerance <= 40 ? 'var(--green)' : constraints.riskTolerance <= 65 ? 'var(--amber)' : 'var(--accent)')
                      : 'var(--text4)',
                    fontSize: 10,
                  }}>
                    {constraints.riskTolerance !== undefined ? `Max ${constraints.riskTolerance}/100` : 'No limit'}
                  </span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <input
                    type="range"
                    className="slider"
                    min={20}
                    max={100}
                    value={constraints.riskTolerance ?? 70}
                    style={{'--val': `${Math.round(((constraints.riskTolerance ?? 70) - 20) / 80 * 100)}%`} as React.CSSProperties}
                    onChange={(e) => {
                      setConstraints({ riskTolerance: parseInt(e.target.value) });
                    }}
                  />
                  <button
                    onClick={() => setConstraints({ riskTolerance: undefined })}
                    style={{
                      fontSize: 9, padding: '2px 6px', borderRadius: 3,
                      background: constraints.riskTolerance !== undefined ? 'var(--accent-dim)' : 'var(--bg)',
                      border: '1px solid var(--border)',
                      color: 'var(--text3)', cursor: 'pointer',
                    }}
                  >
                    {constraints.riskTolerance !== undefined ? 'Clear' : 'Off'}
                  </button>
                </div>
              </div>

              {/* Quality floor */}
              <div>
                <div className="field-label">Quality Floor</div>
                <div className="seg-ctrl" style={{ gridTemplateColumns: '1fr 1fr 1fr' }}>
                  {QUALITY_LEVELS.map((q) => (
                    <button
                      key={q.id}
                      className={`seg-opt ${constraints.qualityFloor === q.id ? 'on' : ''}`}
                      onClick={() => setConstraints({
                        qualityFloor: constraints.qualityFloor === q.id ? undefined : q.id as 'standard' | 'premium' | 'ultra',
                      })}
                      title={q.description}
                    >
                      {q.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

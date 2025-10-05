import React, { useMemo } from 'react'
import { MODULE_TYPES } from '../data/dummyData'

export default function ModulePalette({ onAdd }) {
  const enhancedModules = useMemo(() => (
    MODULE_TYPES.map((module) => ({
      ...module,
      metrics: [
        { label: 'O₂', value: module.oxygen, key: 'oxygen' },
        { label: 'kWh', value: module.energy, key: 'energy' },
        { label: 'H₂O', value: module.water, key: 'water' },
      ],
    }))
  ), [])

  return (
    <div className="card module-palette">
      <div className="flex items-start justify-between gap-3 mb-4">
        <div>
          <h3 className="font-orbitron text-sm tracking-[0.35em] uppercase text-slate-100/80">Habitat Modules</h3>
          <p className="text-xs text-slate-300/70">Tap a module to drop it into the builder grid.</p>
        </div>
        <span className="module-palette__badge">Adaptive loadouts</span>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {enhancedModules.map((module) => (
          <button
            key={module.type}
            type="button"
            className="module-card group"
            style={{ '--module-color': module.color }}
            onClick={() => onAdd(module)}
          >
            <span className="module-card__glow" aria-hidden="true" />
            <div className="module-card__header">
              <span className="module-card__icon" aria-hidden="true">{module.type.charAt(0)}</span>
              <div>
                <p className="module-card__title">{module.type}</p>
                <p className="module-card__subtitle">Footprint · {module.size} m²</p>
              </div>
            </div>
            <div className="module-card__metrics">
              {module.metrics.map((metric) => (
                <span
                  key={metric.key}
                  className={`module-card__metric ${metric.value >= 0 ? 'module-card__metric--positive' : 'module-card__metric--negative'}`}
                >
                  {metric.label}
                  <strong>{metric.value >= 0 ? `+${metric.value}` : metric.value}</strong>
                </span>
              ))}
            </div>
            <span className="module-card__cta">Add Module</span>
          </button>
        ))}
      </div>
    </div>
  )
}

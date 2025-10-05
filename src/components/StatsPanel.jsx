import React, { useMemo } from 'react'

export default function StatsPanel({ modules, environment, setEnvironment, onGenerate, onSave, onLoad, layoutMetrics, layoutInsights = [], layoutRecommendations = [] }) {
  const totals = useMemo(() => {
    return modules.reduce(
      (acc, m) => {
        acc.size += m.size
        acc.oxygen += m.oxygen
        acc.energy += m.energy
        acc.water += m.water
        return acc
      },
      { size: 0, oxygen: 0, energy: 0, water: 0 }
    )
  }, [modules])

  const imbalance = totals.oxygen < 0 || totals.energy < 0 || totals.water < 0
  const metrics = layoutMetrics ?? { sustainability: 0, habitability: 0, resilience: 0 }

  return (
    <div className="card w-full">
      <div className="flex items-center justify-between mb-2">
        <h3 className="font-orbitron">Systems</h3>
        <select className="bg-transparent border border-white/20 rounded px-2 py-1" value={environment} onChange={(e) => setEnvironment(e.target.value)}>
          <option value="Moon">Moon</option>
          <option value="Mars">Mars</option>
          <option value="Space Station">Space Station</option>
        </select>
      </div>
      <div className="grid grid-cols-2 gap-3 text-sm">
        <div className="glass p-3 rounded">
          <div className="text-white/70">Space</div>
          <div className="text-lg">{totals.size} m²</div>
        </div>
        <div className="glass p-3 rounded">
          <div className="text-white/70">Oxygen</div>
          <div className={`text-lg ${totals.oxygen < 0 ? 'text-red-400' : 'text-green-400'}`}>{totals.oxygen} units</div>
        </div>
        <div className="glass p-3 rounded">
          <div className="text-white/70">Energy</div>
          <div className={`text-lg ${totals.energy < 0 ? 'text-red-400' : 'text-green-400'}`}>{totals.energy} kWh</div>
        </div>
        <div className="glass p-3 rounded">
          <div className="text-white/70">Water</div>
          <div className={`text-lg ${totals.water < 0 ? 'text-red-400' : 'text-green-400'}`}>{totals.water} L</div>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3 text-sm mt-3">
        <div className="glass p-3 rounded">
          <div className="text-white/70">Sustainability</div>
          <div className="text-lg text-emerald-300">{metrics.sustainability}</div>
        </div>
        <div className="glass p-3 rounded">
          <div className="text-white/70">Habitability</div>
          <div className="text-lg text-cyan-300">{metrics.habitability}</div>
        </div>
        <div className="glass p-3 rounded col-span-2">
          <div className="text-white/70">Resilience</div>
          <div className="text-lg text-indigo-300">{metrics.resilience}</div>
        </div>
      </div>
      {layoutInsights.length > 0 && (
        <div className="mt-4">
          <h4 className="font-rajdhani uppercase tracking-[0.35em] text-xs text-slate-200/70">AI Insights</h4>
          <ul className="mt-2 space-y-1 text-[0.78rem] text-slate-200/80">
            {layoutInsights.map((insight, idx) => (
              <li key={`insight-${idx}`} className="glass rounded px-3 py-2 border border-white/10">
                {insight}
              </li>
            ))}
          </ul>
        </div>
      )}
      {layoutRecommendations.length > 0 && (
        <div className="mt-3">
          <h4 className="font-rajdhani uppercase tracking-[0.35em] text-xs text-slate-200/70">Recommended Actions</h4>
          <ul className="mt-2 space-y-1 text-[0.78rem] text-amber-200/90">
            {layoutRecommendations.map((item, idx) => (
              <li key={`recommendation-${idx}`} className="glass rounded px-3 py-2 border border-amber-400/20">
                {item}
              </li>
            ))}
          </ul>
        </div>
      )}
      {imbalance && (
        <div className="mt-3 text-sm text-red-400">Alert: Systems out of balance. Add production modules.</div>
      )}
      <div className="mt-4 flex flex-wrap gap-2">
        <button className="btn-primary" onClick={onGenerate}>AI Generate Layout</button>
        <button className="btn-outline" onClick={onSave}>Save JSON</button>
        <label className="btn-outline cursor-pointer">
          Load JSON
          <input type="file" accept="application/json" className="hidden" onChange={(e) => onLoad(e.target.files?.[0])} />
        </label>
      </div>
    </div>
  )
}

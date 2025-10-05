import React, { useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import GoogleGlobe from '../components/GoogleGlobe'
import { HABITAT_LOCATIONS, PLANET_MODES } from '../data/geoLocations'

const OVERLAY_OPTIONS = [
  { key: 'solar', label: 'Solar Yield', color: '#fde047', description: 'Panel efficiency & irradiance boost', icon: '☀️' },
  { key: 'ice', label: 'Water Ice', color: '#38bdf8', description: 'Subsurface ice & extraction access', icon: '🧊' },
  { key: 'hazard', label: 'Hazard Map', color: '#f97316', description: 'Radiation, dust & terrain hazards', icon: '⚠️' },
  { key: 'logistics', label: 'Logistics', color: '#34d399', description: 'Launch windows & supply cadence', icon: '🚚' },
]

export default function GeoExplorer() {
  const [mode, setMode] = useState('earth')
  const [selected, setSelected] = useState(null)
  const [overlayState, setOverlayState] = useState({ solar: true, ice: false, hazard: false, logistics: true })

  const allMarkers = useMemo(() => HABITAT_LOCATIONS, [])
  const modeMeta = PLANET_MODES.find((m) => m.key === mode)
  const modeMarkers = useMemo(() => allMarkers.filter((marker) => marker.mode === mode), [allMarkers, mode])

  useEffect(() => {
    if (!selected || selected.mode !== mode) {
      setSelected(modeMarkers[0] ?? null)
    }
  }, [mode, modeMarkers, selected])

  const activeMarker = selected ?? modeMarkers[0] ?? null

  const overlaySummaries = useMemo(() => {
    if (modeMarkers.length === 0) return null
    const totals = modeMarkers.reduce((acc, marker) => {
      Object.entries(marker.scores ?? {}).forEach(([key, value]) => {
        acc[key] = (acc[key] ?? 0) + value
      })
      return acc
    }, {})
    const averages = Object.fromEntries(Object.entries(totals).map(([key, value]) => [key, value / modeMarkers.length]))
    const activeScores = activeMarker?.scores ?? averages
    return { averages, active: activeScores }
  }, [modeMarkers, activeMarker])

  const overlayInsights = useMemo(() => {
    if (!overlaySummaries) return []
    return OVERLAY_OPTIONS.map(({ key, label }) => {
      const score = overlaySummaries.active?.[key] ?? 0.5
      if (key === 'hazard') {
        return { label, message: score > 0.6 ? 'Hazard index elevated – plan for additional shielding and rover scouting.' : score > 0.4 ? 'Moderate hazards; monitor dust and radiation spikes.' : 'Minimal hazards detected; optimal for early deployment.' }
      }
      if (key === 'solar') {
        return { label, message: score > 0.8 ? 'Prime solar yield – deploy heliostat arrays immediately.' : score > 0.6 ? 'Good irradiance window; schedule panel expansion.' : 'Limited sunlight, pair with nukes or thermal storage.' }
      }
      if (key === 'ice') {
        return { label, message: score > 0.75 ? 'Rich subsurface ice pockets available for ISRU.' : score > 0.5 ? 'Ice extraction viable with moderate drilling.' : 'Sparse ice signatures; consider resupply routes.' }
      }
      return { label, message: score > 0.7 ? 'Logistics corridor active – launch cadence within 12 days.' : score > 0.5 ? 'Supply chain steady; maintain current manifests.' : 'Resupply constrained – cache critical materials on site.' }
    })
  }, [overlaySummaries])

  const handleToggleOverlay = (key) => {
    setOverlayState((prev) => ({ ...prev, [key]: !prev[key] }))
  }

  return (
    <section className="relative overflow-hidden">
      <div className="absolute inset-0 pointer-events-none" style={{ background: 'radial-gradient(circle at 15% 20%, rgba(76,124,243,0.22), transparent 45%), radial-gradient(circle at 80% 15%, rgba(251,191,36,0.16), transparent 55%)' }} />
      <div className="relative px-4 max-w-7xl mx-auto pt-24 pb-12 space-y-8">
        <header className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="space-y-3 max-w-3xl">
            <p className="uppercase tracking-[0.35em] text-xs text-white/60">Orbital Recon Suite</p>
            <h1 className="font-orbitron text-3xl md:text-4xl">Habitect 360 – Geo Explorer</h1>
            <p className="text-white/70 max-w-2xl leading-relaxed">Survey planetary surfaces, cross-check resource telemetry, and drop habitats directly into the mission planner. Toggle modes to switch between Earth, Mars, and Lunar datasets.</p>
          </div>
          <div className="flex gap-2 flex-wrap">
            {PLANET_MODES.map((planet) => (
              <button
                key={planet.key}
                className={`px-4 py-2 rounded-md border transition-all duration-300 font-rajdhani ${mode === planet.key ? 'bg-white/15 border-neonblue shadow-glow text-white' : 'border-white/20 text-white/70 hover:border-neonblue/60 hover:text-white'}`}
                onClick={() => {
                  setMode(planet.key)
                  setSelected(null)
                }}
              >
                {planet.label}
              </button>
            ))}
          </div>
        </header>

        <div className="grid lg:grid-cols-[minmax(0,2fr),minmax(280px,1fr)] gap-6 items-stretch">
          <div className="glass rounded-2xl relative overflow-hidden">
            <GoogleGlobe mode={mode} markers={allMarkers} onMarkerSelect={setSelected} overlaySettings={overlayState} focusMarkerId={activeMarker?.id} />
            <div className="absolute top-4 left-4 px-4 py-3 rounded-lg bg-black/45 border border-white/10 backdrop-blur-md text-sm max-w-xs">
              <div className="font-orbitron mb-1">{modeMeta?.label}</div>
              <div className="text-white/70">{modeMeta?.description}</div>
            </div>
            <div className="absolute bottom-4 left-4 right-4 grid sm:grid-cols-2 md:grid-cols-4 gap-2 text-xs">
              {OVERLAY_OPTIONS.map((option) => (
                <button
                  key={option.key}
                  onClick={() => handleToggleOverlay(option.key)}
                  className={`rounded-md border px-3 py-2 flex items-center gap-2 transition-all ${overlayState[option.key] ? 'border-white/40 bg-black/40 text-white shadow-glow' : 'border-white/15 bg-black/30 text-white/60 hover:border-white/30'}`}
                >
                  <span>{option.icon}</span>
                  <span className="flex-1 text-left">
                    <div className="font-rajdhani text-xs tracking-wide uppercase text-white/80">{option.label}</div>
                    <div className="text-[10px] text-white/50">{option.description}</div>
                  </span>
                </button>
              ))}
            </div>
          </div>

          <aside className="glass rounded-2xl p-6 space-y-5">
            <div>
              <h2 className="font-orbitron text-xl mb-1">Habitat Intel</h2>
              <p className="text-white/65 text-sm leading-relaxed">Select a glowing marker to inspect localized environment metrics, resource scores, and launch a simulation scenario.</p>
            </div>

            {activeMarker ? (
              <div className="space-y-4">
                <div>
                  <div className="text-white/50 uppercase text-xs tracking-widest">Location</div>
                  <div className="text-lg font-orbitron">{activeMarker.name}</div>
                  <div className="text-xs text-white/40">{activeMarker.tags?.join(' • ')}</div>
                </div>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <InfoTile label="Temperature" value={activeMarker.environment.temperature} />
                  <InfoTile label="Altitude" value={activeMarker.environment.altitude} />
                  <InfoTile label="Solar Potential" value={activeMarker.environment.solar} />
                  <InfoTile label="Coordinates" value={`${(activeMarker.coordinates.lat ?? 0).toFixed(2)}° / ${(activeMarker.coordinates.lng ?? 0).toFixed(2)}°`} />
                </div>
                <ScoreGrid scores={activeMarker.scores} overlayState={overlayState} />
                <button className="btn-primary w-full" onClick={() => window.open('/create', '_blank')}>Deploy Habitat Blueprint</button>
              </div>
            ) : (
              <div className="text-white/60 text-sm">No markers available for this planetary mode. Adjust filters or upload new sites in the Community Hub.</div>
            )}

            <div className="text-xs text-white/45">
              Data sources: NASA PDS, USGS Planetary Maps, ESA Copernicus. Configure API keys & datasets in <span className="font-mono">/src/data/geoLocations.js</span>.
            </div>
          </aside>
        </div>

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.8fr),minmax(0,1.2fr)]">
          <div className="glass rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-orbitron text-lg">Resource Telemetry</h3>
              <span className="text-xs uppercase tracking-[0.3em] text-white/40">Mode Averages</span>
            </div>
            <div className="space-y-3">
              {OVERLAY_OPTIONS.map((option) => (
                <TelemetryBar
                  key={option.key}
                  label={option.label}
                  color={option.color}
                  value={overlaySummaries?.averages?.[option.key] ?? 0.5}
                  active={overlayState[option.key]}
                />
              ))}
            </div>
            <div className="grid sm:grid-cols-2 gap-3 text-sm text-white/70">
              {overlayInsights.map((insight, idx) => (
                <div key={idx} className="glass p-4 rounded-lg border border-white/10 bg-white/5 text-white/75">
                  <div className="font-rajdhani text-xs uppercase tracking-[0.3em] text-white/50">{insight.label}</div>
                  <div className="text-sm text-white/80 mt-1">{insight.message}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="glass rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-orbitron text-lg">Deployment Planner</h3>
              <span className="text-xs text-white/40 uppercase tracking-[0.3em]">Action Queue</span>
            </div>
            <ul className="space-y-3 text-sm text-white/70">
              <li className="flex items-start gap-3">
                <span className="text-lg mt-0.5">🛰️</span>
                <span>Synchronize orbital pass timing with <span className="text-white/85 font-rajdhani">{modeMeta?.label}</span> window to ensure high-bandwidth uplink.</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-lg mt-0.5">🛠️</span>
                <span>Stage modular habitat kit {activeMarker ? `at ${activeMarker.name}` : ''} and run structural diagnostics via Simulation Console.</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-lg mt-0.5">🌡️</span>
                <span>Upload latest environment predictions to adjust life-support load curves before crew arrival.</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-lg mt-0.5">📡</span>
                <span>Queue Geo Explorer feed into Community Hub to crowdsource sensor calibrations.</span>
              </li>
            </ul>
            <div className="rounded-lg border border-white/15 bg-black/30 p-4 text-xs text-white/60 space-y-2">
              <div className="font-rajdhani uppercase tracking-[0.35em] text-white/45">Live Sync</div>
              <p>Use the <span className="font-mono text-white/80">/simulation</span> console to run stress tests and push parameter presets back into Geo Explorer. Location context is preserved when launching the builder.</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

function InfoTile({ label, value }) {
  return (
    <div className="glass p-3 rounded border border-white/10">
      <div className="text-white/50 text-xs uppercase tracking-widest">{label}</div>
      <div className="text-white/85 text-sm mt-1">{value}</div>
    </div>
  )
}

function ScoreGrid({ scores, overlayState }) {
  if (!scores) return null
  return (
    <div className="grid grid-cols-2 gap-3">
      {OVERLAY_OPTIONS.map((option) => (
        <div key={option.key} className={`rounded-lg border px-3 py-3 text-xs transition-all ${overlayState[option.key] ? 'border-white/30 bg-white/10' : 'border-white/10 bg-white/5'}`}>
          <div className="flex items-center justify-between">
            <span className="uppercase tracking-[0.3em] text-white/45">{option.label}</span>
            <span className="text-white/75 font-orbitron">{Math.round((scores?.[option.key] ?? 0) * 100)}%</span>
          </div>
          <div className="mt-2 h-1.5 w-full bg-white/10 rounded-full overflow-hidden">
            <div className="h-full" style={{ width: `${(scores?.[option.key] ?? 0) * 100}%`, background: option.color, opacity: 0.8 }} />
          </div>
        </div>
      ))}
    </div>
  )
}

function TelemetryBar({ label, value, color, active }) {
  const percentage = Math.round((value ?? 0) * 100)
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-xs text-white/55">
        <span>{label}</span>
        <span className="font-rajdhani text-white/80">{percentage}%</span>
      </div>
      <div className="h-2.5 rounded-full bg-white/10 overflow-hidden">
        <motion.div
          initial={{ width: '0%' }}
          animate={{ width: `${percentage}%` }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
          className="h-full"
          style={{ background: color, opacity: active ? 0.9 : 0.45 }}
        />
      </div>
    </div>
  )
}

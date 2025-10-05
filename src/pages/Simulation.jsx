import React, { useMemo, useState } from 'react'
import { motion } from 'framer-motion'

const SCENARIOS = {
  mars: {
    label: 'Mars Biosphere',
    description: 'Pressurized lava tube colony with solar-assisted geothermal storage.',
    metrics: { energy: 0.78, oxygen: 0.71, water: 0.64, morale: 0.68, radiation: 0.32 },
    environment: {
      gravity: '0.38 g',
      outsideTemp: '-63 °C',
      dayLength: '24 h 39 m',
      pressure: '540 Pa'
    },
    highlights: [
      'Regolith shielding reduces radiation by 68%.',
      'Dust devils reduce array output ~12%.',
      'Hydroponic bays recycle 78% of water.'
    ]
  },
  moon: {
    label: 'Lunar Gateway',
    description: 'Modular habitat positioned along Mare Tranquillitatis rim.',
    metrics: { energy: 0.86, oxygen: 0.74, water: 0.58, morale: 0.72, radiation: 0.41 },
    environment: {
      gravity: '0.16 g',
      outsideTemp: '-53 °C avg',
      dayLength: '708 h',
      pressure: 'Vacuum'
    },
    highlights: [
      'Heliostat farm provides continuous energy during lunar day.',
      'Thermal swings require aggressive radiator cycling.',
      'Ice mining crew replenishes reserves every 42 hours.'
    ]
  },
  orbital: {
    label: 'Orbital Ring Habitat',
    description: 'Grav-wheel station with AI-managed life support and plasma drives.',
    metrics: { energy: 0.9, oxygen: 0.83, water: 0.79, morale: 0.81, radiation: 0.22 },
    environment: {
      gravity: '0.95 g (spin)',
      outsideTemp: '-270 °C',
      dayLength: '90 min orbit',
      pressure: '101 kPa'
    },
    highlights: [
      'Fusion core maintains 3.2 MW surplus.',
      'Radiation belts spike during aurora events.',
      'Crew morale stabilised by holodeck immersion cycles.'
    ]
  }
}

const EVENT_OPTIONS = [
  {
    key: 'radiation',
    label: 'Radiation Flare',
    subtitle: 'Simulate solar storm and shielding load',
    icon: '☢️'
  },
  {
    key: 'dust',
    label: 'Dust Storm / Debris',
    subtitle: 'Degraded solar & clogged intakes',
    icon: '🌪️'
  },
  {
    key: 'boost',
    label: 'System Boost',
    subtitle: 'Route extra power & crew focus',
    icon: '⚡'
  }
]

const EVENT_EFFECTS = {
  radiation: { energy: -0.05, oxygen: -0.06, water: -0.02, morale: -0.08, radiation: 0.24 },
  dust: { energy: -0.08, oxygen: -0.03, water: -0.05, morale: -0.05, radiation: 0.05 },
  boost: { energy: 0.12, oxygen: 0.05, water: 0.06, morale: 0.11, radiation: -0.08 }
}

const METRIC_CONFIG = {
  energy: {
    label: 'Energy Grid',
    description: 'Power availability across arrays, storage, and backup systems',
    gradient: 'from-neonblue/40 via-sky-400/30 to-cyan-400/20',
    trendColor: '#60a5fa',
    formatter: (value) => `${Math.round(value * 100)}% capacity`,
    positiveGood: true
  },
  oxygen: {
    label: 'Life Support',
    description: 'Oxygen scrubbers & bio-reactor throughput',
    gradient: 'from-emerald-500/40 via-green-400/20 to-teal-400/10',
    trendColor: '#34d399',
    formatter: (value) => `${Math.round(value * 100)}% saturation`,
    positiveGood: true
  },
  water: {
    label: 'Water Recycling',
    description: 'Closed-loop efficiency & reserves',
    gradient: 'from-sky-400/40 via-indigo-400/20 to-violet-400/10',
    trendColor: '#818cf8',
    formatter: (value) => `${Math.round(value * 100)}% reclaimed`,
    positiveGood: true
  },
  morale: {
    label: 'Crew Morale',
    description: 'Emotion AI pulse + recreation quotas',
    gradient: 'from-fuchsia-500/40 via-rose-400/20 to-orange-400/10',
    trendColor: '#f472b6',
    formatter: (value) => `${Math.round(value * 100)}% upbeat`,
    positiveGood: true
  },
  radiation: {
    label: 'Radiation Exposure',
    description: 'Net exposure after shielding & field modulation',
    gradient: 'from-amber-500/40 via-red-500/20 to-rose-500/10',
    trendColor: '#fb7185',
    formatter: (value) => `${Math.round((1 - value) * 100)}% shielded`,
    positiveGood: false
  }
}

const INTENSITY_WEIGHTS = {
  energy: 0.08,
  oxygen: 0.06,
  water: 0.05,
  morale: 0.07,
  radiation: 0.09
}

const MetricKeys = ['energy', 'oxygen', 'water', 'morale']

export default function Simulation() {
  const [scenarioKey, setScenarioKey] = useState('mars')
  const [loadIntensity, setLoadIntensity] = useState(55)
  const [eventStates, setEventStates] = useState({ radiation: false, dust: true, boost: false })

  const scenario = SCENARIOS[scenarioKey]

  const metrics = useMemo(() => {
    const base = scenario.metrics
    const drift = (loadIntensity - 50) / 100

    const totalEffect = Object.entries(eventStates).reduce((effects, [event, enabled]) => {
      if (!enabled) return effects
      const effectValues = EVENT_EFFECTS[event]
      Object.entries(effectValues).forEach(([metricKey, delta]) => {
        effects[metricKey] = (effects[metricKey] ?? 0) + delta
      })
      return effects
    }, {})

    return Object.entries(base).reduce((acc, [metricKey, baseValue]) => {
      const intensityPull = (INTENSITY_WEIGHTS[metricKey] ?? 0) * drift
      const eventPull = totalEffect[metricKey] ?? 0
      const value = clamp(baseValue + intensityPull + eventPull, metricKey === 'radiation' ? 0.05 : 0.1, 0.98)
      const change = value - baseValue
      acc[metricKey] = {
        value,
        change,
        base: baseValue,
        status: getStatus(metricKey, value)
      }
      return acc
    }, {})
  }, [scenario, loadIntensity, eventStates])

  const stabilityScore = useMemo(() => {
    const average = (metrics.energy.value + metrics.oxygen.value + metrics.water.value + metrics.morale.value) / 4
    return Math.round(average * 100)
  }, [metrics])

  const timelineSeries = useMemo(() => buildTrendSeries(metrics, eventStates, loadIntensity), [metrics, eventStates, loadIntensity])

  const alerts = useMemo(() => buildAlerts(metrics, eventStates), [metrics, eventStates])

  const activityFeed = useMemo(() => buildActivityFeed(alerts, eventStates, scenario, loadIntensity, stabilityScore, metrics), [alerts, eventStates, scenario, loadIntensity, stabilityScore, metrics])

  const handleToggleEvent = (key) => {
    setEventStates((prev) => ({ ...prev, [key]: !prev[key] }))
  }

  return (
    <section className="relative overflow-hidden">
      <div className="absolute inset-0 opacity-60 pointer-events-none" style={{ background: 'radial-gradient(circle at 20% 20%, rgba(76,124,243,0.28), transparent 40%), radial-gradient(circle at 80% 10%, rgba(252,165,255,0.24), transparent 45%)' }} />
      <div className="relative max-w-7xl mx-auto px-4 pt-24 pb-16 space-y-10">
        <header className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="space-y-3 max-w-3xl">
            <p className="uppercase tracking-[0.35em] text-xs text-white/60">Mission Control</p>
            <h1 className="font-orbitron text-3xl md:text-4xl">Habitat Simulation Console</h1>
            <p className="text-white/70 leading-relaxed">Blend environmental stressors, crew sentiment, and resource loads to see how your habitat responds in real time. Tune solar output, toggle emergencies, and watch the dashboards react.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {Object.entries(SCENARIOS).map(([key, meta]) => (
              <motion.button
                key={key}
                whileTap={{ scale: 0.97 }}
                className={`px-4 py-2 rounded-md border transition-all duration-300 font-rajdhani ${scenarioKey === key ? 'bg-white/15 border-neonblue shadow-glow text-white' : 'border-white/20 text-white/70 hover:border-neonblue/60 hover:text-white'}`}
                onClick={() => setScenarioKey(key)}
              >
                {meta.label}
              </motion.button>
            ))}
          </div>
        </header>

        <div className="grid gap-8 lg:grid-cols-[minmax(0,2fr),minmax(260px,1fr)]">
          <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {Object.keys(METRIC_CONFIG).map((metricKey) => (
                <MetricCard key={metricKey} metricKey={metricKey} data={metrics[metricKey]} timeline={timelineSeries[metricKey]} />
              ))}
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              <motion.div className="card relative overflow-hidden" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
                <div className="absolute inset-0 bg-gradient-to-br from-white/5 via-white/0 to-white/10 pointer-events-none" />
                <div className="flex flex-col gap-6 md:flex-row md:items-center">
                  <div className="relative mx-auto">
                    <div className="w-44 h-44 rounded-full border border-white/10 flex items-center justify-center" style={{ background: `radial-gradient(circle at 30% 30%, rgba(151, 244, 255, 0.18), rgba(76,124,243,0.05))` }}>
                      <motion.div
                        className="w-32 h-32 rounded-full flex items-center justify-center text-center"
                        style={{
                          background: `conic-gradient(#4c7cf3 ${stabilityScore * 3.6}deg, rgba(76,124,243,0.15) ${stabilityScore * 3.6}deg)`
                        }}
                        animate={{ rotate: [0, 1.5, 0] }}
                        transition={{ repeat: Infinity, duration: 8, ease: 'easeInOut' }}
                      >
                        <div>
                          <div className="text-4xl font-orbitron">{stabilityScore}</div>
                          <div className="text-xs uppercase tracking-widest text-white/60">Stability</div>
                        </div>
                      </motion.div>
                    </div>
                  </div>
                  <div className="space-y-3 text-sm text-white/70 md:flex-1">
                    <p className="text-white/80">Stability score represents the average health of energy, oxygen, water, and crew morale systems. Current configuration keeps the habitat {stabilityScore >= 75 ? 'well within' : stabilityScore >= 60 ? 'within' : 'approaching'} safe operating thresholds.</p>
                    <ul className="space-y-2">
                      <li className="flex items-start gap-2"><span className="mt-1 h-1.5 w-1.5 rounded-full bg-neonblue"></span><span>Energy reserve buffer: <span className="text-white/90">{Math.round(metrics.energy.value * loadIntensity)} kWh / hr safety margin</span></span></li>
                      <li className="flex items-start gap-2"><span className="mt-1 h-1.5 w-1.5 rounded-full bg-emerald-400"></span><span>O₂ scrubbers cycling at <span className="text-white/90">{Math.round(metrics.oxygen.value * 18)} kg/h</span></span></li>
                      <li className="flex items-start gap-2"><span className="mt-1 h-1.5 w-1.5 rounded-full bg-rose-400"></span><span>Radiation flux held to <span className="text-white/90">{formatRadiation(metrics.radiation.value)}</span></span></li>
                    </ul>
                  </div>
                </div>
              </motion.div>

              <motion.div className="card space-y-4" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, delay: 0.1 }}>
                <div>
                  <h3 className="font-orbitron text-lg">Environment Notes</h3>
                  <p className="text-sm text-white/60">{scenario.description}</p>
                </div>
                <div className="grid grid-cols-2 gap-3 text-xs uppercase tracking-widest text-white/60">
                  <div>
                    <div className="text-white/40">Gravity</div>
                    <div className="text-white/80 text-base">{scenario.environment.gravity}</div>
                  </div>
                  <div>
                    <div className="text-white/40">Exterior Temp</div>
                    <div className="text-white/80 text-base">{scenario.environment.outsideTemp}</div>
                  </div>
                  <div>
                    <div className="text-white/40">Day Length</div>
                    <div className="text-white/80 text-base">{scenario.environment.dayLength}</div>
                  </div>
                  <div>
                    <div className="text-white/40">Atmosphere</div>
                    <div className="text-white/80 text-base">{scenario.environment.pressure}</div>
                  </div>
                </div>
                <ul className="space-y-2 text-sm text-white/60">
                  {scenario.highlights.map((item, index) => (
                    <li key={index} className="flex items-start gap-2">
                      <span className="mt-1 h-1.5 w-1.5 rounded-full bg-white/40"></span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </motion.div>
            </div>

            <motion.div className="card space-y-4" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.15 }}>
              <div className="flex items-center justify-between">
                <h3 className="font-orbitron text-lg">Activity Feed</h3>
                <span className="text-xs uppercase tracking-[0.3em] text-white/40">Last 12 hrs</span>
              </div>
              <ul className="space-y-3 text-sm text-white/70">
                {activityFeed.map((event, idx) => (
                  <li key={idx} className="flex gap-3">
                    <span className="font-rajdhani text-white/80 text-xs px-2 py-1 rounded bg-white/10 border border-white/10">{event.label}</span>
                    <span>{event.message}</span>
                  </li>
                ))}
              </ul>
              {alerts.length > 0 && (
                <div className="rounded-lg border border-amber-400/40 bg-amber-500/10 p-3 text-amber-200/90 text-xs uppercase tracking-[0.3em]">
                  {alerts.length} active alert{alerts.length > 1 ? 's' : ''} – review mitigation checklist
                </div>
              )}
            </motion.div>
          </div>

          <aside className="space-y-6">
            <motion.div className="card space-y-5" initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.45 }}>
              <div className="flex items-center justify-between">
                <h3 className="font-orbitron text-lg">Scenario Controls</h3>
                <span className="text-xs text-white/50 uppercase tracking-[0.28em]">Load Factor</span>
              </div>
              <div>
                <div className="flex items-center justify-between text-xs text-white/60 mb-1">
                  <span>Minimal</span>
                  <span>Critical</span>
                </div>
                <input
                  type="range"
                  min={30}
                  max={90}
                  value={loadIntensity}
                  onChange={(event) => setLoadIntensity(Number(event.target.value))}
                  className="w-full accent-neonblue"
                />
                <div className="mt-2 text-sm text-white/70">System load set to <span className="text-white/90 font-rajdhani">{loadIntensity}%</span> ({loadIntensity >= 70 ? 'peak operations' : loadIntensity <= 40 ? 'conservation mode' : 'nominal demand'}).</div>
              </div>
              <div className="grid gap-3">
                {EVENT_OPTIONS.map((option) => {
                  const active = eventStates[option.key]
                  return (
                    <motion.button
                      key={option.key}
                      whileTap={{ scale: 0.97 }}
                      onClick={() => handleToggleEvent(option.key)}
                      className={`flex items-start gap-3 rounded-lg border px-3 py-3 text-left transition-all ${active ? 'border-neonblue bg-neonblue/10 shadow-glow text-white' : 'border-white/15 hover:border-neonblue/50 text-white/70'}`}
                    >
                      <span className="text-xl leading-none mt-0.5">{option.icon}</span>
                      <span className="space-y-1">
                        <div className="font-rajdhani text-base">{option.label}</div>
                        <div className="text-xs text-white/60">{option.subtitle}</div>
                        <div className={`text-xs uppercase tracking-[0.35em] ${active ? 'text-neonblue/80' : 'text-white/30'}`}>{active ? 'ACTIVE' : 'IDLE'}</div>
                      </span>
                    </motion.button>
                  )
                })}
              </div>
            </motion.div>

            <motion.div className="card space-y-4" initial={{ opacity: 0, x: 28 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.45, delay: 0.1 }}>
              <div className="flex items-center justify-between">
                <h3 className="font-orbitron text-lg">Adaptive Insights</h3>
                <span className="text-xs text-white/40 uppercase tracking-[0.28em]">AI Summary</span>
              </div>
              <ul className="space-y-3 text-sm text-white/70">
                <li>
                  <strong className="text-white/80">Power:</strong> Route {eventStates.dust ? 'additional battery stacks to offset dust loading.' : eventStates.boost ? 'surplus energy into hydroponics for boosted morale.' : '15% of surplus to storage to extend blackout tolerance.'}
                </li>
                <li>
                  <strong className="text-white/80">Life Support:</strong> {metrics.oxygen.value < 0.65 ? 'Spin up spare bioreactors and reduce EVA schedule.' : 'Maintain current cycle; O₂ buffering remains stable.'}
                </li>
                <li>
                  <strong className="text-white/80">Crew State:</strong> {metrics.morale.value < 0.6 ? 'Deploy immersive recreation loop and enable mindfulness prompts.' : 'Crew sentiment trending positive. Continue standard enrichment cadence.'}
                </li>
                <li>
                  <strong className="text-white/80">Shielding:</strong> {eventStates.radiation ? 'Emergency shutters deployed. Monitor exposure metrics every 15 minutes.' : metrics.radiation.value < 0.35 ? 'Mag-shield running cool; consider reallocating power to science module.' : 'Increase regolith loader cycles to thicken shielding shells.'}
                </li>
              </ul>
            </motion.div>
          </aside>
        </div>
      </div>
    </section>
  )
}

function MetricCard({ metricKey, data, timeline }) {
  const config = METRIC_CONFIG[metricKey]
  if (!data || !config) return null

  const displayChange = Math.round((config.positiveGood ? data.change : -data.change) * 1000) / 10
  const isPositive = displayChange >= 0

  return (
    <motion.div
      className="card relative overflow-hidden"
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: Object.keys(METRIC_CONFIG).indexOf(metricKey) * 0.05 }}
    >
      <div className={`absolute inset-0 bg-gradient-to-br ${config.gradient} opacity-60 pointer-events-none`} />
      <div className="flex flex-col gap-3 relative">
        <div>
          <div className="flex items-center justify-between">
            <h3 className="font-orbitron text-lg text-white/90">{config.label}</h3>
            <span className={`text-xs font-rajdhani uppercase tracking-[0.3em] ${isPositive ? 'text-emerald-300/80' : 'text-rose-300/80'}`}>
              {isPositive ? '▲' : '▼'} {Math.abs(displayChange).toFixed(1)}%
            </span>
          </div>
          <p className="text-xs text-white/60 mt-1 leading-snug">{config.description}</p>
        </div>
        <div>
          <div className="text-3xl font-orbitron text-white/90">{config.formatter(data.value)}</div>
          <div className="text-xs text-white/50 uppercase tracking-[0.22em]">{data.status}</div>
        </div>
        <div className="h-2 rounded-full bg-white/10 overflow-hidden">
          <motion.div
            initial={{ width: '10%' }}
            animate={{ width: `${clamp(config.positiveGood ? data.value : 1 - data.value, 0.05, 0.98) * 100}%` }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
            className="h-full bg-gradient-to-r from-white/60 via-white/80 to-white"
          />
        </div>
        {timeline && timeline.length > 1 && (
          <Sparkline id={`spark-${metricKey}`} data={timeline} color={config.trendColor} />
        )}
      </div>
    </motion.div>
  )
}

function Sparkline({ id, data, color }) {
  const path = useMemo(() => {
    if (!data || data.length === 0) return 'M0 0'
    const max = Math.max(...data)
    const min = Math.min(...data)
    const range = max - min || 1
    return data
      .map((value, index) => {
        const x = (index / (data.length - 1)) * 100
        const y = 40 - ((value - min) / range) * 35
        return `${index === 0 ? 'M' : 'L'}${x.toFixed(2)} ${y.toFixed(2)}`
      })
      .join(' ')
  }, [data])

  return (
    <svg viewBox="0 0 100 40" className="w-full h-16 mt-2">
      <defs>
        <linearGradient id={id} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.45" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={`${path} L100 40 L0 40 Z`} fill={`url(#${id})`} opacity="0.35" />
      <path d={path} fill="none" stroke={color} strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  )
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value))
}

function getStatus(metricKey, value) {
  if (metricKey === 'radiation') {
    if (value > 0.65) return 'Critical exposure'
    if (value > 0.45) return 'Monitor shielding'
    if (value > 0.3) return 'Shielded'
    return 'Nominal field'
  }
  if (value >= 0.82) return 'Optimal'
  if (value >= 0.68) return 'Stable'
  if (value >= 0.55) return 'Needs support'
  return 'At risk'
}

function buildTrendSeries(metrics, events, intensity) {
  const length = 16
  const basePhase = intensity / 35
  return Object.fromEntries(
    Object.entries(metrics).map(([metricKey, metric]) => {
      const eventLift = events.boost ? 0.03 : 0
      const eventDrag = (events.dust && metricKey === 'energy') || (events.radiation && metricKey !== 'radiation') ? 0.04 : 0
      const baseline = metric.value
      const waveOffset = metricKey === 'radiation' ? 1.1 : MetricKeys.indexOf(metricKey) * 0.4

      const series = Array.from({ length }, (_, index) => {
        const wave = Math.sin(index * 0.45 + basePhase + waveOffset) * (0.05 + intensity / 400)
        const drift = metric.change * (index / length) * 1.4
        const eventMod = eventLift - eventDrag * Math.sin(index * 0.3)
        const noise = ((index % 3) - 1) * 0.005 * (events.dust ? 1.6 : 1)
        return clamp(baseline + wave + drift + eventMod + noise, metricKey === 'radiation' ? 0.05 : 0.08, 0.98)
      })

      return [metricKey, series]
    })
  )
}

function buildAlerts(metrics, events) {
  const alerts = []
  if (metrics.oxygen.value < 0.62) alerts.push('O₂ scrubbers trending low – activate microbial backup loop.')
  if (metrics.water.value < 0.55) alerts.push('Water reclaimers below threshold – schedule ice haul or adjust rationing.')
  if (metrics.morale.value < 0.58) alerts.push('Crew morale dipping – deploy immersion pods or adjust shift cadence.')
  if (metrics.radiation.value > 0.55) alerts.push('Radiation risk rising – increase regolith cover and enable mag-field mode.')
  if (events.radiation) alerts.push('Solar storm scenario active – restrict EVA to emergency only.')
  if (events.dust) alerts.push('Dust ingress detected – engage airflow scrubbing and clean filters.')
  return alerts
}

function buildActivityFeed(alerts, events, scenario, loadIntensity, stabilityScore, metrics) {
  const feed = []

  feed.push({ label: 'SYS', message: `Load factor locked at ${loadIntensity}%. Predictive AI estimates ${stabilityScore}% mission stability.` })

  if (events.boost) {
    feed.push({ label: 'PWR', message: 'Boost mode channelling surplus energy into farm LEDs and EVA charging banks.' })
  } else {
    feed.push({ label: 'PWR', message: 'Standard load balancing maintains grid within ±4% drift.' })
  }

  if (events.radiation) {
    feed.push({ label: 'RAD', message: 'Coronal mass ejection tracked – shutters sealed and plasma field amplified.' })
  } else if (metrics.radiation && metrics.radiation.value < 0.35) {
    feed.push({ label: 'RAD', message: 'Radiation shields operating nominally, crew exposure minimal.' })
  }

  if (events.dust) {
    feed.push({ label: 'ENV', message: 'Dust profile elevated – solar sweep drones dispatched for panel cleaning.' })
  } else {
    feed.push({ label: 'ENV', message: `${scenario.label} exterior environment stable; next window for EVA in 3 hrs.` })
  }

  alerts.slice(0, 2).forEach((alert) => {
    feed.push({ label: 'ALRT', message: alert })
  })

  if (feed.length < 6) {
    feed.push({ label: 'CREW', message: 'Crew circadian sync holding; sentiment monitors show positive variance.' })
  }

  return feed
}

function formatRadiation(value) {
  const microsieverts = Math.round(value * 420)
  return `${microsieverts} μSv/hr`
}

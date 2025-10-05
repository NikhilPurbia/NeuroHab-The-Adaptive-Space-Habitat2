import React, { useMemo } from 'react'

const DEFAULT_METRICS = { sustainability: 0, habitability: 0, resilience: 0 }

const KIT_LIBRARY = [
  {
    id: 'powerShield',
    label: 'Deploy Solar Shield Kit',
    summary: 'Dual Solar Arrays plus a Control Center recalibration erases energy debt and hardens the grid.',
    modules: ['Solar Array', 'Solar Array', 'Control Center'],
    tags: ['energy', 'resilience'],
  },
  {
    id: 'lifeSupportLoop',
    label: 'Close the Life-Support Loop',
    summary: 'Greenhouse and Water Reclaimer pair keep oxygen and hydration reserves positive during long missions.',
    modules: ['Greenhouse', 'Water Reclaimer'],
    tags: ['oxygen', 'water', 'habitability'],
  },
  {
    id: 'scienceBurst',
    label: 'Research Surge Node',
    summary: 'Adds a Lab and Living Pod so scientists can stay on-site for extended experiment cycles.',
    modules: ['Lab', 'Living Pod'],
    tags: ['habitability'],
  },
]

function countByType(modules) {
  return modules.reduce((acc, module) => {
    const type = module.type || 'Unknown'
    acc[type] = (acc[type] ?? 0) + 1
    return acc
  }, {})
}

function buildAlerts(environment, totals, metrics, counts) {
  const alerts = []

  if (totals.energy < 0) {
    alerts.push({
      id: 'energy-deficit',
      title: 'Power grid deficit detected',
      detail: `${Math.round(totals.energy)} kWh`,
      tone: 'critical',
      hint: 'Deploy Solar Shield Kit to stabilise generation.',
    })
  } else if (totals.energy < 6) {
    alerts.push({
      id: 'energy-margin',
      title: 'Low power surplus',
      detail: `${Math.round(totals.energy)} kWh reserve`,
      tone: 'warning',
      hint: 'Consider adding an extra Solar Array for upcoming payloads.',
    })
  }

  if (totals.oxygen < 0) {
    alerts.push({
      id: 'oxygen-deficit',
      title: 'Life support oxygen gap',
      detail: `${Math.round(totals.oxygen)} units`,
      tone: 'critical',
      hint: 'Close the Life-Support Loop to boost production.',
    })
  }

  if (totals.water < 0) {
    alerts.push({
      id: 'water-deficit',
      title: 'Water processing deficit',
      detail: `${Math.round(totals.water)} L`,
      tone: 'warning',
      hint: 'Water reclaimers help recycle crew consumption.',
    })
  }

  if (metrics.resilience < 30) {
    alerts.push({
      id: 'resilience-low',
      title: 'Mission resilience below spec',
      detail: `Score ${metrics.resilience}`,
      tone: 'critical',
      hint: 'Distribute redundant modules to avoid single-point failures.',
    })
  }

  if (environment === 'Mars' && (counts['Solar Array'] ?? 0) < 2) {
    alerts.push({
      id: 'mars-solar',
      title: 'Storm readiness incomplete',
      detail: 'Mars scenarios require dual solar farms for redundancy.',
      tone: 'advisory',
      hint: 'Solar Shield Kit fast-tracks compliance.',
    })
  }

  if (environment === 'Space Station' && (counts['Lab'] ?? 0) < 1) {
    alerts.push({
      id: 'station-lab',
      title: 'Orbital research node missing',
      detail: 'Add a Lab to support station science workflow.',
      tone: 'advisory',
      hint: 'Research Surge Node bundles an extra lab with living support.',
    })
  }

  return alerts
}

function selectKits(environment, totals, metrics) {
  return KIT_LIBRARY.filter((kit) => {
    if (kit.tags.includes('energy') && totals.energy < 6) return true
    if (kit.tags.includes('oxygen') && totals.oxygen < 4) return true
    if (kit.tags.includes('water') && totals.water < 4) return true
    if (kit.tags.includes('habitability') && metrics.habitability < 60) return true
    if (kit.tags.includes('resilience') && metrics.resilience < 40) return true
    if (environment === 'Mars' && kit.id === 'powerShield') return true
    if (environment === 'Space Station' && kit.id === 'scienceBurst') return true
    return false
  })
}

export default function MissionAdviser({ environment, modules = [], metrics = DEFAULT_METRICS, onApplyFix }) {
  const totals = useMemo(() => (
    modules.reduce((acc, module) => {
      acc.energy += module.energy ?? 0
      acc.oxygen += module.oxygen ?? 0
      acc.water += module.water ?? 0
      return acc
    }, { energy: 0, oxygen: 0, water: 0 })
  ), [modules])

  const counts = useMemo(() => countByType(modules), [modules])
  const alerts = useMemo(() => buildAlerts(environment, totals, metrics ?? DEFAULT_METRICS, counts), [environment, totals, metrics, counts])
  const kits = useMemo(() => selectKits(environment, totals, metrics ?? DEFAULT_METRICS), [environment, totals, metrics])

  return (
    <div className="card mission-adviser">
      <header className="mission-card__header">
        <div>
          <h3 className="font-orbitron text-sm tracking-[0.35em] uppercase text-slate-100/80">Mission Adviser</h3>
          <p className="text-xs text-slate-300/70">AI diagnoses systemic risks and deployable fix kits.</p>
        </div>
        <span className="mission-card__badge">Beta</span>
      </header>

      <section className="mission-section">
        <h4 className="mission-section__title">Critical alerts</h4>
        {alerts.length === 0 ? (
          <div className="mission-alert mission-alert--success">
            <strong>All systems nominal.</strong> Resilience margin at {metrics?.resilience ?? 0}.
          </div>
        ) : (
          <ul className="mission-alert-list">
            {alerts.map((alert) => (
              <li key={alert.id} className={`mission-alert mission-alert--${alert.tone}`}>
                <div className="mission-alert__heading">
                  <strong>{alert.title}</strong>
                  <span>{alert.detail}</span>
                </div>
                <p className="mission-alert__hint">{alert.hint}</p>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="mission-section">
        <h4 className="mission-section__title">Deployable solution kits</h4>
        {kits.length === 0 ? (
          <p className="mission-empty">No immediate kits required. Explore innovation builds once new goals emerge.</p>
        ) : (
          <ul className="mission-kit-list">
            {kits.map((kit) => (
              <li key={kit.id} className="mission-kit">
                <div>
                  <h5 className="mission-kit__title">{kit.label}</h5>
                  <p className="mission-kit__summary">{kit.summary}</p>
                  <div className="mission-kit__modules">
                    {kit.modules.map((module) => (
                      <span key={module} className="mission-kit__module-chip">{module}</span>
                    ))}
                  </div>
                </div>
                <button
                  type="button"
                  className="mission-kit__cta"
                  onClick={() => onApplyFix?.(kit)}
                >
                  Implement Fix
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}

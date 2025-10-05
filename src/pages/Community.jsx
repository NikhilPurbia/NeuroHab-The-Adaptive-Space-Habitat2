import React, { useMemo, useState } from 'react'
import { motion } from 'framer-motion'

const COMMUNITY_PROJECTS = [
  {
    id: 'ares-dome',
    title: 'Ares Vallis Biosphere',
    author: 'Nova Engineering Coop',
    environment: 'Mars',
    modules: 18,
    downloads: 941,
    likes: 612,
    rating: 4.8,
    energyScore: 0.88,
    oxygenScore: 0.79,
    waterScore: 0.74,
    tags: ['Mars', 'Hydroponics', 'Shielded'],
    description: 'Geodesic biodome with regolith shielding and algae scrubber belts.',
    lastUpdated: '2 hrs ago',
    previewGradient: 'from-orange-500/50 via-rose-500/40 to-violet-500/40'
  },
  {
    id: 'luna-ring',
    title: 'Lunar Halo Habitat',
    author: 'Orbital Architects',
    environment: 'Moon',
    modules: 12,
    downloads: 728,
    likes: 488,
    rating: 4.6,
    energyScore: 0.76,
    oxygenScore: 0.72,
    waterScore: 0.58,
    tags: ['Moon', 'Radiation Shielding'],
    description: 'Crater-rim torus with lava tube expansion and heliostat mirrors.',
    lastUpdated: '6 hrs ago',
    previewGradient: 'from-slate-200/40 via-cyan-200/30 to-indigo-400/40'
  },
  {
    id: 'oceanic-halo',
    title: 'Halo Oceanic Platform',
    author: 'AquaDyne Labs',
    environment: 'Earth',
    modules: 9,
    downloads: 1120,
    likes: 742,
    rating: 4.9,
    energyScore: 0.93,
    oxygenScore: 0.84,
    waterScore: 0.91,
    tags: ['Earth', 'Aquaculture', 'Wave Energy'],
    description: 'Floating habitat with kelp bioreactors and wave energy network.',
    lastUpdated: '12 hrs ago',
    previewGradient: 'from-sky-400/70 via-emerald-400/40 to-cyan-300/30'
  },
  {
    id: 'ringstation',
    title: 'Orbital Ring Station',
    author: 'Axion Space Collective',
    environment: 'Orbital',
    modules: 26,
    downloads: 684,
    likes: 518,
    rating: 4.7,
    energyScore: 0.89,
    oxygenScore: 0.87,
    waterScore: 0.82,
    tags: ['Orbital', 'Artificial Gravity'],
    description: 'Grav-wheel habitat with plasma drives and AI-managed life support.',
    lastUpdated: '1 day ago',
    previewGradient: 'from-purple-500/60 via-blue-500/50 to-cyan-400/40'
  }
]

const MISSION_REQUESTS = [
  {
    id: 'mission-aurora',
    title: 'Aurora Ice Relay',
    site: 'Aurora Arctic Observatory',
    eta: 'Launch window in 6 days',
    needs: 'Need compact hydroponic module compatible with -30 °C exterior swings.',
    tags: ['Cryo', 'Hydroponics']
  },
  {
    id: 'mission-eos',
    title: 'Eos Ridge Solar Forge',
    site: 'Mars High Plateau',
    eta: 'Mission briefing tomorrow',
    needs: 'Looking for heliostat array layouts and dust-proof robotics shell.',
    tags: ['Solar', 'Robotics']
  },
  {
    id: 'mission-farside',
    title: 'Farside Radio Crater',
    site: 'Lunar Far-side Basin',
    eta: 'Supply pod staging in 11 days',
    needs: 'Seeking comms tower designs with minimal interference signature.',
    tags: ['Communications', 'Lunar']
  }
]

const KNOWLEDGE_ITEMS = [
  {
    title: 'Habitat Layout Kit v0.9',
    description: 'Latest JSON schema for module placement — supports gravity wheels + modular lava tubes.',
    action: 'Download Schema',
    href: '#'
  },
  {
    title: 'Radiation Shielding Cookbook',
    description: 'Best practices for regolith layering, water jackets, and superconducting mag-shields.',
    action: 'View Guide',
    href: '#'
  },
  {
    title: 'Emotion AI Mood Palettes',
    description: 'Crowdsourced lighting & audio presets that uplift crew morale during long expeditions.',
    action: 'Import Preset',
    href: '#'
  }
]

const TAG_OPTIONS = ['All', 'Earth', 'Mars', 'Moon', 'Orbital', 'Hydroponics', 'Aquaculture', 'Shielded', 'Solar']

export default function Community() {
  const [activeTag, setActiveTag] = useState('All')
  const [viewMode, setViewMode] = useState('grid')

  const projectStats = useMemo(() => {
    const totalModules = COMMUNITY_PROJECTS.reduce((acc, project) => acc + project.modules, 0)
    const averageRating = COMMUNITY_PROJECTS.reduce((acc, project) => acc + project.rating, 0) / COMMUNITY_PROJECTS.length
    const totalDownloads = COMMUNITY_PROJECTS.reduce((acc, project) => acc + project.downloads, 0)
    return {
      totalModules,
      averageRating,
      totalDownloads
    }
  }, [])

  const filteredProjects = useMemo(() => {
    if (activeTag === 'All') return COMMUNITY_PROJECTS
    const normalized = activeTag.toLowerCase()
    return COMMUNITY_PROJECTS.filter((project) =>
      project.tags.some((tag) => tag.toLowerCase().includes(normalized)) || project.environment.toLowerCase() === normalized
    )
  }, [activeTag])

  return (
    <section className="relative overflow-hidden">
      <div className="absolute inset-0 pointer-events-none" style={{ background: 'radial-gradient(circle at 20% 20%, rgba(76,124,243,0.24), transparent 45%), radial-gradient(circle at 75% 15%, rgba(236,72,153,0.18), transparent 48%)' }} />
      <div className="relative max-w-7xl mx-auto px-4 pt-24 pb-16 space-y-10">
        <header className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl space-y-3">
            <p className="uppercase tracking-[0.35em] text-xs text-white/60">Mission Network</p>
            <h1 className="font-orbitron text-3xl md:text-4xl">Community Habitat Exchange</h1>
            <p className="text-white/70 leading-relaxed">Upload your latest habitat layouts, trade resource blueprints, and sync with mission requests in real time. The hub links designers, mission planners, and AI copilots across the Solar System.</p>
            <div className="flex flex-wrap gap-3">
              <button className="btn-primary" onClick={() => window.open('/create', '_blank')}>Share a Layout</button>
              <button className="btn-outline" onClick={() => window.open('/simulation', '_blank')}>Launch Stress Test</button>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3 text-center text-sm text-white/70">
            <StatBubble label="Collective Modules" value={`${projectStats.totalModules}+`} accent="bg-neonblue/30" />
            <StatBubble label="Avg. Rating" value={`${projectStats.averageRating.toFixed(1)}/5`} accent="bg-emerald-400/30" />
            <StatBubble label="Downloads" value={`${projectStats.totalDownloads.toLocaleString()}`} accent="bg-rose-400/30" />
          </div>
        </header>

        <div className="glass rounded-2xl p-6 space-y-5">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="font-orbitron text-xl">Featured Builds</h2>
              <p className="text-sm text-white/60">Filter by environment or mission tag to crowdsource the perfect habitat stack.</p>
            </div>
            <div className="flex items-center gap-2 text-xs text-white/50 uppercase tracking-[0.32em]">
              <span>View</span>
              <button
                className={`px-3 py-1 rounded border ${viewMode === 'grid' ? 'border-neonblue bg-white/10 text-white' : 'border-white/15 text-white/60'}`}
                onClick={() => setViewMode('grid')}
              >Grid</button>
              <button
                className={`px-3 py-1 rounded border ${viewMode === 'list' ? 'border-neonblue bg-white/10 text-white' : 'border-white/15 text-white/60'}`}
                onClick={() => setViewMode('list')}
              >List</button>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {TAG_OPTIONS.map((tag) => (
              <button
                key={tag}
                className={`px-3 py-1 text-xs rounded-full border transition ${activeTag === tag ? 'border-neonblue bg-neonblue/10 text-white shadow-glow' : 'border-white/15 text-white/60 hover:border-white/30'}`}
                onClick={() => setActiveTag(tag)}
              >
                {tag}
              </button>
            ))}
          </div>

          <div className={`${viewMode === 'grid' ? 'grid gap-5 md:grid-cols-2' : 'space-y-4'}`}>
            {filteredProjects.map((project, index) => (
              <CommunityCard key={project.id} project={project} viewMode={viewMode} index={index} />
            ))}
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.5fr),minmax(0,1fr)]">
          <div className="glass rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-orbitron text-lg">Mission Board</h3>
              <span className="text-xs text-white/45 uppercase tracking-[0.3em]">Live Requests</span>
            </div>
            <p className="text-sm text-white/65">Respond to habitat or systems requests from mission control teams. Attach layouts or simulation presets when you submit.</p>
            <div className="space-y-3">
              {MISSION_REQUESTS.map((request, index) => (
                <motion.div
                  key={request.id}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="rounded-xl border border-white/10 bg-white/5 px-4 py-4 flex flex-col gap-2"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
                    <div className="font-orbitron text-white/85">{request.title}</div>
                    <div className="text-xs uppercase tracking-[0.3em] text-white/45">{request.eta}</div>
                  </div>
                  <div className="text-sm text-white/70">{request.site}</div>
                  <div className="text-sm text-white/80">{request.needs}</div>
                  <div className="flex flex-wrap gap-2 text-[11px] uppercase tracking-[0.3em] text-white/50">
                    {request.tags.map((tag) => (
                      <span key={tag} className="px-2 py-1 rounded border border-white/15">{tag}</span>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <button className="btn-primary text-xs px-3 py-1" onClick={() => window.open('/create', '_blank')}>Submit Layout</button>
                    <button className="btn-outline text-xs px-3 py-1" onClick={() => window.open('/simulation', '_blank')}>Run Scenario</button>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

          <div className="glass rounded-2xl p-6 space-y-5">
            <h3 className="font-orbitron text-lg">Knowledge Exchange</h3>
            <p className="text-sm text-white/65">Grab the latest kits, schemas, and mood presets shared by the community.</p>
            <div className="space-y-3">
              {KNOWLEDGE_ITEMS.map((item, index) => (
                <motion.button
                  key={item.title}
                  initial={{ opacity: 0, x: 16 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.08 * index }}
                  className="w-full rounded-xl border border-white/10 bg-white/5 text-left px-4 py-4 hover:border-neonblue/50 hover:bg-neonblue/10 transition"
                  onClick={() => window.open(item.href, '_blank')}
                >
                  <div className="font-orbitron text-white/85">{item.title}</div>
                  <div className="text-sm text-white/65 mt-1">{item.description}</div>
                  <div className="text-xs uppercase tracking-[0.3em] text-neonblue/80 mt-3">{item.action}</div>
                </motion.button>
              ))}
            </div>

            <div className="rounded-xl border border-white/10 bg-black/30 p-4 space-y-2 text-xs text-white/60">
              <div className="font-rajdhani uppercase tracking-[0.35em] text-white/45">How to contribute</div>
              <ul className="space-y-1 list-disc list-inside">
                <li>Export your layout JSON from the Builder and upload with screenshots and telemetry.</li>
                <li>Attach simulation presets so crews can stress-test quickly.</li>
                <li>Tag modules with resource focus (solar, hydroponics, shielding) for faster discovery.</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="glass rounded-2xl p-6 space-y-4">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div>
              <h3 className="font-orbitron text-lg">Live Habitat Metrics</h3>
              <p className="text-sm text-white/60">Snapshot of the most active community modules across shared builds.</p>
            </div>
            <button className="btn-outline text-xs px-3 py-1" onClick={() => window.open('/geo', '_blank')}>Sync with Geo Explorer</button>
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            <TelemetryRow label="Oxygen Farms" description="Avg O₂ throughput from hydroponic domes" value={82} accent="bg-emerald-400/40" />
            <TelemetryRow label="Solar Capture" description="Panel efficiency vs maintenance cycles" value={91} accent="bg-amber-400/40" />
            <TelemetryRow label="Water Recycling" description="Closed-loop recovery rate" value={76} accent="bg-sky-400/40" />
            <TelemetryRow label="Shield Efficiency" description="Regolith + EM shielding composite" value={69} accent="bg-rose-400/40" />
          </div>
        </div>
      </div>
    </section>
  )
}

function StatBubble({ label, value, accent }) {
  return (
    <div className="relative overflow-hidden rounded-xl border border-white/10 bg-white/5 px-4 py-5">
      <div className={`absolute inset-0 ${accent} opacity-70 blur-xl pointer-events-none`} />
      <div className="relative">
        <div className="text-xs uppercase tracking-[0.35em] text-white/45">{label}</div>
        <div className="text-2xl font-orbitron text-white/85 mt-1">{value}</div>
      </div>
    </div>
  )
}

function CommunityCard({ project, viewMode, index }) {
  const Wrapper = motion.div
  return (
    <Wrapper
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      className={`rounded-2xl border border-white/10 bg-white/5 overflow-hidden hover:border-neonblue/40 hover:bg-white/10 transition ${viewMode === 'list' ? 'flex flex-col md:flex-row' : ''}`}
    >
      <div className={`${viewMode === 'list' ? 'md:w-64 md:min-h-full' : 'h-48'} relative`}>
        <div className={`absolute inset-0 bg-gradient-to-br ${project.previewGradient}`} />
        <div className="absolute inset-0 flex flex-col justify-between p-4">
          <div className="text-xs uppercase tracking-[0.3em] text-white/65">{project.environment}</div>
          <div className="space-y-1">
            <div className="font-orbitron text-white/85 text-lg">{project.title}</div>
            <div className="text-xs text-white/60">{project.modules} modules • {project.lastUpdated}</div>
          </div>
        </div>
      </div>
      <div className="flex-1 p-5 space-y-3">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
          <div className="text-sm text-white/70">By {project.author}</div>
          <div className="flex gap-3 text-xs text-white/60 uppercase tracking-[0.3em]">
            <span>⬆ {project.downloads}</span>
            <span>❤ {project.likes}</span>
            <span>★ {project.rating.toFixed(1)}</span>
          </div>
        </div>
        <p className="text-sm text-white/75 leading-relaxed">{project.description}</p>
        <div className="grid grid-cols-3 gap-3 text-xs text-white/70">
          <MetricBadge label="Energy" value={project.energyScore} />
          <MetricBadge label="Oxygen" value={project.oxygenScore} />
          <MetricBadge label="Water" value={project.waterScore} />
        </div>
        <div className="flex flex-wrap gap-2 text-[11px] uppercase tracking-[0.3em] text-white/50">
          {project.tags.map((tag) => (
            <span key={tag} className="px-2 py-1 rounded border border-white/15">{tag}</span>
          ))}
        </div>
        <div className="flex flex-wrap gap-2 pt-1">
          <button className="btn-primary text-xs px-3 py-1" onClick={() => window.open('/create', '_blank')}>Open in Builder</button>
          <button className="btn-outline text-xs px-3 py-1" onClick={() => window.open('/simulation', '_blank')}>Run Simulation</button>
        </div>
      </div>
    </Wrapper>
  )
}

function MetricBadge({ label, value }) {
  return (
    <div className="rounded-lg border border-white/10 bg-white/5 p-2 text-center">
      <div className="text-[10px] uppercase tracking-[0.35em] text-white/45">{label}</div>
      <div className="text-sm font-orbitron text-white/85">{Math.round(value * 100)}%</div>
    </div>
  )
}

function TelemetryRow({ label, description, value, accent }) {
  return (
    <div className="rounded-xl border border-white/10 bg-white/5 p-4">
      <div className="flex items-center justify-between">
        <div>
          <div className="font-orbitron text-white/85 text-sm">{label}</div>
          <div className="text-xs text-white/55">{description}</div>
        </div>
        <div className="text-xl font-orbitron text-white/80">{value}%</div>
      </div>
      <div className="mt-3 h-2.5 rounded-full bg-white/10 overflow-hidden">
        <div className={`h-full ${accent}`} style={{ width: `${value}%` }} />
      </div>
    </div>
  )
}

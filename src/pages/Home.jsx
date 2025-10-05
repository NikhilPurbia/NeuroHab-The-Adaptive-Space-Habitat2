import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import HeroScene from '../components/HeroScene'

const dashboardOrbitPositions = [
  'top-2 left-1/2 -translate-x-1/2',
  'bottom-10 left-3',
  'bottom-10 right-3',
]

function DashboardVisual({ component }) {
  const metrics = component.highlights
  return (
    <div className="relative mx-auto flex max-w-md flex-col items-center">
      <div className="relative h-72 w-72">
        <motion.div
          className="absolute inset-0 rounded-full border border-cyan-400/30"
          animate={{ rotate: 360 }}
          transition={{ duration: 28, repeat: Infinity, ease: 'linear' }}
        />
        <motion.div
          className="absolute inset-10 rounded-full border border-cyan-300/40"
          animate={{ rotate: -360 }}
          transition={{ duration: 22, repeat: Infinity, ease: 'linear' }}
        />
        <motion.div
          className="absolute inset-12 rounded-full bg-gradient-to-br from-cyan-500/40 via-transparent to-amber-400/20 blur-[1px]"
          animate={{ opacity: [0.6, 0.9, 0.6], scale: [0.95, 1.05, 0.95] }}
          transition={{ duration: 6, repeat: Infinity, repeatType: 'mirror', ease: 'easeInOut' }}
        />
        <motion.div
          className="absolute inset-[88px] rounded-full border border-white/15"
          animate={{ opacity: [0.4, 0.9, 0.4] }}
          transition={{ duration: 4, repeat: Infinity, repeatType: 'mirror', ease: 'easeInOut' }}
        />
        <div className="absolute inset-[112px] flex items-center justify-center rounded-full border border-white/10 bg-black/60 backdrop-blur-sm">
          <span className="font-orbitron text-sm uppercase tracking-[0.4em] text-cyan-100/80">HabNet</span>
        </div>
        {metrics.slice(0, 3).map((metric, index) => (
          <motion.div
            key={metric.label}
            className={`absolute flex items-center gap-2 rounded-full border border-cyan-500/30 bg-black/70 px-3 py-2 text-xs text-cyan-100/90 ${dashboardOrbitPositions[index]}`}
            animate={{ y: [-2, 2, -2] }}
            transition={{ duration: 3 + index, repeat: Infinity, repeatType: 'mirror', ease: 'easeInOut' }}
          >
            <span className="font-orbitron text-[11px] uppercase tracking-[0.35em] text-cyan-200/60">{metric.label}</span>
            <span className="text-sm font-orbitron text-cyan-100">{metric.value}</span>
          </motion.div>
        ))}
      </div>
      <motion.div
        className="mt-6 flex h-20 w-full items-center justify-around rounded-full border border-cyan-500/30 bg-gradient-to-r from-cyan-500/20 via-transparent to-amber-400/20 px-6"
        animate={{ opacity: [0.6, 0.95, 0.6] }}
        transition={{ duration: 5, repeat: Infinity, repeatType: 'mirror', ease: 'easeInOut' }}
      >
        <div className="text-center">
          <div className="text-[10px] uppercase tracking-[0.4em] text-white/50">Airflow</div>
          <div className="font-orbitron text-white/80">17.3 m/s</div>
        </div>
        <div className="text-center">
          <div className="text-[10px] uppercase tracking-[0.4em] text-white/50">Thermals</div>
          <div className="font-orbitron text-white/80">Balanced</div>
        </div>
        <div className="text-center">
          <div className="text-[10px] uppercase tracking-[0.4em] text-white/50">Shield Flux</div>
          <div className="font-orbitron text-white/80">98%</div>
        </div>
      </motion.div>
    </div>
  )
}

function ClimateVisual() {
  const dials = [
    { label: 'Temperature', value: '22°C', percent: 0.62, accent: 'rgba(56,189,248,0.85)' },
    { label: 'Humidity', value: '43%', percent: 0.43, accent: 'rgba(245,158,11,0.85)' },
    { label: 'O₂ Mix', value: '21%', percent: 0.21, accent: 'rgba(14,165,233,0.85)' },
  ]

  return (
    <div className="grid w-full grid-cols-3 gap-4">
      {dials.map((dial, index) => (
        <motion.div
          key={dial.label}
          className="relative flex flex-col items-center"
          animate={{ rotate: [-4, 4, -4] }}
          transition={{ duration: 6 + index, repeat: Infinity, repeatType: 'mirror', ease: 'easeInOut' }}
        >
          <div className="relative flex h-28 w-28 items-center justify-center rounded-full border border-white/15 bg-black/40">
            <div
              className="absolute inset-2 rounded-full"
              style={{ background: `conic-gradient(${dial.accent} ${dial.percent * 360}deg, rgba(255,255,255,0.08) 0deg)` }}
            />
            <div className="relative flex h-20 w-20 items-center justify-center rounded-full border border-white/15 bg-black/80">
              <span className="font-orbitron text-lg text-white/85">{dial.value}</span>
            </div>
          </div>
          <div className="mt-3 text-xs uppercase tracking-[0.35em] text-white/55">{dial.label}</div>
        </motion.div>
      ))}
    </div>
  )
}

function PlantVisual() {
  const towers = [0.92, 0.84, 0.78, 0.66]

  return (
    <div className="flex w-full items-end justify-center gap-6">
      {towers.map((height, index) => (
        <div key={index} className="flex flex-col items-center gap-2">
          <motion.div
            className="relative w-16 rounded-3xl border border-emerald-300/40 bg-black/40"
            style={{ height: `${height * 180}px` }}
            animate={{ scaleY: [0.92, 1.02, 0.92] }}
            transition={{ duration: 4.5 + index, repeat: Infinity, repeatType: 'mirror', ease: 'easeInOut' }}
          >
            <div className="absolute inset-2 rounded-3xl bg-gradient-to-b from-emerald-300/60 via-cyan-400/40 to-transparent" />
            <motion.div
              className="absolute inset-x-0 bottom-4 mx-auto h-[10px] w-10 rounded-full bg-emerald-200/70 blur-[2px]"
              animate={{ opacity: [0.5, 0.9, 0.5] }}
              transition={{ duration: 3 + index, repeat: Infinity, repeatType: 'mirror', ease: 'easeInOut' }}
            />
          </motion.div>
          <div className="text-[10px] uppercase tracking-[0.35em] text-emerald-200/70">Tier {index + 1}</div>
        </div>
      ))}
    </div>
  )
}

function PersonalVisual() {
  const layout = [
    { label: 'Sleep Pod', className: 'col-span-2 row-span-2', accent: 'linear-gradient(135deg, rgba(56,189,248,0.55), rgba(12,39,87,0.25))' },
    { label: 'Flex Desk', className: 'col-span-2 row-span-1', accent: 'linear-gradient(135deg, rgba(251,191,36,0.5), rgba(17,24,39,0.2))' },
    { label: 'Storage', className: 'col-span-1 row-span-2', accent: 'linear-gradient(135deg, rgba(168,85,247,0.5), rgba(17,24,39,0.2))' },
    { label: 'Mood Light', className: 'col-span-1 row-span-1', accent: 'linear-gradient(135deg, rgba(244,114,182,0.5), rgba(17,24,39,0.2))' },
    { label: 'Panorama', className: 'col-span-2 row-span-1', accent: 'linear-gradient(135deg, rgba(125,211,252,0.45), rgba(12,39,87,0.2))' },
  ]

  return (
    <div className="grid h-64 w-full max-w-md grid-cols-4 grid-rows-4 gap-2">
      {layout.map((tile, index) => (
        <motion.div
          key={tile.label}
          className={`relative rounded-xl border border-white/12 bg-black/45 p-3 text-xs uppercase tracking-[0.35em] text-white/65 ${tile.className}`}
          animate={{ opacity: [0.7, 1, 0.7] }}
          transition={{ duration: 5 + index, repeat: Infinity, repeatType: 'mirror', ease: 'easeInOut' }}
        >
          <div
            className="pointer-events-none absolute inset-0 rounded-xl blur-xl"
            style={{ background: tile.accent }}
          />
          <div className="relative font-orbitron text-[11px] text-white/75">{tile.label}</div>
        </motion.div>
      ))}
    </div>
  )
}

function NavigationVisual() {
  const nodes = [
    { label: 'Zero-G Workshop', top: '14%', left: '18%' },
    { label: 'Green Park', top: '42%', left: '70%' },
    { label: 'Mess Hall', top: '62%', left: '36%' },
    { label: 'Docking Spine', top: '28%', left: '48%' },
  ]

  return (
    <div
      className="relative h-64 w-full max-w-md overflow-hidden rounded-2xl border border-white/12 bg-black/40"
      style={{
        backgroundImage: `linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)`,
        backgroundSize: '40px 40px',
      }}
    >
      <motion.div
        className="absolute inset-0"
        animate={{ backgroundPosition: ['0px 0px', '40px 40px', '0px 0px'] }}
        transition={{ duration: 18, repeat: Infinity, ease: 'linear' }}
        style={{
          backgroundImage: 'radial-gradient(circle at 20% 80%, rgba(76,124,243,0.12), transparent 55%)',
        }}
      />
      <motion.div
        className="absolute left-1/2 top-1/2 h-32 w-32 -translate-x-1/2 -translate-y-1/2 rounded-full border border-cyan-400/30"
        animate={{ rotate: 360 }}
        transition={{ duration: 24, repeat: Infinity, ease: 'linear' }}
      />
      <div className="absolute inset-6 rounded-2xl border border-white/10" />
      {nodes.map((node, index) => (
        <motion.div
          key={node.label}
          className="absolute flex flex-col items-center"
          style={{ top: node.top, left: node.left }}
          animate={{ scale: [1, 1.1, 1] }}
          transition={{ duration: 4 + index, repeat: Infinity, repeatType: 'mirror', ease: 'easeInOut' }}
        >
          <span className="text-xs font-orbitron uppercase tracking-[0.3em] text-white/60">{node.label}</span>
          <span className="mt-2 h-3 w-3 rounded-full bg-cyan-300 shadow-glow" />
        </motion.div>
      ))}
      <motion.div
        className="absolute left-[18%] top-[16%] h-[2px] w-[52%] bg-gradient-to-r from-cyan-400/70 via-cyan-200/60 to-transparent"
        animate={{ opacity: [0.4, 1, 0.4] }}
        transition={{ duration: 5, repeat: Infinity, repeatType: 'mirror', ease: 'easeInOut' }}
      />
      <motion.div
        className="absolute left-[36%] top-[60%] h-[2px] w-[28%] rotate-[40deg] bg-gradient-to-r from-amber-400/70 via-amber-200/60 to-transparent"
        animate={{ opacity: [0.4, 0.9, 0.4] }}
        transition={{ duration: 6, repeat: Infinity, repeatType: 'mirror', ease: 'easeInOut' }}
      />
    </div>
  )
}

function IconDashboard({ className = 'w-6 h-6' }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" className={className}>
      <path d="M4 7.5L12 12l8-4.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M4 12l8 4.5 8-4.5" strokeLinecap="round" strokeLinejoin="round" opacity="0.6" />
      <path d="M4 7.5v9L12 21l8-4.5v-9L12 3 4 7.5Z" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M12 3v18" strokeLinecap="round" opacity="0.5" />
    </svg>
  )
}

function IconClimate({ className = 'w-6 h-6' }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" className={className}>
      <path d="M12 3v10.2" strokeLinecap="round" />
      <path d="M15.5 15.5a3.5 3.5 0 1 1-7 0c0-1.64 1.03-3.06 2.5-3.54V5.5a1.5 1.5 0 1 1 3 0v6.46c1.47.48 2.5 1.9 2.5 3.54Z" />
      <path d="M17.5 6.5l2 2" strokeLinecap="round" opacity="0.6" />
      <path d="M6.5 4.5l1.2 1.2" strokeLinecap="round" opacity="0.6" />
      <path d="M16.5 3.5l1 1" strokeLinecap="round" opacity="0.6" />
    </svg>
  )
}

function IconPlant({ className = 'w-6 h-6' }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" className={className}>
      <path d="M12 21c0-5.5-1.5-9-5.5-11.5 3.5-.5 5.5.8 5.5 3.2 0-2.4 2-3.7 5.5-3.2C13.5 12 12 15.5 12 21Z" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M12 11.5V3" strokeLinecap="round" opacity="0.6" />
    </svg>
  )
}

function IconQuarters({ className = 'w-6 h-6' }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" className={className}>
      <path d="M4 10h16v9H4z" strokeLinejoin="round" />
      <path d="M4 14h16" strokeLinecap="round" opacity="0.6" />
      <path d="M8 10V7a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v3" strokeLinecap="round" />
      <path d="M6 14v5" strokeLinecap="round" opacity="0.6" />
    </svg>
  )
}

function IconNavigation({ className = 'w-6 h-6' }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" className={className}>
      <path d="m12 3 8 3-3 15-5-3-5 3L4 6l8-3Z" strokeLinejoin="round" />
      <path d="m12 3 3 15" strokeLinecap="round" opacity="0.6" />
      <path d="m4 6 11 12" strokeLinecap="round" opacity="0.4" />
      <path d="m20 6-11 12" strokeLinecap="round" opacity="0.4" />
    </svg>
  )
}

const UI_COMPONENTS = [
  {
    id: 'dashboard',
    name: 'Mission Dashboard',
    tagline: 'Volumetric status mapping with predictive overlays.',
    summary: 'Command the habitat with a holographic projection that reveals energy flows, life-support strength, and shielding integrity through luminous geometric surfaces.',
    chips: ['3D telemetry', 'Predictive anomaly triage', 'Radiation sentry'],
    highlights: [
      { label: 'Air Quality', value: '98%', detail: 'Nano-scrubber index inside optimal band', glow: 'radial-gradient(circle at top, rgba(56,189,248,0.55), transparent 62%)' },
      { label: 'Power Draw', value: '62%', detail: 'Balanced over five reactor arrays with 14% reserve', glow: 'radial-gradient(circle at center, rgba(59,130,246,0.45), transparent 65%)' },
      { label: 'Radiation', value: '0.7 mSv', detail: 'Storm shelters sealed and nominal', glow: 'radial-gradient(circle at bottom, rgba(249,115,22,0.45), transparent 68%)' },
    ],
    microcopy: 'Rotate the halo to inspect deck overlays; pinch to dive into subsystem strata.',
    cta: { label: 'Open Operations Console', href: '/simulation' },
    Visual: DashboardVisual,
    icon: IconDashboard,
  },
  {
    id: 'climate',
    name: 'Climate Control',
    tagline: 'Sensory-calibrated atmosphere tuning.',
    summary: 'Dial in thermal, humidity, and atmospheric composition curves with ultra-smooth circular controls that respond to crew comfort heuristics in real time.',
    chips: ['Tri-axis thermal jets', 'Humidity waveforms', 'CO₂ scrubbers'],
    highlights: [
      { label: 'Temperature', value: '22°C', detail: 'Crew-average comfort band maintained', glow: 'radial-gradient(circle at top, rgba(245,158,11,0.45), transparent 65%)' },
      { label: 'Humidity', value: '43%', detail: 'Adaptive moisture cycling across decks', glow: 'radial-gradient(circle at center, rgba(14,165,233,0.45), transparent 68%)' },
      { label: 'Atmos Mix', value: '21% O₂', detail: 'CO₂ locked at 410 ppm with N₂ buffer', glow: 'radial-gradient(circle at bottom, rgba(56,189,248,0.45), transparent 70%)' },
    ],
    microcopy: 'Sweep the dial arc to set fresh targets; the spectral sheen shows response latency.',
    cta: { label: 'Tune Environmental Systems', href: '/simulation' },
    Visual: ClimateVisual,
    icon: IconClimate,
  },
  {
    id: 'plant',
    name: 'Plant Growth Atrium',
    tagline: 'Vertical hydroponics with responsive spectra.',
    summary: 'Monitor hydroponic towers with real-time vitality loops, nutrient plumes, and stylized growth animations that celebrate every leaf.',
    chips: ['Spectral lighting choreography', 'Nutrient misting', 'Biofeedback loops'],
    highlights: [
      { label: 'Vitality', value: '92%', detail: 'Photosynthetic efficiency across all tiers', glow: 'radial-gradient(circle at top, rgba(16,185,129,0.55), transparent 65%)' },
      { label: 'Irrigation', value: '12 min', detail: 'Next micro-mist deployment window', glow: 'radial-gradient(circle at center, rgba(59,130,246,0.45), transparent 70%)' },
      { label: 'Spectrum', value: '670 nm', detail: 'Current light recipe targeting red-edge bloom', glow: 'radial-gradient(circle at bottom, rgba(249,115,22,0.45), transparent 72%)' },
    ],
    microcopy: 'Watch the growth helix animate as you adjust watering cadence and spectrum playlists.',
    cta: { label: 'View Greenhouse Exchange', href: '/community' },
    Visual: PlantVisual,
    icon: IconPlant,
  },
  {
    id: 'quarters',
    name: 'Personal Quarters Studio',
    tagline: 'Modular habitats tuned to each crew member.',
    summary: 'Arrange magnetic furniture, smart storage, and programmable mood lighting with tactile holographic tiles that snap to ergonomic blueprints.',
    chips: ['Magnetic furniture', 'Adaptive privacy glass', 'Mood lighting presets'],
    highlights: [
      { label: 'Layouts', value: '32', detail: 'Saved configurations ready to deploy', glow: 'radial-gradient(circle at top, rgba(56,189,248,0.45), transparent 65%)' },
      { label: 'Scenes', value: '6', detail: 'Lighting moods calibrated to circadian rhythms', glow: 'radial-gradient(circle at center, rgba(147,51,234,0.45), transparent 68%)' },
      { label: 'Utilization', value: '78%', detail: 'Volume efficiency with comfort threshold', glow: 'radial-gradient(circle at bottom, rgba(249,115,22,0.45), transparent 72%)' },
    ],
    microcopy: 'Drag and drop modules in zero-g or anchor them for thrust phases with one tap.',
    cta: { label: 'Customize Crew Suite', href: '/create' },
    Visual: PersonalVisual,
    icon: IconQuarters,
  },
  {
    id: 'navigation',
    name: 'Habitat Navigation Map',
    tagline: 'Top-down schematic with luminous wayfinding.',
    summary: 'Glide through zero-g workshops, recreation zones, and emergency paths using a crisp map layered with responsive beacons and transit time overlays.',
    chips: ['Deck transitions', 'Wayfinding beacons', 'Maintenance corridors'],
    highlights: [
      { label: 'Zones', value: '14', detail: 'Mapped communal and mission-critical areas', glow: 'radial-gradient(circle at top, rgba(56,189,248,0.45), transparent 65%)' },
      { label: 'Holo Nodes', value: '6', detail: 'Contextual points of interest ready to expand', glow: 'radial-gradient(circle at center, rgba(96,165,250,0.45), transparent 68%)' },
      { label: 'Transit', value: '4.5 min', detail: 'Average cross-habitat traversal time', glow: 'radial-gradient(circle at bottom, rgba(250,204,21,0.45), transparent 72%)' },
    ],
    microcopy: 'Trace a path and the system auto-projects AR arrows within your visor.',
    cta: { label: 'Explore Geo Explorer', href: '/geo' },
    Visual: NavigationVisual,
    icon: IconNavigation,
  },
]

export default function Home() {
  const [activeComponentId, setActiveComponentId] = useState(UI_COMPONENTS[0].id)
  const activeComponent = UI_COMPONENTS.find((component) => component.id === activeComponentId) || UI_COMPONENTS[0]
  const ActiveVisual = activeComponent.Visual

  return (
    <div className="relative space-y-24">
      <section className="relative flex min-h-[80vh] items-center justify-center px-4 text-center">
        <HeroScene />
        <div className="mx-auto mt-24 max-w-3xl">
          <h1 className="text-5xl font-orbitron title-glow md:text-6xl">NeuroHab – The Adaptive Space Habitat</h1>
          <p className="mt-4 text-lg text-white/80 md:text-xl">Design living space beyond Earth with responsive AI, immersive visualization, and community insight.</p>
          <div className="mt-8 flex items-center justify-center gap-4">
            <Link to="/create" className="btn-primary">Start Designing</Link>
            <Link to="/simulation" className="btn-outline">Run Simulation</Link>
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden px-4 pb-24 sm:px-8">
        <div
          className="pointer-events-none absolute inset-0 -z-10 opacity-70"
          style={{
            backgroundImage: 'radial-gradient(circle at 20% 20%, rgba(76,124,243,0.25), transparent 55%), radial-gradient(circle at 80% 30%, rgba(249,115,22,0.18), transparent 60%)',
          }}
        />
        <motion.span
          className="absolute left-[12%] top-24 h-1.5 w-1.5 rounded-full bg-cyan-300 shadow-glow"
          animate={{ opacity: [0.3, 1, 0.3], scale: [1, 1.6, 1] }}
          transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
        />
        <motion.span
          className="absolute right-[18%] top-12 h-2 w-2 rounded-full bg-amber-300 shadow-glow"
          animate={{ opacity: [0.4, 1, 0.4], scale: [1, 1.4, 1] }}
          transition={{ duration: 7.5, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
        />
        <motion.span
          className="absolute bottom-16 left-[28%] h-1 w-1 rounded-full bg-cyan-200 shadow-glow"
          animate={{ opacity: [0.2, 1, 0.2], scale: [0.8, 1.4, 0.8] }}
          transition={{ duration: 5.2, repeat: Infinity, ease: 'easeInOut', delay: 0.6 }}
        />

        <div className="relative mx-auto max-w-6xl space-y-12">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            className="text-center md:text-left"
          >
            <p className="text-xs font-orbitron uppercase tracking-[0.6em] text-white/45">Habitat Control Suite</p>
            <h2 className="mt-3 text-3xl font-orbitron text-white md:text-4xl">Create a modern, futuristic control and habitation interface</h2>
            <p className="mt-4 text-base text-white/65 md:max-w-3xl">The NeuroHab console blends a dark, minimalist palette with cyan and amber highlights, delivering clarity, ergonomics, and a sense of wonder. Explore the core control canvases below and watch the holographic systems respond in real time.</p>
          </motion.div>

          <div className="grid gap-8 lg:grid-cols-[1.45fr_1fr]">
            <motion.div
              key={activeComponent.id}
              className="relative overflow-hidden rounded-3xl border border-white/10 bg-white/5 p-8 shadow-glow"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <div className="pointer-events-none absolute -top-24 left-1/2 h-80 w-80 -translate-x-1/2 rounded-full bg-cyan-500/10 blur-3xl" />
              <div className="pointer-events-none absolute -bottom-16 left-10 h-56 w-56 rounded-full bg-amber-400/10 blur-3xl" />

              <div className="relative flex flex-col gap-10 xl:flex-row">
                <div className="flex-1">
                  <ActiveVisual component={activeComponent} />
                </div>
                <div className="flex-1 space-y-6">
                  <div>
                    <span className="text-xs font-orbitron uppercase tracking-[0.6em] text-white/45">{activeComponent.tagline}</span>
                    <h3 className="mt-2 text-2xl font-orbitron text-white/90">{activeComponent.name}</h3>
                    <p className="mt-3 text-sm text-white/70 leading-relaxed">{activeComponent.summary}</p>
                  </div>

                  <div className="flex flex-wrap gap-2 text-[11px] uppercase tracking-[0.35em] text-white/55">
                    {activeComponent.chips.map((chip) => (
                      <span key={chip} className="rounded-full border border-white/15 px-3 py-1">{chip}</span>
                    ))}
                  </div>

                  <div className="grid gap-4 sm:grid-cols-3">
                    {activeComponent.highlights.map((highlight, index) => (
                      <motion.div
                        key={highlight.label}
                        className="relative overflow-hidden rounded-2xl border border-white/12 bg-black/40 p-4"
                        animate={{ y: [0, -4, 0] }}
                        transition={{ duration: 4 + index, repeat: Infinity, repeatType: 'mirror', ease: 'easeInOut' }}
                      >
                        <div
                          className="pointer-events-none absolute inset-0 opacity-60 blur-2xl"
                          style={{ background: highlight.glow }}
                        />
                        <div className="relative text-[11px] uppercase tracking-[0.35em] text-white/50">{highlight.label}</div>
                        <div className="relative mt-2 text-2xl font-orbitron text-white/85">{highlight.value}</div>
                        <p className="relative mt-2 text-xs text-white/60">{highlight.detail}</p>
                      </motion.div>
                    ))}
                  </div>

                  <p className="text-xs italic text-white/55">{activeComponent.microcopy}</p>

                  <div className="flex flex-wrap gap-3">
                    <Link to={activeComponent.cta.href} className="btn-primary text-xs uppercase tracking-[0.35em]">
                      {activeComponent.cta.label}
                    </Link>
                    <Link to="/community" className="btn-outline text-xs uppercase tracking-[0.35em]">Share concept</Link>
                  </div>
                </div>
              </div>
            </motion.div>

            <div className="space-y-4">
              {UI_COMPONENTS.map((component) => {
                const Icon = component.icon
                const isActive = component.id === activeComponent.id
                return (
                  <motion.button
                    key={component.id}
                    type="button"
                    onClick={() => setActiveComponentId(component.id)}
                    className={`relative w-full overflow-hidden rounded-2xl border px-5 py-4 text-left transition ${isActive ? 'border-neonblue/70 bg-white/10 shadow-glow' : 'border-white/10 bg-white/5 hover:border-neonblue/40 hover:bg-white/10'}`}
                    whileHover={{ y: -2 }}
                    transition={{ type: 'spring', stiffness: 280, damping: 18 }}
                    aria-pressed={isActive}
                  >
                    <div className="pointer-events-none absolute inset-0 opacity-40" style={{ background: isActive ? 'radial-gradient(circle at right, rgba(76,124,243,0.28), transparent 65%)' : 'none' }} />
                    <div className="relative flex items-center gap-4">
                      <span className={`flex h-10 w-10 items-center justify-center rounded-full border ${isActive ? 'border-neonblue/80 bg-neonblue/20 text-neonblue' : 'border-white/10 bg-black/30 text-white/60'}`}>
                        <Icon className="h-5 w-5" />
                      </span>
                      <div className="flex-1">
                        <div className="font-orbitron text-sm text-white/85">{component.name}</div>
                        <div className="mt-1 text-xs text-white/55">{component.tagline}</div>
                      </div>
                      <motion.span
                        className={`font-orbitron text-xs uppercase tracking-[0.35em] ${isActive ? 'text-neonblue' : 'text-white/40'}`}
                        animate={isActive ? { opacity: [0.6, 1, 0.6] } : { opacity: 0.6 }}
                        transition={{ duration: isActive ? 2.8 : 0.3, repeat: isActive ? Infinity : 0, repeatType: 'mirror' }}
                      >
                        {isActive ? 'Selected' : 'Preview'}
                      </motion.span>
                    </div>
                  </motion.button>
                )
              })}
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

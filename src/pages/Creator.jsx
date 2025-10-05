import React, { useCallback, useMemo, useState, useEffect } from 'react'
import ModuleScene from '../components/ModuleScene'
import ModulePalette from '../components/ModulePalette'
import StatsPanel from '../components/StatsPanel'
import MissionAdviser from '../components/MissionAdviser'
import { MODULE_TYPES, ENVIRONMENTS, makeModuleInstance } from '../data/dummyData'
import { generateLayoutAPI } from '../api/ai'
import generateAILayout from '../utils/generateAILayout'

export default function Creator() {
  const [modules, setModules] = useState([
    makeModuleInstance(MODULE_TYPES[0], [-2, 0.5, 0]),
    makeModuleInstance(MODULE_TYPES[2], [0, 0.5, 0]),
    makeModuleInstance(MODULE_TYPES[4], [2, 0.5, 0]),
  ])
  const [environment, setEnvironment] = useState(ENVIRONMENTS[0])
  const [selectedIndex, setSelectedIndex] = useState(null)
  const [mood, setMood] = useState('calm')
  const [aiPrompt, setAiPrompt] = useState('Crew of 4 on Mars for 1 year')
  const [layoutMeta, setLayoutMeta] = useState({
    metrics: { sustainability: 0, habitability: 0, resilience: 0 },
    connections: [],
    insights: [],
    recommendations: [],
  })

  const moduleCatalog = useMemo(() => (
    MODULE_TYPES.reduce((acc, module) => {
      acc[module.type] = module
      return acc
    }, {})
  ), [])

  const handleAdd = useCallback((base) => {
    const offset = modules.length
    const pos = [(-4 + (offset % 6)), 0.5, Math.floor(offset / 6)]
    setModules((prev) => [...prev, makeModuleInstance(base, pos)])
  }, [modules])

  const handleSelect = useCallback((index) => {
    setSelectedIndex(index)
  }, [])

  const handleDragEnd = useCallback((index, newPos) => {
    setModules((prev) => prev.map((m, i) => i === index ? { ...m, position: newPos } : m))
  }, [])

  const handleGenerate = useCallback(async () => {
    // Parse AI prompt (mock): extract crew size and environment words
    const text = aiPrompt.toLowerCase()
    const crewMatch = text.match(/crew\s+of\s+(\d+)/)
    const crew = crewMatch ? parseInt(crewMatch[1], 10) : 4
    const env = text.includes('mars') ? 'Mars' : text.includes('moon') ? 'Moon' : text.includes('station') ? 'Space Station' : environment
    if (env !== environment) setEnvironment(env)

    // Add extra Living Pods based on crew size (rough heuristic: 1 pod per 2 crew)
    const baseModules = [...modules]
    const needPods = Math.max(0, Math.ceil(crew / 2) - baseModules.filter(m => m.type === 'Living Pod').length)
    for (let i = 0; i < needPods; i++) {
      baseModules.push(makeModuleInstance(MODULE_TYPES[0], [i - needPods / 2, 0.5, 0]))
    }

    // Ensure energy balance by adding a Solar Array if negative
    const totals = baseModules.reduce((acc, m) => {
      acc.energy += m.energy; acc.oxygen += m.oxygen; acc.water += m.water; return acc
    }, { energy: 0, oxygen: 0, water: 0 })
    if (totals.energy < 0) baseModules.push(makeModuleInstance(MODULE_TYPES[4], [6, 0.5, 0]))
    if (totals.oxygen < 0) baseModules.push(makeModuleInstance(MODULE_TYPES[2], [6, 0.5, 2]))
    if (totals.water < 0) baseModules.push(makeModuleInstance(MODULE_TYPES[5], [6, 0.5, -2]))

    let onboardLayout = generateAILayout(baseModules, env)

    try {
      const apiLayout = await generateLayoutAPI(env, baseModules)
      if (apiLayout?.modules && Array.isArray(apiLayout.modules)) {
        const mergedModules = apiLayout.modules.map((module, index) => {
          const fallbackModule = onboardLayout.modules[index]
          const fallbackPosition = fallbackModule?.position ?? [0, 0.5, 0]
          return {
            ...fallbackModule,
            ...module,
            id: module.id ?? fallbackModule?.id ?? `${(module.type || 'module').replace(/\s+/g, '-').toLowerCase()}-${index}`,
            position: module.position ?? fallbackPosition,
          }
        })

        onboardLayout = {
          ...onboardLayout,
          ...apiLayout,
          modules: mergedModules,
          connections: apiLayout.connections ?? onboardLayout.connections,
          metrics: apiLayout.metrics ?? onboardLayout.metrics,
          insights: apiLayout.insights ?? onboardLayout.insights,
          recommendations: apiLayout.recommendations ?? onboardLayout.recommendations,
        }
      } else if (Array.isArray(apiLayout)) {
        onboardLayout = generateAILayout(apiLayout, env)
      }
    } catch (error) {
      console.warn('Falling back to onboard layout generator', error)
    }

    setModules(onboardLayout.modules)
    setLayoutMeta({
      metrics: onboardLayout.metrics ?? { sustainability: 0, habitability: 0, resilience: 0 },
      connections: onboardLayout.connections ?? [],
      insights: onboardLayout.insights ?? [],
      recommendations: onboardLayout.recommendations ?? [],
    })
  }, [modules, environment, aiPrompt])

  const handleApplyFix = useCallback((kit) => {
    if (!kit?.modules || kit.modules.length === 0) return

    setModules((prev) => {
      const additions = kit.modules.map((type) => {
        const base = moduleCatalog[type] ?? {
          type,
          size: 16,
          oxygen: 0,
          energy: 2,
          water: 0,
          color: '#64748B',
        }
        return makeModuleInstance(base)
      })

      const updated = [...prev, ...additions]
      const layout = generateAILayout(updated, environment)

      setLayoutMeta({
        metrics: layout.metrics ?? { sustainability: 0, habitability: 0, resilience: 0 },
        connections: layout.connections ?? [],
        insights: layout.insights ?? [],
        recommendations: layout.recommendations ?? [],
      })

      return layout.modules ?? updated
    })
  }, [moduleCatalog, environment])

  const handleSave = useCallback(() => {
    const data = {
      environment,
      modules,
      connections: layoutMeta.connections,
      metrics: layoutMeta.metrics,
      insights: layoutMeta.insights,
      recommendations: layoutMeta.recommendations,
    }
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'habitat-layout.json'
    a.click()
    URL.revokeObjectURL(url)
  }, [environment, modules, layoutMeta.connections])

  const handleLoad = useCallback((file) => {
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      try {
        const data = JSON.parse(reader.result)
        if (data?.modules && Array.isArray(data.modules)) setModules(data.modules)
        setLayoutMeta((prev) => ({
          metrics: data?.metrics ?? prev.metrics,
          connections: Array.isArray(data?.connections) ? data.connections : prev.connections,
          insights: Array.isArray(data?.insights) ? data.insights : prev.insights,
          recommendations: Array.isArray(data?.recommendations) ? data.recommendations : prev.recommendations,
        }))
        if (data?.environment) setEnvironment(data.environment)
      } catch (e) {
        alert('Invalid JSON file')
      }
    }
    reader.readAsText(file)
  }, [])

  const simulateEmotions = useCallback(() => {
    // Use TensorFlow.js to mock emotion inference
    import('@tensorflow/tfjs').then(async (tf) => {
      const logits = tf.randomUniform([3]) // calm, productive, stress
      const values = await logits.array()
      const idx = values.indexOf(Math.max(...values))
      const states = ['calm', 'productive', 'stress']
      setMood(states[idx])
    }).catch(() => {
      const states = ['calm', 'productive', 'stress']
      setMood(states[Math.floor(Math.random() * states.length)])
    })
    // Nudge positions slightly to simulate habitat adapting
    setModules((prev) => prev.map((m) => ({
      ...m,
      position: [m.position[0] + (Math.random() - 0.5) * 0.5, 0.5, m.position[2] + (Math.random() - 0.5) * 0.5],
    })))
  }, [])

  const moodColor = useMemo(() => ({ calm: '#4C7CF3', productive: '#34d399', stress: '#f87171' }[mood]), [mood])

  useEffect(() => {
    // Update background hue subtly according to mood
    const root = document.documentElement
    root.style.setProperty('--space-bg', `radial-gradient(circle at 20% 10%, ${moodColor}40, transparent 40%), radial-gradient(circle at 80% 30%, ${moodColor}30, transparent 40%), linear-gradient(180deg, #0A0F1E 0%, #0A0F1E 100%)`)
    return () => {
      root.style.removeProperty('--space-bg')
    }
  }, [moodColor])

  return (
    <section className="px-4 max-w-6xl mx-auto pt-20">
      <div className="grid md:grid-cols-3 gap-4">
        <div className="md:col-span-2 flex flex-col gap-4">
          <ModuleScene modules={modules} selectedIndex={selectedIndex} onSelect={handleSelect} onDragEnd={handleDragEnd} moodColor={moodColor} />
          <ModulePalette onAdd={handleAdd} />
          <div className="card flex items-center gap-2">
            <button className="btn-primary" onClick={simulateEmotions}>Simulate Emotions</button>
            <input className="flex-1 bg-transparent border border-white/20 rounded px-2 py-1" value={aiPrompt} onChange={(e) => setAiPrompt(e.target.value)} placeholder="Crew of 4 on Mars for 1 year" />
            <button className="btn-outline" onClick={handleGenerate}>AI Generate Layout</button>
          </div>
        </div>
        <div className="md:col-span-1 space-y-4">
          <StatsPanel
            modules={modules}
            environment={environment}
            setEnvironment={setEnvironment}
            onGenerate={handleGenerate}
            onSave={handleSave}
            onLoad={handleLoad}
            layoutMetrics={layoutMeta.metrics}
            layoutInsights={layoutMeta.insights}
            layoutRecommendations={layoutMeta.recommendations}
          />
          <MissionAdviser
            environment={environment}
            modules={modules}
            metrics={layoutMeta.metrics}
            onApplyFix={handleApplyFix}
          />
        </div>
      </div>
    </section>
  )
}

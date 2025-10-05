import React, { useMemo, useState } from 'react'
import { motion } from 'framer-motion'

const meterVariants = {
  initial: { width: '0%' },
  animate: (v) => ({ width: `${Math.min(100, Math.max(0, v))}%` }),
}

const moodColors = {
  calm: '#4C7CF3',
  stress: '#f87171',
  productive: '#34d399',
}

export default function Dashboard() {
  const [metrics, setMetrics] = useState({ energy: 68, oxygen: 82, comfort: 74 })
  const [mood, setMood] = useState('calm')

  const moodLabel = useMemo(() => ({ calm: 'Calm', stress: 'Stress', productive: 'Productive' }[mood]), [mood])

  return (
    <section className="px-4 max-w-6xl mx-auto pt-20">
      <div className="grid md:grid-cols-2 gap-6">
        <div className="card">
          <h3 className="font-orbitron mb-3">Simulation Dashboard</h3>

          <div className="space-y-4">
            {['energy', 'oxygen', 'comfort'].map((k) => (
              <div key={k}>
                <div className="text-white/70 capitalize mb-1">{k}</div>
                <div className="w-full h-3 bg-white/10 rounded">
                  <motion.div
                    className="h-3 rounded bg-neonblue"
                    variants={meterVariants}
                    custom={metrics[k]}
                    initial="initial"
                    animate="animate"
                    transition={{ duration: 0.8 }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="card flex flex-col items-center justify-center">
          <h3 className="font-orbitron mb-3">Mood Indicator</h3>
          <motion.div
            className="w-40 h-40 rounded-full border-2 border-white/30"
            animate={{ backgroundColor: moodColors[mood], boxShadow: `0 0 30px ${moodColors[mood]}80` }}
            transition={{ duration: 0.6 }}
          />
          <div className="mt-3 text-white/80">{moodLabel}</div>
          <div className="mt-4 flex gap-2">
            <button className="btn-outline" onClick={() => setMood('calm')}>Calm</button>
            <button className="btn-outline" onClick={() => setMood('productive')}>Productive</button>
            <button className="btn-outline" onClick={() => setMood('stress')}>Stress</button>
          </div>
        </div>
      </div>

      <div className="mt-6 card">
        <h3 className="font-orbitron mb-2">Optimization Summary (Mock)</h3>
        <ul className="list-disc pl-6 text-white/80 text-sm">
          <li>Balanced energy budget with Solar Arrays and efficient routing</li>
          <li>Greenhouse yield stabilizes oxygen under stress scenarios</li>
          <li>Crew comfort improved by separating lab noise from living pods</li>
        </ul>
      </div>
    </section>
  )
}

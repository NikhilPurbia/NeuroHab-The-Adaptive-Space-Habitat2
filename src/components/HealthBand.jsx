import React from 'react'
import { motion } from 'framer-motion'

export default function HealthBand({ astronaut }) {
  const vitals = astronaut?.vitals ?? { hr: 72, oxy: 98, temp: 36.7, stress: 0.2, sleep: 0.8 }
  return (
    <div className="card min-w-[220px]">
      <div className="font-orbitron mb-2">Health Band – {astronaut?.name ?? 'Astronaut'}</div>
      <div className="grid grid-cols-2 gap-2 text-sm">
        <div>💓 HR: {vitals.hr} bpm</div>
        <div>🌿 O₂: {vitals.oxy}%</div>
        <div>🌡 Temp: {vitals.temp}°C</div>
        <div>🧠 Stress: {(vitals.stress * 100).toFixed(0)}%</div>
        <div>💤 Sleep: {(vitals.sleep * 100).toFixed(0)}%</div>
      </div>
      <motion.div initial={{ opacity: 0.6 }} animate={{ opacity: vitals.stress > 0.6 ? 1 : 0.8 }} transition={{ repeat: Infinity, repeatType: 'mirror', duration: 1.2 }} className={`mt-3 h-2 rounded ${vitals.stress > 0.6 ? 'bg-red-500' : 'bg-green-500'}`}></motion.div>
    </div>
  )
}

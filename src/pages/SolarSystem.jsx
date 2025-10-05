import React, { Suspense } from 'react'
import { Canvas } from '@react-three/fiber'
import { Stars, OrbitControls, Html } from '@react-three/drei'
import SolarSystemScene from '../components/SolarSystemScene'

function HtmlFullscreenSpinner() {
  return (
    <Html fullscreen>
      <div className="w-full h-full flex items-center justify-center bg-black/60">
        <div className="glass px-6 py-4 rounded-lg text-center">
          <div className="font-orbitron text-sm">Initializing Solar System</div>
          <div className="text-white/60 text-xs mt-1">Loading planetary textures and orbital data…</div>
        </div>
      </div>
    </Html>
  )
}

export default function SolarSystem() {
  return (
    <section className="px-4 max-w-6xl mx-auto pt-20">
      <h2 className="font-orbitron text-3xl mb-4">Habitect 360 — Build Your Home in the Universe</h2>
      <p className="text-white/70 mb-6">Click a planet to zoom and view real data. Choose a world to build your habitat.</p>
      <div className="glass rounded-lg overflow-hidden">
        <div className="relative h-[560px]">
          <Canvas camera={{ position: [0, 10, 22], fov: 50 }}>
            <ambientLight intensity={0.7} />
            <pointLight position={[10, 10, 10]} intensity={1.2} />
            <Stars radius={120} depth={40} count={8000} factor={4} saturation={0} fade speed={1} />
            <Suspense
              fallback={(
                <HtmlFullscreenSpinner />
              )}
            >
              <SolarSystemScene />
            </Suspense>
            <OrbitControls makeDefault />
          </Canvas>
        </div>
      </div>
    </section>
  )
}

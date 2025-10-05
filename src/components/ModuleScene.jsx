import React, { useMemo } from 'react'
import { Canvas } from '@react-three/fiber'
import { OrbitControls, Stars, Grid, TransformControls } from '@react-three/drei'
import Module3D from './Module3D'

export default function ModuleScene({ modules, selectedIndex, onSelect, onDragEnd, moodColor }) {
  const items = useMemo(() => modules.map((m, i) => ({ ...m, key: `${m.type}-${i}` })), [modules])

  return (
    <div className="relative w-full h-[540px] rounded-lg overflow-hidden glass">
      <Canvas camera={{ position: [0, 6, 10], fov: 50 }}>
  <ambientLight intensity={0.7} color={moodColor} />
        <pointLight position={[10, 10, 10]} intensity={1.2} />
        <Stars radius={80} depth={30} count={6000} factor={4} saturation={0} fade speed={1} />
        <Grid args={[20, 20]} cellSize={1} cellThickness={1} sectionSize={5} sectionThickness={2} fadeDistance={20} fadeStrength={1} infiniteGrid />
        {items.map((m, i) => (
          i === selectedIndex ? (
            <TransformControls
              key={m.key}
              mode="translate"
              showX
              showY
              showZ
              onObjectChange={(e) => {
                const obj = e.target.object
                const p = obj.position
                onDragEnd(i, [p.x, p.y, p.z])
              }}
            >
              <group position={m.position}>
                <Module3D module={m} onSelect={() => onSelect(i)} moodColor={moodColor} />
              </group>
            </TransformControls>
          ) : (
            <group key={m.key} position={m.position} onPointerDown={() => onSelect(i)}>
              <Module3D module={m} onSelect={() => onSelect(i)} moodColor={moodColor} />
            </group>
          )
        ))}
        <OrbitControls makeDefault />
      </Canvas>
    </div>
  )
}

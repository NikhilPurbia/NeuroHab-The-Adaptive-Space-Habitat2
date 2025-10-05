import React, { useRef } from 'react'
import { Html } from '@react-three/drei'

export default function Module3D({ module, onSelect, moodColor }) {
  const ref = useRef()
  const { position, color, type } = module
  return (
    <group ref={ref} position={position}>
      <mesh onClick={() => onSelect(module)}>
        <boxGeometry args={[module.size / 10, module.size / 10, module.size / 10]} />
        <meshStandardMaterial color={color} emissive={moodColor} emissiveIntensity={0.2} />
      </mesh>
      <Html center distanceFactor={10}>
        <div className="text-xs bg-black/60 px-2 py-1 rounded-md border border-white/20">{type}</div>
      </Html>
    </group>
  )
}

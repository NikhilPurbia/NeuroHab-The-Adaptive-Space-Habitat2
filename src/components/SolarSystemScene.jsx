import React, { useMemo, useRef, useState } from 'react'
import { useFrame, useLoader, useThree } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import { TextureLoader, SRGBColorSpace } from 'three'

const PLANETS = [
  {
    name: 'Mercury',
    orbitRadius: 5,
    size: 0.38,
    rotationSpeed: 0.001,
    orbitSpeed: 0.6,
    gravity: 3.7,
    atmosphere: 'None',
    temp: '−173 to 427°C',
    texture: 'https://threejsfundamentals.org/threejs/resources/images/solar-system/mercury.jpg',
  },
  {
    name: 'Venus',
    orbitRadius: 7,
    size: 0.95,
    rotationSpeed: 0.0007,
    orbitSpeed: 0.45,
    gravity: 8.87,
    atmosphere: 'CO₂, N₂',
    temp: '462°C avg',
    texture: 'https://threejsfundamentals.org/threejs/resources/images/solar-system/venus.jpg',
  },
  {
    name: 'Earth',
    orbitRadius: 9.5,
    size: 1,
    rotationSpeed: 0.002,
    orbitSpeed: 0.36,
    gravity: 9.81,
    atmosphere: 'N₂, O₂',
    temp: '−89 to 58°C',
    texture: 'https://threejsfundamentals.org/threejs/resources/images/solar-system/earth.jpg',
  },
  {
    name: 'Mars',
    orbitRadius: 12,
    size: 0.53,
    rotationSpeed: 0.0015,
    orbitSpeed: 0.3,
    gravity: 3.71,
    atmosphere: 'CO₂',
    temp: '−125 to 20°C',
    texture: 'https://threejsfundamentals.org/threejs/resources/images/solar-system/mars.jpg',
  },
  {
    name: 'Jupiter',
    orbitRadius: 16,
    size: 11,
    rotationSpeed: 0.004,
    orbitSpeed: 0.24,
    gravity: 24.79,
    atmosphere: 'H₂, He',
    temp: '−108°C avg',
    texture: 'https://threejsfundamentals.org/threejs/resources/images/solar-system/jupiter.jpg',
  },
  {
    name: 'Saturn',
    orbitRadius: 21,
    size: 9,
    rotationSpeed: 0.003,
    orbitSpeed: 0.2,
    gravity: 10.44,
    atmosphere: 'H₂, He',
    temp: '−139°C avg',
    texture: 'https://threejsfundamentals.org/threejs/resources/images/solar-system/saturn.jpg',
    ring: {
      inner: 10,
      outer: 16,
      texture: 'https://threejsfundamentals.org/threejs/resources/images/solar-system/saturnringcolor.jpg',
      alpha: 'https://threejsfundamentals.org/threejs/resources/images/solar-system/saturnringpattern.gif',
    },
  },
  {
    name: 'Uranus',
    orbitRadius: 26,
    size: 4,
    rotationSpeed: 0.002,
    orbitSpeed: 0.18,
    gravity: 8.69,
    atmosphere: 'H₂, He, CH₄',
    temp: '−224°C avg',
    texture: 'https://threejsfundamentals.org/threejs/resources/images/solar-system/uranus.jpg',
  },
  {
    name: 'Neptune',
    orbitRadius: 30,
    size: 3.9,
    rotationSpeed: 0.002,
    orbitSpeed: 0.16,
    gravity: 11.15,
    atmosphere: 'H₂, He, CH₄',
    temp: '−214°C avg',
    texture: 'https://threejsfundamentals.org/threejs/resources/images/solar-system/neptune.jpg',
  },
]

export default function SolarSystemScene() {
  const { camera } = useThree()
  const [hovered, setHovered] = useState(null)
  const [selected, setSelected] = useState(null)
  const planetGroups = useRef([])

  const textures = useLoader(TextureLoader, PLANETS.map((p) => p.texture), (loader) => loader.setCrossOrigin('anonymous'))
  const ringPlanets = useMemo(() => PLANETS.filter((p) => p.ring), [])
  const ringTextures = useLoader(TextureLoader, ringPlanets.map((p) => p.ring.texture), (loader) => loader.setCrossOrigin('anonymous'))
  const ringAlpha = useLoader(TextureLoader, ringPlanets.map((p) => p.ring.alpha), (loader) => loader.setCrossOrigin('anonymous'))

  const ringTextureMap = useMemo(() => Object.fromEntries(ringPlanets.map((p, idx) => [p.name, ringTextures[idx]])), [ringPlanets, ringTextures])
  const ringAlphaMap = useMemo(() => Object.fromEntries(ringPlanets.map((p, idx) => [p.name, ringAlpha[idx]])), [ringPlanets, ringAlpha])

  const sun = useMemo(() => ({ color: '#ffd27f' }), [])

  textures.forEach((tex) => {
    if (tex && tex.image) tex.colorSpace = SRGBColorSpace
  })
  Object.values(ringTextureMap).forEach((tex) => {
    if (tex && tex.image) tex.colorSpace = SRGBColorSpace
  })

  useFrame(({ clock }) => {
    const elapsed = clock.getElapsedTime()
    planetGroups.current.forEach((group, index) => {
      if (!group) return
      const planet = PLANETS[index]
      const angle = elapsed * planet.orbitSpeed * 0.4 + index
      group.position.x = Math.cos(angle) * planet.orbitRadius
      group.position.z = Math.sin(angle) * planet.orbitRadius
      const mesh = group.getObjectByName(`${planet.name}-mesh`)
      if (mesh) mesh.rotation.y += planet.rotationSpeed
    })
  })

  return (
    <group>
      <mesh position={[0, 0, 0]}>
        <sphereGeometry args={[2.4, 64, 64]} />
        <meshStandardMaterial emissive={sun.color} emissiveIntensity={2} color={sun.color} />
      </mesh>

      <pointLight position={[0, 0, 0]} intensity={2.3} distance={200} color={sun.color} />

      {PLANETS.map((p, i) => (
        <group
          key={p.name}
          ref={(el) => (planetGroups.current[i] = el)}
          onPointerOver={() => setHovered(p.name)}
          onPointerOut={() => setHovered(null)}
          onClick={() => {
            setSelected(p)
            const targetRadius = p.orbitRadius + (p.size > 3 ? p.size : 3)
            camera.position.set(targetRadius * 0.6, p.size * 1.8 + 2, targetRadius * 0.6)
          }}
        >
          <mesh name={`${p.name}-mesh`}>
            <sphereGeometry args={[p.size, 64, 64]} />
            <meshStandardMaterial map={textures[i]} emissive={hovered === p.name ? '#4C7CF3' : '#000000'} emissiveIntensity={hovered === p.name ? 0.15 : 0} />
          </mesh>
          {p.ring && ringTextureMap[p.name] && ringAlphaMap[p.name] && (
            <mesh rotation={[-Math.PI / 2.4, 0, 0]}>
              <ringGeometry args={[p.ring.inner, p.ring.outer, 128]} />
              <meshBasicMaterial map={ringTextureMap[p.name]} alphaMap={ringAlphaMap[p.name]} transparent opacity={0.85} side={2} />
            </mesh>
          )}
          {selected?.name === p.name && (
            <Html distanceFactor={12} position={[0, p.size + 2, 0]}>
              <div className="card text-xs max-w-[220px]">
                <div className="font-orbitron mb-1">{p.name}</div>
                <div>Gravity: {p.gravity} m/s²</div>
                <div>Atmosphere: {p.atmosphere}</div>
                <div>Temperature: {p.temp}</div>
                <a href="/create" className="btn-primary mt-2 inline-block">Build Habitat Here</a>
              </div>
            </Html>
          )}
        </group>
      ))}
    </group>
  )
}

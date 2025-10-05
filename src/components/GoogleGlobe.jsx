import React, { Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Html, OrbitControls, Stars } from '@react-three/drei'
import { Loader } from '@googlemaps/js-api-loader'
import * as THREE from 'three'

const loaderCache = {}

const PLANET_COLORS = {
  earth: {
    surface: '#1d3f72',
    atmosphere: '#4c7cf3'
  },
  mars: {
    surface: '#9c3d2b',
    atmosphere: '#ffb347'
  },
  moon: {
    surface: '#b9bbc1',
    atmosphere: '#e4e4e4'
  }
}

const OVERLAY_COLORS = {
  solar: '#fde047',
  ice: '#38bdf8',
  hazard: '#f97316',
  logistics: '#34d399'
}

const PLANET_TEXTURE_URLS = {
  earth: {
    color: 'https://raw.githubusercontent.com/pmndrs/drei-assets/master/textures/earth_daymap.jpg',
    normal: 'https://raw.githubusercontent.com/pmndrs/drei-assets/master/textures/earth_normal_map.jpg',
    specular: 'https://raw.githubusercontent.com/pmndrs/drei-assets/master/textures/earth_specular_map.jpg',
    clouds: 'https://raw.githubusercontent.com/pmndrs/drei-assets/master/textures/earth_clouds.jpg'
  },
  mars: {
    color: 'https://raw.githubusercontent.com/pmndrs/drei-assets/master/textures/mars_1k_color.jpg',
    normal: 'https://raw.githubusercontent.com/pmndrs/drei-assets/master/textures/mars_1k_normal.jpg'
  },
  moon: {
    color: 'https://raw.githubusercontent.com/pmndrs/drei-assets/master/textures/moon_1k_color.jpg',
    normal: 'https://raw.githubusercontent.com/pmndrs/drei-assets/master/textures/moon_1k_normal.jpg'
  }
}

function getLoader(apiKey) {
  if (!apiKey) return null
  if (!loaderCache[apiKey]) {
    loaderCache[apiKey] = new Loader({
      apiKey,
      version: 'weekly',
      libraries: ['maps', 'marker']
    })
  }
  return loaderCache[apiKey]
}

export default function GoogleGlobe({ mode, markers, onMarkerSelect, overlaySettings = {}, focusMarkerId }) {
  const containerRef = useRef(null)
  const overlayRef = useRef(null)
  const markerInstancesRef = useRef([])
  const mapRef = useRef(null)
  const markerFactoryRef = useRef(null)
  const [fallbackMode, setFallbackMode] = useState(!import.meta.env.VITE_GOOGLE_MAPS_API_KEY)
  const [isLoading, setIsLoading] = useState(false)
  const [loadError, setLoadError] = useState(null)

  const activeMarkers = useMemo(() => markers.filter((m) => m.mode === mode), [markers, mode])

  useEffect(() => {
    const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY
    if (!apiKey) {
      setFallbackMode(true)
      return
    }

    setFallbackMode(false)
    setIsLoading(true)
    setLoadError(null)

    const loader = getLoader(apiKey)
    if (!loader) {
      setFallbackMode(true)
      setIsLoading(false)
      return
    }

    let isMounted = true

    loader
      .load()
      .then(async (google) => {
      if (!isMounted || !containerRef.current) return
        containerRef.current.innerHTML = ''

  const { Map } = await google.maps.importLibrary('maps')
  const { AdvancedMarkerElement } = await google.maps.importLibrary('marker')
  markerFactoryRef.current = { google, AdvancedMarkerElement }

      const defaultCenter = mode === 'earth'
        ? { lat: 0, lng: 0 }
        : mode === 'mars'
          ? { lat: 4.5, lng: 137.4 } // Gale Crater
          : { lat: 0.67408, lng: 23.47297 } // Moon landing site

        const map = new Map(containerRef.current, {
          center: defaultCenter,
          zoom: 3,
          heading: 20,
          tilt: 45,
          mapId: mode === 'earth' ? '4b5efb69f52a2634' : undefined,
          disableDefaultUI: true,
          gestureHandling: 'greedy',
          backgroundColor: '#040711'
        })

        mapRef.current = map

        if (mode !== 'earth') {
          const imageUrl = mode === 'mars'
            ? 'https://planetarymaps.usgs.gov/cgi-bin/mapserv?map=/maps/mars_simp_cyl.map&layer=MDIM21&mode=tile&tilemode=gmap&tile={z}+{x}+{y}'
            : 'https://planetarymaps.usgs.gov/cgi-bin/mapserv?map=/maps/moon_simp_cyl.map&layer=LDAM&mode=tile&tilemode=gmap&tile={z}+{x}+{y}'

          const imageMapType = new google.maps.ImageMapType({
            getTileUrl: (coord, zoom) => imageUrl.replace('{z}', zoom).replace('{x}', coord.x).replace('{y}', coord.y),
            tileSize: new google.maps.Size(256, 256),
            maxZoom: 9,
            minZoom: 0,
            name: mode === 'mars' ? 'Mars' : 'Moon'
          })
          map.overlayMapTypes.clear()
          map.overlayMapTypes.push(imageMapType)
        } else {
          map.setMapTypeId(google.maps.MapTypeId.SATELLITE)
        }

        if (google.maps.WebGLOverlayView) {
          const overlay = new google.maps.WebGLOverlayView()
          overlay.onAdd = () => {
            overlay.scene = new THREE.Scene()
            overlay.camera = new THREE.PerspectiveCamera()

            const starsGeometry = new THREE.BufferGeometry()
            const starCount = 2000
            const positions = new Float32Array(starCount * 3)
            for (let i = 0; i < starCount * 3; i++) {
              positions[i] = (Math.random() - 0.5) * 400
            }
            starsGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
            const starsMaterial = new THREE.PointsMaterial({ color: 0x4c7cf3, size: 0.6 })
            overlay.starfield = new THREE.Points(starsGeometry, starsMaterial)
            overlay.scene.add(overlay.starfield)

            const ambient = new THREE.AmbientLight(0xffffff, 0.6)
            overlay.scene.add(ambient)
          }
          overlay.onContextRestored = ({ gl }) => {
            overlay.renderer = new THREE.WebGLRenderer({ canvas: gl.canvas, context: gl, ...gl.getContextAttributes() })
            overlay.renderer.autoClear = false
          }
          overlay.onDraw = ({ gl, transformer }) => {
            const matrix = transformer.fromLatLngAltitude({ latLng: map.getCenter(), altitude: 12000000 })
            overlay.camera.projectionMatrix = new THREE.Matrix4().fromArray(matrix)
            overlay.starfield.rotation.y += 0.0008

            overlay.renderer.render(overlay.scene, overlay.camera)
            overlay.renderer.resetState()
          }
          overlay.setMap(map)
          overlayRef.current = overlay
        }

        updateGoogleMarkers({
          markers: activeMarkers,
          overlaySettings,
          focusMarkerId,
          onMarkerSelect,
          markerRef: markerInstancesRef,
          AdvancedMarkerElement,
          map
        })
      })
      .catch((err) => {
        console.error('Failed to load Google Maps', err)
        if (isMounted) {
          setLoadError(err)
          setFallbackMode(true)
        }
      })
      .finally(() => {
        if (isMounted) setIsLoading(false)
      })

    return () => {
      isMounted = false
      markerInstancesRef.current.forEach((m) => (m.map = null))
      markerInstancesRef.current = []
      if (overlayRef.current) {
        overlayRef.current.setMap(null)
        overlayRef.current = null
      }
      if (mapRef.current) {
        mapRef.current = null
      }
      markerFactoryRef.current = null
    }
  }, [mode, activeMarkers, onMarkerSelect])

  useEffect(() => {
    if (fallbackMode) return
    if (!mapRef.current || !markerFactoryRef.current) return

    updateGoogleMarkers({
      markers: activeMarkers,
      overlaySettings,
      focusMarkerId,
      onMarkerSelect,
      markerRef: markerInstancesRef,
      AdvancedMarkerElement: markerFactoryRef.current.AdvancedMarkerElement,
      map: mapRef.current
    })
  }, [fallbackMode, activeMarkers, overlaySettings, focusMarkerId, onMarkerSelect])

  if (fallbackMode) {
    return (
      <FallbackGlobe
        mode={mode}
        markers={activeMarkers}
        onMarkerSelect={onMarkerSelect}
        overlaySettings={overlaySettings}
        focusMarkerId={focusMarkerId}
        loadError={loadError}
      />
    )
  }

  return (
    <div ref={containerRef} className="w-full h-full rounded-xl overflow-hidden relative">
      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/40 text-sm font-orbitron tracking-widest">
          Initializing orbital data…
        </div>
      )}
    </div>
  )
}

function latLngToCartesian({ lat, lng }, radius) {
  const phi = (90 - lat) * (Math.PI / 180)
  const theta = (lng + 180) * (Math.PI / 180)
  const x = -radius * Math.sin(phi) * Math.cos(theta)
  const z = radius * Math.sin(phi) * Math.sin(theta)
  const y = radius * Math.cos(phi)
  return [x, y, z]
}

function FallbackGlobe({ mode, markers, onMarkerSelect, overlaySettings, focusMarkerId, loadError }) {
  const [hovered, setHovered] = useState(null)
  const colors = PLANET_COLORS[mode] ?? PLANET_COLORS.earth
  const radius = mode === 'earth' ? 3.2 : 2.6

  const markerPositions = useMemo(() => (
    markers.map((marker) => ({
      ...marker,
      position: latLngToCartesian(marker.coordinates, radius + 0.08),
      color: getMarkerColor(marker, overlaySettings),
      active: marker.id === focusMarkerId
    }))
  ), [markers, overlaySettings, focusMarkerId, radius])

  return (
    <div className="w-full h-full rounded-xl overflow-hidden relative">
      <Canvas camera={{ position: [0, 0, radius * 3.2], fov: 45 }}>
        <Suspense fallback={<Html center className="px-4 py-3 glass rounded-lg text-sm font-orbitron">Rendering high fidelity planet…</Html>}>
          <FallbackScene
            mode={mode}
            colors={colors}
            radius={radius}
            markerPositions={markerPositions}
            hovered={hovered}
            setHovered={setHovered}
            onMarkerSelect={onMarkerSelect}
          />
        </Suspense>
      </Canvas>
      <div className="absolute bottom-3 left-3 right-3 text-xs text-white/60 bg-black/40 border border-white/10 rounded-lg px-3 py-2">
        {loadError
          ? 'Live orbital tiles unavailable. Showing photorealistic offline planet instead.'
          : 'Google API key missing. Using photorealistic offline planet with mission markers.'}
      </div>
    </div>
  )
}

function FallbackScene({ mode, colors, radius, markerPositions, hovered, setHovered, onMarkerSelect }) {
  return (
    <>
      <color attach="background" args={[ '#030712' ]} />
      <ambientLight intensity={0.5} />
      <directionalLight intensity={1.4} position={[9, 6, 4]} color={colors.atmosphere} castShadow />
      <pointLight intensity={0.4} position={[-6, -4, -8]} color={colors.surface} />
      <Stars radius={140} depth={60} count={4000} factor={4.2} saturation={0} fade speed={0.25} />
      <ProceduralPlanet mode={mode} radius={radius} colors={colors} />
      {markerPositions.map((marker) => (
        <group
          key={marker.id}
          position={marker.position}
          onPointerOver={(e) => {
            e.stopPropagation()
            setHovered(marker.id)
          }}
          onPointerOut={(e) => {
            e.stopPropagation()
            setHovered((prev) => (prev === marker.id ? null : prev))
          }}
          onClick={(e) => {
            e.stopPropagation()
            onMarkerSelect?.(marker)
          }}
        >
            <mesh scale={marker.active ? 1.25 : 1}>
              <sphereGeometry args={[0.1, 24, 24]} />
              <meshStandardMaterial color="#ffffff" emissive={marker.color} emissiveIntensity={marker.active ? 1.8 : 1.2} />
          </mesh>
          {hovered === marker.id && (
            <Html distanceFactor={11} position={[0, 0.26, 0]} center>
              <div className="px-3 py-2 rounded-md bg-black/75 text-xs border border-white/10 font-rajdhani whitespace-nowrap">
                {marker.name}
              </div>
            </Html>
          )}
        </group>
      ))}
      <OrbitControls enablePan={false} minDistance={radius * 2.2} maxDistance={radius * 4.2} autoRotate autoRotateSpeed={0.28} />
    </>
  )
}

function ProceduralPlanet({ mode, radius, colors }) {
  return <TexturedPlanet mode={mode} radius={radius} colors={colors} />
}

function TexturedPlanet({ mode, radius, colors }) {
  const planetRef = useRef()
  const cloudsRef = useRef()
  const specularColor = useMemo(() => new THREE.Color('#d8f0ff'), [])
  const { textures, status } = usePlanetTextures(mode)

  useEffect(() => {
    if (!textures) return
    if (textures.color) {
      textures.color.colorSpace = THREE.SRGBColorSpace
      textures.color.anisotropy = 8
      textures.color.needsUpdate = true
    }
    if (textures.clouds) {
      textures.clouds.colorSpace = THREE.SRGBColorSpace
      textures.clouds.anisotropy = 4
      textures.clouds.needsUpdate = true
    }
    if (textures.normal) textures.normal.needsUpdate = true
    if (textures.specular) textures.specular.needsUpdate = true
  }, [textures])

  useFrame((_, delta) => {
    if (planetRef.current) planetRef.current.rotation.y += delta * 0.045
    if (cloudsRef.current) cloudsRef.current.rotation.y += delta * (mode === 'earth' ? 0.055 : 0.04)
  })

  const hasTextures = Boolean(textures?.color)
  const isEarth = mode === 'earth'

  const globeMaterial = hasTextures
    ? isEarth
      ? (
        <meshPhongMaterial
          map={textures.color}
          normalMap={textures.normal ?? null}
          specularMap={textures.specular ?? null}
          specular={specularColor}
          shininess={18}
          emissiveIntensity={0.06}
        />
      )
      : (
        <meshStandardMaterial
          map={textures.color}
          normalMap={textures.normal ?? null}
          roughness={0.82}
          metalness={0.18}
        />
      )
    : (
      <meshStandardMaterial
        color={colors.surface}
        emissive={colors.surface}
        emissiveIntensity={0.08}
        roughness={0.82}
        metalness={0.12}
      />
    )

  return (
    <>
      <mesh ref={planetRef} castShadow receiveShadow>
        <sphereGeometry args={[radius, 128, 128]} />
        {globeMaterial}
      </mesh>
      {isEarth && textures?.clouds && (
        <mesh ref={cloudsRef}>
          <sphereGeometry args={[radius * 1.015, 128, 128]} />
          <meshPhongMaterial map={textures.clouds} transparent opacity={0.42} depthWrite={false} />
        </mesh>
      )}
      <AtmosphereGlow radius={radius * 1.03} color={colors.atmosphere} />
      {status === 'loading' && (
        <Html center distanceFactor={24} position={[0, radius * 1.2, 0]}>
          <div className="px-3 py-2 glass rounded-md text-xs font-rajdhani">Streaming {mode} textures…</div>
        </Html>
      )}
      {status === 'error' && !hasTextures && (
        <Html center distanceFactor={24} position={[0, radius * 1.2, 0]}>
          <div className="px-3 py-2 glass rounded-md text-xs font-rajdhani">Texture stream unavailable — using stylized surface.</div>
        </Html>
      )}
    </>
  )
}

function usePlanetTextures(mode) {
  const [textures, setTextures] = useState(null)
  const [status, setStatus] = useState(PLANET_TEXTURE_URLS[mode] ? 'loading' : 'none')

  useEffect(() => {
    const textureSet = PLANET_TEXTURE_URLS[mode]
    if (!textureSet) {
      setTextures(null)
      setStatus('none')
      return
    }

    let isMounted = true
    setTextures(null)
    setStatus('loading')
    const loader = new THREE.TextureLoader()
    loader.setCrossOrigin('anonymous')

    Promise.all(
      Object.entries(textureSet).map(([key, url]) =>
        loader.loadAsync(url).then((texture) => [key, texture])
      )
    )
      .then((entries) => {
        if (!isMounted) return
        const loadedTextures = Object.fromEntries(entries)
        setTextures(loadedTextures)
        setStatus('ready')
      })
      .catch((error) => {
        console.warn(`Failed to load ${mode} textures`, error)
        if (isMounted) {
          setTextures(null)
          setStatus('error')
        }
      })

    return () => {
      isMounted = false
    }
  }, [mode])

  return { textures, status }
}

function getMarkerColor(marker, overlaySettings) {
  const scores = marker.scores ?? {}
  const activeKeys = Object.entries(overlaySettings)
    .filter(([, enabled]) => enabled)
    .map(([key]) => key)

  if (activeKeys.length === 0) {
    return '#9c6dfd'
  }

  const ranked = activeKeys
    .map((key) => ({ key, value: scores[key] ?? 0, color: OVERLAY_COLORS[key] ?? '#9c6dfd' }))
    .sort((a, b) => b.value - a.value)

  return ranked[0]?.color ?? '#9c6dfd'
}

function updateGoogleMarkers({ map, markers, overlaySettings, focusMarkerId, onMarkerSelect, markerRef, AdvancedMarkerElement }) {
  if (!map || !AdvancedMarkerElement || !markerRef) return

  markerRef.current.forEach((markerInstance) => {
    markerInstance.map = null
  })
  markerRef.current = []

  markers.forEach((marker) => {
    const element = document.createElement('div')
    const color = getMarkerColor(marker, overlaySettings)
    const isActive = marker.id === focusMarkerId
    element.className = 'marker-glow'
    element.style.boxShadow = `0 0 ${isActive ? 28 : 18}px ${color}`
    element.innerHTML = `<div class="marker-core" style="background: radial-gradient(circle, rgba(255,255,255,0.95), ${color}); width: ${isActive ? 22 : 18}px; height: ${isActive ? 22 : 18}px" ></div>`

    const advancedMarker = new AdvancedMarkerElement({
      map,
      position: marker.coordinates,
      content: element
    })
    advancedMarker.addListener('gmp-advanced-marker-click', () => {
      onMarkerSelect?.(marker)
    })
    markerRef.current.push(advancedMarker)
  })
}

function AtmosphereGlow({ radius, color }) {
  const atmosphereRef = useRef()
  useFrame((_, delta) => {
    if (atmosphereRef.current) atmosphereRef.current.rotation.y += delta * 0.02
  })

  return (
    <mesh ref={atmosphereRef}>
      <sphereGeometry args={[radius, 96, 96]} />
      <meshLambertMaterial
        transparent
        opacity={0.18}
        color={color ?? '#7ec8ff'}
        emissive={color ?? '#4c7cf3'}
        emissiveIntensity={0.46}
      />
    </mesh>
  )
}

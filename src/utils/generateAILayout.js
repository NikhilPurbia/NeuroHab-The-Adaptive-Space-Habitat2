import { MODULE_TYPES } from '../data/dummyData'

const BASE_GRID_SPACING = 4
const MODULE_HEIGHT = 0.5

const CARDINAL_OFFSETS = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
]

const DIAGONAL_OFFSETS = [
  [1, 1],
  [1, -1],
  [-1, 1],
  [-1, -1],
]

const MAX_SEARCH_RADIUS = 12

const MODULE_LIBRARY = MODULE_TYPES.reduce((acc, module) => {
  acc[module.type] = module
  return acc
}, {})

const ENVIRONMENT_BLUEPRINTS = {
  Moon: {
    gridSpacing: 4,
    required: {
      'Living Pod': 2,
      Greenhouse: 1,
      'Solar Array': 1,
      'Water Reclaimer': 1,
    },
    recommended: {
      Lab: 1,
      'Control Center': 1,
    },
    narrative: 'Lunar regolith shielding favours compact, concentric rings with shared corridors.',
  },
  Mars: {
    gridSpacing: 5,
    required: {
      'Living Pod': 2,
      Greenhouse: 2,
      'Solar Array': 2,
    },
    recommended: {
      Lab: 2,
      'Water Reclaimer': 1,
    },
    narrative: 'Martian dust storms demand redundant greenhouses and staggered solar farms for resiliency.',
  },
  'Space Station': {
    gridSpacing: 3.5,
    required: {
      'Living Pod': 1,
      Lab: 1,
      'Control Center': 1,
    },
    recommended: {
      Greenhouse: 1,
      'Solar Array': 1,
      'Water Reclaimer': 1,
    },
    narrative: 'Microgravity prefers radial symmetry so rotation-based pseudo-gravity feels consistent.',
  },
}

function coordKey(coord) {
  return `${coord.x},${coord.z}`
}

function manhattan(a, b) {
  return Math.abs(a.x - b.x) + Math.abs(a.z - b.z)
}

function isCardinalNeighbor(coord, other) {
  return manhattan(coord, other) === 1
}

function toWorldPosition(coord, spacing) {
  return [coord.x * spacing, MODULE_HEIGHT, coord.z * spacing]
}

function getRingPositions(radius) {
  const ring = []
  const seen = new Set()

  for (let x = -radius; x <= radius; x += 1) {
    const top = { x, z: radius }
    const bottom = { x, z: -radius }
    const topKey = coordKey(top)
    const bottomKey = coordKey(bottom)
    if (!seen.has(topKey)) {
      ring.push(top)
      seen.add(topKey)
    }
    if (!seen.has(bottomKey)) {
      ring.push(bottom)
      seen.add(bottomKey)
    }
  }

  for (let z = -radius + 1; z <= radius - 1; z += 1) {
    const left = { x: -radius, z }
    const right = { x: radius, z }
    const leftKey = coordKey(left)
    const rightKey = coordKey(right)
    if (!seen.has(leftKey)) {
      ring.push(left)
      seen.add(leftKey)
    }
    if (!seen.has(rightKey)) {
      ring.push(right)
      seen.add(rightKey)
    }
  }

  return ring
}

function findAround(bases, offsets, isFree, options = {}) {
  for (const base of bases) {
    for (const [dx, dz] of offsets) {
      const candidate = { x: base.x + dx, z: base.z + dz }
      if (!isFree(candidate)) continue
      if (options.avoidAdjacentTo && options.avoidAdjacentTo.some((coord) => isCardinalNeighbor(candidate, coord))) {
        continue
      }
      return candidate
    }
  }
  return null
}

function findByRadius(startRadius, isFree, options = {}) {
  for (let radius = startRadius; radius <= MAX_SEARCH_RADIUS; radius += 1) {
    const ring = getRingPositions(radius)
    for (const candidate of ring) {
      if (!isFree(candidate)) continue
      if (options.avoidAdjacentTo && options.avoidAdjacentTo.some((coord) => isCardinalNeighbor(candidate, coord))) {
        continue
      }
      return candidate
    }
  }
  // Fallback – if nothing was available (extremely unlikely), drop far out on the positive X axis.
  const fallback = { x: startRadius + 1, z: 0 }
  return fallback
}

function buildConnectionRecord(fromId, toId, coordinates, spacing) {
  if (fromId === toId) return null
  const keyParts = [fromId, toId].sort()
  const key = keyParts.join('::')
  const fromCoord = coordinates.get(fromId)
  const toCoord = coordinates.get(toId)
  const length = manhattan(fromCoord, toCoord) * spacing
  return { key, from: fromId, to: toId, type: 'corridor', length }
}

function computeScores({ livingCoords, greenhouseCoords, solarCount, labCount, totals, environment }) {
  const core = livingCoords[0] ?? { x: 0, z: 0 }

  const sustainability = Math.round(
    greenhouseCoords.reduce((score, coord) => {
      const dist = Math.max(1, manhattan(coord, core))
      return score + 18 / dist
    }, 0) + solarCount * 12 + livingCoords.length * 4 + Math.max(0, totals.oxygen) * 1.2 + Math.max(0, totals.water) * 0.9
  )

  const habitability = Math.round(
    livingCoords.length * 20 +
    labCount * 8 +
    greenhouseCoords.length * 5 -
    Math.max(0, solarCount - livingCoords.length) * 2 +
    Math.max(0, totals.energy) * 0.8
  )

  const resilienceBase = Math.max(0, totals.energy) + Math.max(0, totals.water) + Math.max(0, totals.oxygen)
  const resiliencePenalty = Math.max(0, -totals.energy) * 5 + Math.max(0, -totals.water) * 4 + Math.max(0, -totals.oxygen) * 4
  const environmentBoost = environment === 'Mars' ? 12 : environment === 'Space Station' ? 18 : 8
  const resilience = Math.max(12, Math.round(resilienceBase * 1.1 + environmentBoost - resiliencePenalty))

  return { sustainability, habitability, resilience }
}

function tallyByType(modules) {
  return modules.reduce((acc, module) => {
    const type = module.type || 'Unknown'
    acc[type] = (acc[type] ?? 0) + 1
    return acc
  }, {})
}

let uniqueSeed = 0

function createModule(type) {
  const base = MODULE_LIBRARY[type] || { type, size: 16, oxygen: 0, energy: 0, water: 0, color: '#4C7CF3' }
  uniqueSeed += 1
  return {
    ...base,
    id: `${type.replace(/\s+/g, '-').toLowerCase()}-${Date.now().toString(36)}-${uniqueSeed}`,
    position: [0, MODULE_HEIGHT, 0],
  }
}

function normaliseModule(module, index) {
  const type = module.type || `Module-${index}`
  const base = MODULE_LIBRARY[type] || {}
  return {
    ...base,
    ...module,
    id: module.id ?? `${type.replace(/\s+/g, '-').toLowerCase()}-${index}`,
    position: module.position ?? [0, MODULE_HEIGHT, 0],
  }
}

function ensureRequirements(modules, blueprint) {
  const enhanced = [...modules]
  const counts = tallyByType(enhanced)

  if (blueprint.required) {
    Object.entries(blueprint.required).forEach(([type, minCount]) => {
      const target = typeof minCount === 'number' ? minCount : minCount?.min ?? 1
      const current = counts[type] ?? 0
      if (current >= target) return
      const needed = target - current
      for (let i = 0; i < needed; i += 1) {
        enhanced.push(createModule(type))
      }
      counts[type] = target
    })
  }

  return enhanced
}

function computeResourceTotals(modules) {
  return modules.reduce(
    (acc, module) => {
      acc.energy += module.energy ?? 0
      acc.oxygen += module.oxygen ?? 0
      acc.water += module.water ?? 0
      return acc
    },
    { energy: 0, oxygen: 0, water: 0 }
  )
}

function buildInsights({ environment, totals, metrics, counts, blueprint }) {
  const insights = []
  const recommendations = []

  insights.push(`Configured for ${environment} operations — ${blueprint.narrative}`)

  const energyDescriptor = totals.energy >= 0 ? 'surplus' : 'deficit'
  insights.push(
    `Energy ${energyDescriptor}: ${totals.energy >= 0 ? '+' : ''}${Math.round(totals.energy)} kWh. ${totals.energy >= 0 ? 'Capacity available for expansion.' : 'Add solar or battery modules to stabilise.'}`
  )

  const oxygenDescriptor = totals.oxygen >= 0 ? 'balanced' : 'critically low'
  insights.push(`Oxygen ${oxygenDescriptor} at ${totals.oxygen} units. ${totals.oxygen >= 0 ? 'Greenhouses are sustaining crew life support.' : 'Increase plant production immediately.'}`)

  if (totals.water < 0) {
    insights.push('Water cycle deficit detected — recycle or import additional water.')
  } else {
    insights.push('Water reserves in positive territory, enabling hydroponics and crew hygiene.')
  }

  if (metrics.resilience < 30) {
    recommendations.push('Boost resilience by distributing power modules across separate nodes to avoid single-point failures.')
  }

  if (blueprint.recommended) {
    Object.entries(blueprint.recommended).forEach(([type, desired]) => {
      const current = counts[type] ?? 0
      const target = typeof desired === 'number' ? desired : desired?.min ?? 1
      if (current < target) {
        recommendations.push(`Add ${target - current} more ${type} module${target - current > 1 ? 's' : ''} to meet ${environment} mission guidelines.`)
      }
    })
  }

  if (recommendations.length === 0) {
    recommendations.push('Layout meets mission baselines. Consider adding leisure or research pods to elevate habitability further.')
  }

  return { insights, recommendations }
}

/**
 * Generates an optimized habitat layout that prioritises Sustainability and Habitability.
 *
 * The algorithm keeps the plan compact on a 2D grid. It anchors Living Pods in the centre,
 * wraps Greenhouses around them for efficient resource transfer, pushes Solar Arrays to the
 * outer ring for sun exposure, and keeps Labs close (but not adjacent) to Greenhouses to avoid
 * contamination. The result includes module world positions, inferred corridor connections,
 * and lightweight score feedback that can be surfaced in the UI or saved to disk.
 *
 * @param {Array<Object>} modules - Current module catalogue selected by the user.
 * @returns {{ modules: Array<Object>, connections: Array<Object>, metrics: { sustainability: number, habitability: number }, origin: { gridSpacing: number, core: { x: number, z: number } } }}
 */
export function generateAILayout(modules, environment = 'Moon') {
  if (!Array.isArray(modules) || modules.length === 0) {
    return { modules: [], connections: [], metrics: { sustainability: 0, habitability: 0, resilience: 0 }, insights: [], recommendations: [] }
  }

  const blueprint = ENVIRONMENT_BLUEPRINTS[environment] ?? ENVIRONMENT_BLUEPRINTS.Moon
  const gridSpacing = blueprint.gridSpacing ?? BASE_GRID_SPACING

  const normalised = modules.map((module, index) => normaliseModule(module, index))
  const preparedModules = ensureRequirements(normalised, blueprint)

  const clones = preparedModules.map((module, index) => ({
    ...module,
    id: module.id ?? `${(module.type || 'module').replace(/\s+/g, '-').toLowerCase()}-${index}`,
    connections: [],
  }))

  const occupied = new Set()
  const coordinates = new Map()
  const placed = []
  const livingCoords = []
  const greenhouseCoords = []

  // Split the list into semantic buckets so we can obey placement rules later on.
  const buckets = {
    living: [],
    greenhouse: [],
    solar: [],
    lab: [],
    other: [],
  }

  clones.forEach((module) => {
    const type = (module.type || '').toLowerCase()
    if (type.includes('living')) buckets.living.push(module)
    else if (type.includes('greenhouse')) buckets.greenhouse.push(module)
    else if (type.includes('solar')) buckets.solar.push(module)
    else if (type.includes('lab')) buckets.lab.push(module)
    else buckets.other.push(module)
  })

  const isFree = (coord) => !occupied.has(coordKey(coord))

  function placeModule(module, coord) {
    const finalCoord = { x: coord.x, z: coord.z }
    module.position = toWorldPosition(finalCoord, gridSpacing)
    module.connections = []
    occupied.add(coordKey(finalCoord))
    coordinates.set(module.id, finalCoord)
    placed.push(module)

    const type = (module.type || '').toLowerCase()
    if (type.includes('living')) livingCoords.push(finalCoord)
    if (type.includes('greenhouse')) greenhouseCoords.push(finalCoord)
  }

  // --- Placement phase ----------------------------------------------------

  // Always anchor at least one module (preferably a Living Pod) at the origin.
  const coreLiving = buckets.living.shift() ?? buckets.other.shift() ?? clones[0]
  placeModule(coreLiving, { x: 0, z: 0 })

  // Additional Living Pods orbit the centre to keep travel times short.
  buckets.living.forEach((module) => {
    const aroundCore = findAround(livingCoords, CARDINAL_OFFSETS, isFree) || findByRadius(1, isFree)
    placeModule(module, aroundCore)
  })

  // Greenhouses hug the Living Pods to maximise food + oxygen loops.
  buckets.greenhouse.forEach((module) => {
    const primary = findAround(livingCoords, CARDINAL_OFFSETS, isFree)
      || findAround(livingCoords, DIAGONAL_OFFSETS, isFree)
      || findByRadius(1, isFree)
    placeModule(module, primary)
  })

  // Labs stay near the core, but never share an edge with a Greenhouse.
  buckets.lab.forEach((module) => {
    const preferred = findAround(livingCoords, DIAGONAL_OFFSETS, isFree, { avoidAdjacentTo: greenhouseCoords })
      || findByRadius(2, isFree, { avoidAdjacentTo: greenhouseCoords })
    placeModule(module, preferred)
  })

  // Solar Arrays live on the outer ring to simulate sun-facing exposure.
  buckets.solar.forEach((module) => {
    const minRadius = Math.max(2, livingCoords.length >= 1 ? 3 : 2)
    const outer = findByRadius(minRadius, isFree)
    placeModule(module, outer)
  })

  // Any remaining modules fill the most compact free slots.
  const remaining = [...buckets.other]
  remaining.forEach((module) => {
    const compact = findByRadius(1, isFree)
    placeModule(module, compact)
  })

  // --- Connection generation ----------------------------------------------

  const connectionSet = new Set()
  const connections = []
  const modulesById = new Map(placed.map((module) => [module.id, module]))
  const coreCoord = coordinates.get(coreLiving.id)

  placed.forEach((module) => {
    if (module.id === coreLiving.id) return

    const moduleCoord = coordinates.get(module.id)
    const type = (module.type || '').toLowerCase()

    let potentialTargets = [coreLiving]
    if (type.includes('solar') && greenhouseCoords.length > 0) {
      potentialTargets = placed.filter((candidate) => (candidate.type || '').toLowerCase().includes('greenhouse'))
    } else if (type.includes('greenhouse')) {
      potentialTargets = placed.filter((candidate) => (candidate.type || '').toLowerCase().includes('living'))
    } else if (type.includes('lab')) {
      potentialTargets = [coreLiving]
    }

    let closest = potentialTargets[0]
    let closestDistance = Infinity

    potentialTargets.forEach((target) => {
      const targetCoord = coordinates.get(target.id)
      const distance = manhattan(moduleCoord, targetCoord)
      if (distance < closestDistance) {
        closest = target
        closestDistance = distance
      }
    })

  const record = buildConnectionRecord(module.id, closest.id, coordinates, gridSpacing)
    if (!record) return
    if (connectionSet.has(record.key)) return

    connectionSet.add(record.key)
    connections.push({ from: record.from, to: record.to, type: record.type, length: record.length })

    const fromModule = modulesById.get(record.from)
    const toModule = modulesById.get(record.to)
    if (fromModule) {
      fromModule.connections = Array.from(new Set([...(fromModule.connections ?? []), record.to]))
    }
    if (toModule) {
      toModule.connections = Array.from(new Set([...(toModule.connections ?? []), record.from]))
    }
  })

  // --- Scoring ------------------------------------------------------------

  const totals = computeResourceTotals(placed)
  const metrics = computeScores({
    livingCoords,
    greenhouseCoords,
    solarCount: buckets.solar.length,
    labCount: buckets.lab.length,
    totals,
    environment,
  })

  const counts = tallyByType(placed)
  const { insights, recommendations } = buildInsights({ environment, totals, metrics, counts, blueprint })

  // Ensure original ordering is respected by mapping back via id lookup.
  const positionedModules = clones.map((module) => {
    const coord = coordinates.get(module.id)
    if (!coord) return module
    return {
      ...module,
      position: toWorldPosition(coord, gridSpacing),
    }
  })

  return {
    modules: positionedModules,
    connections,
    metrics,
    insights,
    recommendations,
    origin: {
      gridSpacing,
      core: coreCoord,
    },
  }
}

export default generateAILayout

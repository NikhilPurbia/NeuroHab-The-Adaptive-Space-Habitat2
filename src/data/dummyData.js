export const MODULE_TYPES = [
  { type: 'Living Pod', size: 12, oxygen: -2, energy: -1, water: -1, color: '#4C7CF3' },
  { type: 'Lab', size: 20, oxygen: -3, energy: -5, water: -1, color: '#9C6DFD' },
  { type: 'Greenhouse', size: 25, oxygen: 6, energy: -2, water: -4, color: '#72e072' },
  { type: 'Control Center', size: 15, oxygen: -1, energy: -3, water: 0, color: '#00CED1' },
  { type: 'Solar Array', size: 30, oxygen: 0, energy: 10, water: 0, color: '#FFD700' },
  { type: 'Water Reclaimer', size: 18, oxygen: 0, energy: -2, water: 6, color: '#1E90FF' },
]

export const ENVIRONMENTS = ['Moon', 'Mars', 'Space Station']

export function makeModuleInstance(base, position) {
  return { ...base, position: position ?? [0, 0.5, 0] }
}

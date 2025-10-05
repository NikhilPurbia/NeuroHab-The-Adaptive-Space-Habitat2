export const HABITAT_LOCATIONS = [
  {
    id: 'luna-alpha',
    name: 'Luna Alpha Station',
    coordinates: { lat: 0.67408, lng: 23.47297 },
    environment: {
      temperature: '-53 °C avg',
      altitude: '1,737 m below sea level (lunar)',
      solar: 'High solar exposure',
    },
    scores: {
      solar: 0.86,
      ice: 0.42,
      hazard: 0.37,
      logistics: 0.58,
    },
    tags: ['Regolith Shielding', 'Ice Extraction'],
    mode: 'moon',
  },
  {
    id: 'mars-ares',
    name: 'Ares Vallis Colony',
    coordinates: { lat: 19.5, lng: -32.8 },
    environment: {
      temperature: '-60 °C avg',
      altitude: '-2,000 m',
      solar: 'Moderate solar potential',
    },
    scores: {
      solar: 0.74,
      ice: 0.61,
      hazard: 0.55,
      logistics: 0.41,
    },
    tags: ['Geothermal Caverns', 'Hydroponic Dome'],
    mode: 'mars',
  },
  {
    id: 'earth-halo',
    name: 'Halo Oceanic Platform',
    coordinates: { lat: 2.5, lng: -154.7 },
    environment: {
      temperature: '27 °C avg',
      altitude: 'Sea level',
      solar: 'High solar potential',
    },
    scores: {
      solar: 0.91,
      ice: 0.18,
      hazard: 0.22,
      logistics: 0.87,
    },
    tags: ['Wave Energy', 'Aquaculture'],
    mode: 'earth',
  },
  {
    id: 'earth-aurora',
    name: 'Aurora Arctic Observatory',
    coordinates: { lat: 78.2232, lng: 15.6469 },
    environment: {
      temperature: '-25 °C avg',
      altitude: '50 m',
      solar: 'Low solar potential',
    },
    scores: {
      solar: 0.36,
      ice: 0.94,
      hazard: 0.47,
      logistics: 0.62,
    },
    tags: ['Aurora Research', 'Ice Mining'],
    mode: 'earth',
  },
  {
    id: 'mars-eos',
    name: 'Eos Ridge Solar Forge',
    coordinates: { lat: -5.4, lng: 141.8 },
    environment: {
      temperature: '-45 °C avg',
      altitude: '3,200 m',
      solar: 'Extreme solar potential',
    },
    scores: {
      solar: 0.95,
      ice: 0.34,
      hazard: 0.62,
      logistics: 0.48,
    },
    tags: ['Heliostat Array', 'Plasma Refinery'],
    mode: 'mars',
  },
  {
    id: 'moon-farside',
    name: 'Farside Radio Crater',
    coordinates: { lat: -17.4, lng: 178.8 },
    environment: {
      temperature: '-157 °C night',
      altitude: '-5,100 m crater basin',
      solar: 'Moderate solar curtains',
    },
    scores: {
      solar: 0.63,
      ice: 0.51,
      hazard: 0.29,
      logistics: 0.33,
    },
    tags: ['Radio Astronomy', 'Cryogenic Vaults'],
    mode: 'moon',
  },
]

export const PLANET_MODES = [
  {
    key: 'earth',
    label: 'Earth Mode',
    description: 'Live satellite data with access to Google Earth Engine overlays.',
    mapType: 'satellite',
    palette: {
      primary: '#4C7CF3',
      accent: '#9C6DFD',
    },
  },
  {
    key: 'mars',
    label: 'Mars Mode',
    description: 'HiRISE imagery and simulated solar irradiance maps.',
    mapType: 'mars',
    palette: {
      primary: '#d14c32',
      accent: '#ffb347',
    },
  },
  {
    key: 'moon',
    label: 'Moon Mode',
    description: 'LRO elevation data and crater overlays.',
    mapType: 'moon',
    palette: {
      primary: '#9c9c9c',
      accent: '#d8d8d8',
    },
  },
]

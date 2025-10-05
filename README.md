# Your Home in Space – Habitat Layout Creator

An interactive 3D web prototype to design and visualize space habitat layouts for Moon, Mars, or orbital stations.

## Features
- 3D interactive builder with drag-and-drop modules
- Cinematic space backdrop, lighting, and glassmorphism UI
- Stats panel for oxygen, energy, water, and space usage
- Simple AI layout generator heuristic per environment
- Save/Load habitat JSON for sharing
- Orbital Geo Explorer with Google Maps WebGL globe (Earth/Mars/Moon modes)

## Tech Stack
- React + Vite
- Tailwind CSS
- React Three Fiber + Drei

## Run locally
1. Install dependencies
2. Start dev server

### Commands (Windows PowerShell)
```powershell
cd "c:\Users\nikhi\Desktop\space apps\habitat-layout-creator"
npm install
npm run dev
```
Open the URL printed by the dev server (usually http://localhost:5173).

> **Tip:** To enable the Geo Explorer globe, create a `.env` file with `VITE_GOOGLE_MAPS_API_KEY=YOUR_KEY`.

## Build
```powershell
cd "c:\Users\nikhi\Desktop\space apps\habitat-layout-creator"
npm run build
npm run preview
```

## Notes
- Fonts: Orbitron & Rajdhani from Google Fonts
- Color palette: Deep Space (#0A0F1E), Navy Glow (#1B2D5C), Neon Blue (#4C7CF3), Cosmic Violet (#9C6DFD), White
# NeuroHab-The-Adaptive-Space-Habitat2

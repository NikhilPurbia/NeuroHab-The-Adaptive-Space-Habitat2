/*
# Project Title: "Your Home in Space – The Habitat Layout Creator"
# Goal: Build a futuristic, visually stunning, interactive web prototype for a NASA Space Hackathon.
# Description:
#   Create a 3D web interface where users can design their own space habitat layout.
#   The site should look modern, with cinematic space backgrounds, glowing buttons, and smooth animations.
#   Use Tailwind CSS and Three.js (or React Three Fiber) for beautiful, high-quality visuals.
# Requirements:
#   1. Home Page:
#       - Hero section with a 3D rotating planet or space station in background.
#       - A big title: “Your Home in Space”.
#       - Subtext: “Design your dream habitat beyond Earth.”
#       - Start button leading to the layout creator page.
#   2. Layout Creator Page:
#       - 3D drag-and-drop space habitat modules (living pod, lab, greenhouse, etc.)
#       - Side panel showing module stats (space, oxygen, energy).
#       - Background: starscape / galaxy animation.
#       - Use futuristic neon colors (blue, purple, silver, black).
#   3. Navigation Bar:
#       - Transparent glassmorphism style.
#   4. Use smooth transitions and animations for all interactions.
#   5. Include placeholder 3D models or images for habitat modules.
#   6. Make design fully responsive and immersive.
# Tech Stack:
#   - React.js
#   - Tailwind CSS
#   - Three.js or React Three Fiber for 3D
#   - Use dummy JSON data for now
# Output:
#   Generate all necessary components, styles, and scripts for a beautiful prototype website.
*/
import React from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App'
import './index.css'

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>
)

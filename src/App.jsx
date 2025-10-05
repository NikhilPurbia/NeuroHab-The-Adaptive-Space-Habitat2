import React from 'react'
import { Routes, Route } from 'react-router-dom'
import Home from './pages/Home'
import Creator from './pages/Creator'
import GeoExplorer from './pages/GeoExplorer'
import Simulation from './pages/Simulation'
import Community from './pages/Community'
import About from './pages/About'
import Contact from './pages/Contact'
import Navbar from './components/Navbar'

export default function App() {
  return (
    <div className="min-h-screen text-white font-rajdhani">
      <Navbar />
      <Routes>
  <Route path="/" element={<Home />} />
  <Route path="/create" element={<Creator />} />
  <Route path="/geo" element={<GeoExplorer />} />
  <Route path="/simulation" element={<Simulation />} />
  <Route path="/community" element={<Community />} />
  <Route path="/about" element={<About />} />
  <Route path="/contact" element={<Contact />} />
      </Routes>
      <footer className="text-center py-6 text-white/60">Made for NASA Space Apps – Your Home in Space</footer>
    </div>
  )
}

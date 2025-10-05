import React, { useMemo, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'

export default function Navbar() {
  const { pathname } = useLocation()
  const [isHovered, setIsHovered] = useState(false)

  const links = useMemo(
    () => ([
      { to: '/', label: 'Home' },
      { to: '/create', label: 'Habitat Builder', emphasis: true },
      { to: '/geo', label: 'Geo Explorer' },
      { to: '/simulation', label: 'Simulation' },
      { to: '/community', label: 'Community' },
      { to: '/about', label: 'About' },
      { to: '/contact', label: 'Contact' },
    ]),
    []
  )

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isHovered
          ? 'backdrop-blur-lg bg-black/45 border-b border-white/15 shadow-glow'
          : 'bg-transparent border-b border-transparent'
      }`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link to="/" className="flex items-center gap-2">
          <span className="text-xl font-orbitron tracking-wider">NeuroHab – Adaptive Habitat</span>
        </Link>
  <div className="flex flex-wrap md:flex-nowrap items-center justify-end gap-2 sm:gap-3">
          {links.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className={`nav-link ${link.emphasis ? 'nav-link-emphasis' : ''} ${pathname === link.to ? 'nav-link-active' : ''}`}
            >
              {link.label}
            </Link>
          ))}
        </div>
      </div>
    </nav>
  )
}

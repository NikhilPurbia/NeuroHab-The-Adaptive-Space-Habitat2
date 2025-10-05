import React from 'react'

export default function Contact() {
  return (
    <section className="px-4 max-w-4xl mx-auto pt-20">
      <h2 className="font-orbitron text-3xl mb-4">Contact</h2>
      <div className="card">
        <form className="grid gap-3">
          <input className="glass px-3 py-2 rounded" placeholder="Name" />
          <input className="glass px-3 py-2 rounded" placeholder="Email" />
          <textarea className="glass px-3 py-2 rounded" rows="5" placeholder="Message"></textarea>
          <button className="btn-primary w-max">Send Transmission 🚀</button>
        </form>
      </div>
    </section>
  )
}

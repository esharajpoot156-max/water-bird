// Apple Keynote Scroll-Driven Showcase + Pro Bento Spec Grid
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import Tilt3D from './Tilt3D.jsx'
import './AboutSection.css'

const photo = `${import.meta.env.BASE_URL}images/about.jpg`

function CountUp({ to, from = 0, suffix = '', duration = 1100 }) {
  const ref = useRef(null)
  const [val, setVal] = useState(to)

  useEffect(() => {
    const el = ref.current
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setVal(to)
      return
    }
    let started = false
    let rafId = 0
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting || started) return
        started = true
        const startTime = performance.now()
        const step = (now) => {
          const t = Math.min((now - startTime) / duration, 1)
          const eased = 1 - Math.pow(1 - t, 3)
          setVal(Math.round(from + (to - from) * eased))
          if (t < 1) rafId = requestAnimationFrame(step)
        }
        rafId = requestAnimationFrame(step)
        obs.disconnect()
      },
      { threshold: 0.35 }
    )
    obs.observe(el)
    return () => {
      cancelAnimationFrame(rafId)
      obs.disconnect()
    }
  }, [to, from, duration])

  return (
    <strong ref={ref}>
      {val}
      {suffix}
    </strong>
  )
}

function AboutSection() {
  const scrollRef = useRef(null)
  const bentoRef = useRef(null)

  useEffect(() => {
    const el = scrollRef.current
    if (!el) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      el.style.setProperty('--p', '1')
      return
    }
    const update = () => {
      const rect = el.getBoundingClientRect()
      const max = Math.max(rect.height - window.innerHeight, 1)
      const p = Math.min(Math.max(-rect.top / max, 0), 1)
      el.style.setProperty('--p', p.toFixed(4))
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [])

  const handleBentoMove = (e) => {
    const grid = bentoRef.current
    if (!grid || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const cards = grid.querySelectorAll('.bento-card')
    cards.forEach((card) => {
      const rect = card.getBoundingClientRect()
      card.style.setProperty('--mx', `${(e.clientX - rect.left).toFixed(0)}px`)
      card.style.setProperty('--my', `${(e.clientY - rect.top).toFixed(0)}px`)
    })
  }

  return (
    <section className="apple-story">
      {/* Scroll-driven widescreen expansion */}
      <div ref={scrollRef} className="apple-film">
        <div className="apple-film-sticky">
          <div className="apple-film-head">
            <p className="apple-eyebrow">Precision Engineering</p>
            <h2>Built for industry.<br />Designed to last.</h2>
          </div>

          <div className="apple-film-frame">
            <img src={photo} alt="Reverse osmosis water treatment plant engineered by Water Bird" />
            <div className="apple-film-overlay">
              <p>From raw water diagnostics to full industrial plant commissioning, every system is engineered for clarity, efficiency, and long-term dependability.</p>
              <Link to="/about-us" className="btn btn-primary">Our Story ›</Link>
            </div>
          </div>
        </div>
      </div>

      {/* Apple Pro Bento Spec Grid with cursor-tracking spotlight */}
      <div ref={bentoRef} className="container apple-bento" onPointerMove={handleBentoMove}>
        <Tilt3D className="bento-card bento-wide" maxTilt={4}>
          <p className="bento-label">Reverse Osmosis &amp; Demineralization</p>
          <h3>High-recovery membranes. Zero guesswork.</h3>
          <p>Custom-engineered RO, DM, and softening skids tailored to your feedwater profile and daily flow requirements.</p>
          <Link to="/services/ro-plant" className="bento-link">Explore RO Systems ›</Link>
        </Tilt3D>

        <Tilt3D className="bento-card bento-stat" maxTilt={5}>
          <CountUp from={1990} to={2007} duration={1150} />
          <span>Serving Pakistani industry</span>
        </Tilt3D>

        <Tilt3D className="bento-card bento-stat bento-accent" maxTilt={5}>
          <CountUp from={0} to={10} duration={950} />
          <span>Specialized water solutions</span>
        </Tilt3D>

        <Tilt3D className="bento-card bento-stat" maxTilt={5}>
          <CountUp from={0} to={32} suffix="+" duration={1100} />
          <span>Enterprise client partners</span>
        </Tilt3D>

        <Tilt3D className="bento-card bento-wide bento-slate" maxTilt={4}>
          <p className="bento-label">Thermal &amp; Utility Care</p>
          <h3>Boiler, cooling &amp; wastewater reliability.</h3>
          <p>Protect heat exchangers, scale-sensitive boilers, and cooling towers with disciplined treatment programs.</p>
          <Link to="/services/boiler-water-treatment" className="bento-link">View Treatment ›</Link>
        </Tilt3D>
      </div>
    </section>
  )
}

export default AboutSection
// Apple Keynote Scroll-Driven Showcase + Balanced 12-Column Executive Bento Grid
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import Tilt3D from './Tilt3D.jsx'
import AnimatedContent from './AnimatedContent.jsx'
import './AboutSection.css'

const photo = `${import.meta.env.BASE_URL}images/about.webp`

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
      { threshold: 0.35 },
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
    let ticking = false
    const update = () => {
      ticking = false
      const rect = el.getBoundingClientRect()
      if (rect.bottom < -120 || rect.top > window.innerHeight + 120) return
      const max = Math.max(rect.height - window.innerHeight, 1)
      const p = Math.min(Math.max(-rect.top / max, 0), 1)
      el.style.setProperty('--p', p.toFixed(4))
    }
    const onScroll = () => {
      if (ticking) return
      ticking = true
      requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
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
            <p className="apple-eyebrow">Industrial Water Engineering</p>
            <h2>
              Every Drop Engineered.
              <br />
              <span className="apple-head-accent">Every System Built to Perform.</span>
            </h2>
            <p className="apple-head-impact">
              Tailored chemistry · Reliable plant performance · Nationwide engineering support
            </p>
          </div>

          <div className="apple-film-frame">
            {/* Lazy: this photo is below the first screen */}
            <img src={photo} alt="Reverse osmosis water treatment plant engineered by Water Bird" loading="lazy" width="1121" height="624" />
            <div className="apple-film-overlay">
              <p>
                From raw water diagnostics to full industrial plant commissioning, every system is engineered for clarity, efficiency, and long-term dependability.
              </p>
              <Link to="/about-us" className="btn btn-primary">Our Story ›</Link>
            </div>
          </div>
        </div>
      </div>

      {/* Zero-gap 12-column executive Bento Grid (6+6 flagship row over 4+4+4 KPI row) */}
      <div ref={bentoRef} className="container apple-bento" onPointerMove={handleBentoMove}>
        <AnimatedContent
          variant="tilt"
          blur
          distance={34}
          delay={0}
          className="bento-span-6"
        >
          <Tilt3D className="bento-card bento-feature bento-feature-ro" maxTilt={3.5}>
            <div className="bento-card-top">
              <p className="bento-label">Reverse Osmosis &amp; Demineralization</p>
              <span className="bento-index" aria-hidden="true">01</span>
            </div>
            <h3>High-recovery membranes. Zero guesswork.</h3>
            <p>
              Custom-engineered RO, DM, and softening skids tailored to your feedwater profile, TDS target, and daily flow requirements.
            </p>
            <Link to="/services/ro-plant" className="bento-link">
              Explore RO Systems ›
            </Link>
            <span className="bento-orb" aria-hidden="true" />
          </Tilt3D>
        </AnimatedContent>

        <AnimatedContent
          variant="tilt"
          blur
          distance={34}
          delay={0.09}
          className="bento-span-6"
        >
          <Tilt3D className="bento-card bento-feature bento-feature-thermal" maxTilt={3.5}>
            <div className="bento-card-top">
              <p className="bento-label">Thermal &amp; Utility Care</p>
              <span className="bento-index" aria-hidden="true">02</span>
            </div>
            <h3>Boiler, cooling &amp; wastewater reliability.</h3>
            <p>
              Protect heat exchangers, scale-sensitive boilers, and cooling towers with disciplined treatment programs and ongoing monitoring.
            </p>
            <Link to="/services/boiler-water-treatment" className="bento-link">
              View Treatment ›
            </Link>
            <span className="bento-orb" aria-hidden="true" />
          </Tilt3D>
        </AnimatedContent>

        <AnimatedContent
          variant="tilt"
          blur
          distance={30}
          delay={0.14}
          className="bento-span-4"
        >
          <Tilt3D className="bento-card bento-stat" maxTilt={4.5}>
            <CountUp from={1990} to={2007} duration={1150} />
            <span className="bento-stat-title">Serving Pakistani industry</span>
            <small>Water diagnostics to plant commissioning</small>
          </Tilt3D>
        </AnimatedContent>

        <AnimatedContent
          variant="tilt"
          blur
          distance={30}
          delay={0.21}
          className="bento-span-4"
        >
          <Tilt3D className="bento-card bento-stat bento-accent" maxTilt={4.5}>
            <CountUp from={0} to={10} duration={950} />
            <span className="bento-stat-title">Specialized water solutions</span>
            <small>Industrial, commercial &amp; utility systems</small>
          </Tilt3D>
        </AnimatedContent>

        <AnimatedContent
          variant="tilt"
          blur
          distance={30}
          delay={0.28}
          className="bento-span-4"
        >
          <Tilt3D className="bento-card bento-stat" maxTilt={4.5}>
            <CountUp from={0} to={32} suffix="+" duration={1100} />
            <span className="bento-stat-title">Enterprise client partners</span>
            <small>Trusted across manufacturing &amp; hospitality</small>
          </Tilt3D>
        </AnimatedContent>
      </div>
    </section>
  )
}

export default AboutSection
// Apple × Lusion Interactive Photography & Motion Solutions Showcase
// Replaces toy primitive 3D models with real high-res photography, curtain transitions,
// subtle pointer 3D parallax, Ken Burns drift, and smooth editorial index navigation.
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import services from '../data/services.js'
import './ServiceSection.css'

function ServiceSection() {
  const [active, setActive] = useState(0)
  const [imgFailed, setImgFailed] = useState({})
  const stageRef = useRef(null)
  const service = services[active]

  // Pointer-reactive subtle 3D parallax inside the photo stage
  const handleMove = (e) => {
    const el = stageRef.current
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const rect = el.getBoundingClientRect()
    const px = (e.clientX - rect.left) / rect.width - 0.5
    const py = (e.clientY - rect.top) / rect.height - 0.5
    el.style.setProperty('--rx', `${(-py * 5).toFixed(2)}deg`)
    el.style.setProperty('--ry', `${(px * 6).toFixed(2)}deg`)
    el.style.setProperty('--tx', `${(-px * 18).toFixed(1)}px`)
    el.style.setProperty('--ty', `${(-py * 14).toFixed(1)}px`)
  }

  const handleLeave = () => {
    const el = stageRef.current
    if (!el) return
    el.style.setProperty('--rx', '0deg')
    el.style.setProperty('--ry', '0deg')
    el.style.setProperty('--tx', '0px')
    el.style.setProperty('--ty', '0px')
  }

  // Smooth keyboard navigation across the 10 solutions
  const onKeyDown = (e) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
      e.preventDefault()
      setActive((i) => (i + 1) % services.length)
    } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
      e.preventDefault()
      setActive((i) => (i - 1 + services.length) % services.length)
    }
  }

  // Subtle entrance reveal when scrolling into section
  const sectionRef = useRef(null)
  const [inView, setInView] = useState(false)
  useEffect(() => {
    const node = sectionRef.current
    if (!node) return
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true)
          obs.disconnect()
        }
      },
      { threshold: 0.12 }
    )
    obs.observe(node)
    return () => obs.disconnect()
  }, [])

  return (
    <section
      id="services"
      ref={sectionRef}
      className={`sol${inView ? ' sol-visible' : ''}`}
      onKeyDown={onKeyDown}
    >
      <div className="container">
        <div className="sol-head">
          <div>
            <p className="sol-eyebrow">Industrial Solutions</p>
            <h2>Explore the lineup.</h2>
          </div>
          <p className="sol-lead">
            Ten specialized water treatment and engineering programs built for reliability, efficiency, and long equipment life.
          </p>
        </div>

        <div className="sol-grid">
          {/* Left editorial selector list */}
          <div className="sol-list" role="tablist" aria-label="Water Bird solutions">
            {services.map((item, idx) => (
              <button
                key={item.slug}
                type="button"
                role="tab"
                aria-selected={idx === active}
                className={idx === active ? 'sol-item active' : 'sol-item'}
                onClick={() => setActive(idx)}
                onMouseEnter={() => setActive(idx)}
              >
                <span className="sol-num">{String(idx + 1).padStart(2, '0')}</span>
                <span className="sol-title">{item.title}</span>
                <span className="sol-arrow" aria-hidden="true">→</span>
              </button>
            ))}
          </div>

          {/* Right real-photo Cinema Stage with curtain transition & parallax */}
          <div
            ref={stageRef}
            className="sol-stage"
            onPointerMove={handleMove}
            onPointerLeave={handleLeave}
          >
            <div key={service.slug} className="sol-media">
              {!imgFailed[service.slug] ? (
                <img
                  src={service.image}
                  alt={service.title}
                  onError={() => setImgFailed((prev) => ({ ...prev, [service.slug]: true }))}
                />
              ) : (
                <div className="sol-fallback" aria-hidden="true" />
              )}
              <div className="sol-scrim" aria-hidden="true" />

              <div className="sol-copy">
                <p className="sol-count">
                  {String(active + 1).padStart(2, '0')} / {String(services.length).padStart(2, '0')}
                </p>
                <h3>{service.heading ?? service.title}</h3>
                <p className="sol-desc">{service.subtitle ?? service.short}</p>

                {service.benefits?.length > 0 && (
                  <ul className="sol-benefits">
                    {service.benefits.slice(0, 3).map((b) => (
                      <li key={b}>{b}</li>
                    ))}
                  </ul>
                )}

                <div className="sol-cta-row">
                  <Link to={`/services/${service.slug}`} className="btn btn-primary">
                    Explore Solution →
                  </Link>
                  <Link to="/contact-us" className="sol-quote-link">
                    Request a Quote ›
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Crisp horizontal photo reel for instant browsing */}
        <div className="sol-reel" aria-label="Quick solution switcher">
          {services.map((item, idx) => (
            <button
              key={item.slug}
              type="button"
              className={idx === active ? 'sol-thumb active' : 'sol-thumb'}
              onClick={() => setActive(idx)}
              aria-label={`View ${item.title}`}
            >
              <img src={item.image} alt="" loading="lazy" />
              <span>{item.title}</span>
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}

export default ServiceSection
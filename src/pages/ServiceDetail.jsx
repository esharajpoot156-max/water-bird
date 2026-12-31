// Service detail page with parallax real-photography showcase (no toy 3D primitives)
import { useEffect, useRef } from 'react'
import { Link, useParams } from 'react-router-dom'
import services from '../data/services.js'
import Tilt3D from '../components/Tilt3D.jsx'
import useServiceMotion from '../components/useServiceMotion.js'
import './ServiceDetail.css'

const hide = (e) => { e.currentTarget.style.display = 'none' }

function ServiceDetail() {
  const { slug } = useParams()
  useServiceMotion(slug)
  const service = services.find((item) => item.slug === slug)
  const heroImgRef = useRef(null)

  useEffect(() => {
    document.title = service ? `${service.title} | Water Bird` : 'Page Not Found | Water Bird'
  }, [service])

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const onScroll = () => {
      if (heroImgRef.current) {
        const y = Math.min(window.scrollY * 0.28, 160)
        heroImgRef.current.style.transform = `translate3d(0, ${y}px, 0) scale(1.06)`
      }
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [slug])

  if (!service) {
    return (
      <section className="section container">
        <h1>Service Not Found</h1>
        <Link to="/" className="btn btn-primary">Back to Home</Link>
      </section>
    )
  }

  const { applications = [], process = [], benefits = [], related = [] } = service
  const others = related.map((id) => services.find((item) => item.slug === id)).filter(Boolean)

  return (
    <div key={slug} className="sd">
      <section className="sd-hero">
        <img ref={heroImgRef} src={service.image} alt="" onError={hide} />
        <div className="container sd-hero-text">
          <p className="sd-tag"><Link to="/">Home</Link> / {service.title}</p>
          <h1>{service.heading ?? service.title}</h1>
          <p>{service.subtitle ?? service.short}</p>
        </div>
      </section>

      <nav className="sd-menu" aria-label="Page sections">
        <div className="container">
          <a href="#overview">Overview</a>
          <a href="#applications">Applications</a>
          <a href="#approach">Our Approach</a>
          <a href="#benefits">Benefits</a>
          <Link to="/contact-us">Request a Quote →</Link>
        </div>
      </nav>

      <section id="overview" className="sd-section container sd-split">
        <div>
          <p className="sd-tag">Overview</p>
          <h2>About this solution</h2>
          <p>{service.intro}</p>
        </div>
        <Tilt3D className="sd-picture-frame" maxTilt={5}>
          <img src={service.image} alt={service.title} onError={hide} />
        </Tilt3D>
      </section>

      <section id="applications" className="sd-section sd-grey">
        <div className="container sd-split">
          <div>
            <p className="sd-tag">Applications</p>
            <h2>Where it is used</h2>
          </div>
          <ul className="sd-rows">
            {applications.map((item) => <li key={item}>{item}</li>)}
          </ul>
        </div>
      </section>

      <section id="approach" className="sd-section container">
        <p className="sd-tag">Our Approach</p>
        <h2>How we work</h2>
        <ol className="sd-steps">
          {process.map((item, idx) => (
            <li key={item}>
              <Tilt3D className="sd-step-card" maxTilt={5}>
                <span className="sd-step-num">{String(idx + 1).padStart(2, '0')}</span>
                <span>{item}</span>
              </Tilt3D>
            </li>
          ))}
        </ol>
      </section>

      <section id="benefits" className="sd-section sd-dark">
        <div className="container">
          <p className="sd-tag">Benefits</p>
          <h2>What you gain</h2>
          <ul className="sd-benefits">
            {benefits.map((item) => <li key={item}>{item}</li>)}
          </ul>
        </div>
      </section>

      <section className="sd-section container">
        <p className="sd-tag">Explore More</p>
        <h2>Related solutions</h2>
        <div className="sd-cards">
          {others.map((item) => (
            <Tilt3D key={item.slug} maxTilt={6}>
              <Link to={`/services/${item.slug}`} className="sd-card-link">
                <img src={item.image} alt="" loading="lazy" onError={hide} />
                <h3>{item.title} →</h3>
              </Link>
            </Tilt3D>
          ))}
        </div>
      </section>

      <section className="sd-cta">
        <div className="container">
          <h2>{service.cta ?? 'Discuss your requirements'}</h2>
          <div className="sd-cta-actions">
            <Link to="/contact-us" className="btn btn-primary">Get In Touch</Link>
            <a
              href="https://wa.me/923334373687"
              className="btn btn-outline"
              target="_blank"
              rel="noopener noreferrer"
            >
              WhatsApp Us
            </a>
          </div>
        </div>
      </section>
    </div>
  )
}

export default ServiceDetail
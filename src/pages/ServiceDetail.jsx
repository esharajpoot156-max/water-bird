// Corporate style service page, used by all services
import { useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import services from '../data/services.js'
import useServiceMotion from '../components/useServiceMotion.js'

import './ServiceDetail.css'

// Hides a missing image so the blue background remains
const hide = (e) => { e.currentTarget.style.display = 'none' }

function ServiceDetail() {
  const { slug } = useParams()
  useServiceMotion(slug)
  const service = services.find((item) => item.slug === slug)

  // Sets the browser tab title
  useEffect(() => {
    document.title = service ? `${service.title} | Water Bird` : 'Page Not Found | Water Bird'
  }, [service])

  // Wrong URL
  if (!service) {
    return (
      <section className="section container">
        <h1>Service Not Found</h1>
        <Link to="/" className="btn btn-primary">Back to Home</Link>
      </section>
    )
  }

  // Empty lists are used if a field is missing
  const { applications = [], process = [], benefits = [], related = [] } = service
  const others = related.map((id) => services.find((item) => item.slug === id)).filter(Boolean)

  return (
    // key restarts the animations when the service changes
    <div key={slug} className="sd">
      {/* Photo hero */}
      <section className="sd-hero">
        <img src={service.image} alt="" onError={hide} />
        <div className="container sd-hero-text">
          <p className="sd-tag"><Link to="/">Home</Link> / {service.title}</p>
          <h1>{service.heading ?? service.title}</h1>
          <p>{service.subtitle ?? service.short}</p>
        </div>
      </section>

      {/* Jumps to the sections of this page */}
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
        <div className="sd-picture">
          <img src={service.image} alt={service.title} onError={hide} />
        </div>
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
          {process.map((item) => <li key={item}>{item}</li>)}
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

      {/* Related services as picture cards */}
      <section className="sd-section container">
        <p className="sd-tag">Explore More</p>
        <h2>Related solutions</h2>
        <div className="sd-cards">
          {others.map((item) => (
            <Link key={item.slug} to={`/services/${item.slug}`}>
              <img src={item.image} alt="" loading="lazy" onError={hide} />
              <h3>{item.title} →</h3>
            </Link>
          ))}
        </div>
      </section>

      {/* Final call-to-action */}
      <section className="sd-cta">
        <div className="container">
          <h2>{service.cta ?? 'Discuss your requirements'}</h2>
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
      </section>
    </div>
  )
}

export default ServiceDetail
// One template used by all 10 service pages
import { useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import services from '../data/services.js'
import './ServicePage.css'

// Wave shape for the bottom of the banner
const wavePath =
  'M0 60 Q180 0 360 60 T720 60 T1080 60 T1440 60 T1800 60 T2160 60 T2520 60 T2880 60 V120 H0 Z'

// Company points. TODO: client to confirm
const reasons = [
  'Established in 2007',
  'Water Treatment & Engineering focus',
  'Multiple water treatment services',
  'Customer-focused approach',
]

function ServicePage() {
  const { slug } = useParams()
  const service = services.find((item) => item.slug === slug)

  // Sets the browser tab title
  useEffect(() => {
    document.title = service ? `${service.title} | Water Bird` : 'Page Not Found | Water Bird'
  }, [service])

  // Wrong URL
  if (!service) {
    return (
      <section className="section">
        <div className="container">
          <h1>Service Not Found</h1>
          <Link to="/" className="btn btn-primary">Back to Home</Link>
        </div>
      </section>
    )
  }

  // The three related services chosen for this page
  const related = service.related.map((id) => services.find((item) => item.slug === id))

  return (
    <>
      {/* 1. Banner: key restarts its animation on every service */}
      <section key={slug} className="service-hero">
        <div className="bubbles" aria-hidden="true">
          {Array.from({ length: 10 }, (_, i) => <span key={i} />)}
        </div>
        <div className="container service-hero-content">
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <Link to="/">Home</Link> / <span>{service.title}</span>
          </nav>
          <h1>{service.heading}</h1>
          <p>{service.subtitle}</p>
          <Link to="/contact-us" className="btn btn-outline">Request a Quote</Link>
        </div>
        <div className="waves" aria-hidden="true">
          <svg className="wave wave-back" viewBox="0 0 2880 120" preserveAspectRatio="none">
            <path d={wavePath} />
          </svg>
          <svg className="wave wave-front" viewBox="0 0 2880 120" preserveAspectRatio="none">
            <path d={wavePath} />
          </svg>
        </div>
      </section>

      {/* 2. Introduction with image */}
      <section className="section">
        <div className="container overview">
          <div>
            <h2>About This Service</h2>
            <p>{service.intro}</p>
          </div>
          <div key={slug} className="overview-picture">
            <img
              src={service.image}
              alt={service.title}
              onError={(e) => { e.currentTarget.style.display = 'none' }}
            />
          </div>
        </div>
      </section>

      {/* 3. Applications */}
      <section className="section section-light">
        <div className="container">
          <h2 className="center-title">Where Is It Used?</h2>
          <ul className="application-grid">
            {service.applications.map((item) => <li key={item}>{item}</li>)}
          </ul>
        </div>
      </section>

      {/* 4. Process as a timeline */}
      <section className="section">
        <div className="container">
          <h2 className="center-title">Our Treatment Approach</h2>
          <ol className="process-list">
            {service.process.map((item) => <li key={item}>{item}</li>)}
          </ol>
        </div>
      </section>

      {/* 5. Benefits */}
      <section className="section section-light">
        <div className="container">
          <h2 className="center-title">Key Benefits</h2>
          <ul className="benefit-grid">
            {service.benefits.map((item) => <li key={item}>{item}</li>)}
          </ul>
        </div>
      </section>

      {/* 6. Why choose us */}
      <section className="section why">
        <div className="container">
          <h2 className="center-title">Why Choose Water Bird?</h2>
          <p>
            Water Bird has been providing water treatment and engineering services since 2007.
            We focus on understanding requirements and providing suitable solutions.
          </p>
          <ul className="why-list">
            {reasons.map((item) => <li key={item}>{item}</li>)}
          </ul>
        </div>
      </section>

      {/* 7. Related services */}
      <section className="section section-light">
        <div className="container">
          <h2 className="center-title">Explore Other Services</h2>
          <div className="related-grid">
            {related.map((item) => (
              <Link key={item.slug} to={`/services/${item.slug}`}>
                <h3>{item.title}</h3>
                <span>{item.short}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 8. Final call-to-action */}
      <section className="service-cta">
        <div className="container">
          <h2>{service.cta}</h2>
          <p>Get in touch with Water Bird to discuss your requirements.</p>
          <div className="cta-buttons">
            <a href="tel:+923334373687" className="btn btn-outline">Call Now</a>
            <a
              href="https://wa.me/923334373687"
              className="btn btn-outline"
              target="_blank"
              rel="noopener noreferrer"
            >
              WhatsApp Us
            </a>
            <a href="mailto:waterbird_pk@yahoo.com" className="btn btn-outline">Email Us</a>
          </div>
        </div>
      </section>
    </>
  )
}

export default ServicePage
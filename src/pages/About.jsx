// About Us: executive engineering overview, mission & vision, core values, capabilities and quality policy
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import QualityPolicy from '../components/QualityPolicy.jsx'
import './About.css'

const image = (slug) => `${import.meta.env.BASE_URL}images/services/${slug}.jpg`
const hide = (e) => { e.currentTarget.style.display = 'none' }

const metrics = [
  ['2007', 'Established in Pakistan'],
  ['10', 'Specialized Treatment Systems'],
  ['32+', 'Enterprise & Industrial Partners'],
  ['End-to-End', 'Design, Supply & Support'],
]

// DRAFT TEXT: Water Bird must approve values, mission and vision
const values = [
  ['01', 'Quality', 'We remain committed to quality in the solutions we deliver.'],
  ['02', 'Trust', 'We value the trust our customers place in us.'],
  ['03', 'Innovation', 'We look for better ways to meet water treatment needs.'],
  ['04', 'Sustainability', 'We aim to help save water and protect the environment.'],
]

const panels = [
  ['Water Treatment', 'Boiler, cooling and drinking water', 'boiler-water-treatment'],
  ['Waste Water', 'Responsible treatment of used water', 'waste-water-treatment'],
  ['Plants', 'R.O, D.M and softening plants', 'ro-plant'],
  ['Pool Treatment', 'Clean and maintained pool water', 'swimming-pool-treatment'],
  ['Water Proofing', 'Protection for buildings', 'water-proofing'],
]

function Reveal({ children, className = '' }) {
  const ref = useRef(null)
  const [show, setShow] = useState(false)

  useEffect(() => {
    const node = ref.current
    if (!node) return
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setShow(true)
        observer.disconnect()
      }
    }, { threshold: 0.14 })
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  return <div ref={ref} className={`reveal ${show ? 'show' : ''} ${className}`}>{children}</div>
}

function About() {
  useEffect(() => {
    document.title = 'About Us | Water Bird'
  }, [])

  return (
    <div className="ab-page">
      {/* Executive deep-marine introduction */}
      <section className="ab-hero">
        <div className="container ab-hero-grid">
          <Reveal className="ab-hero-copy">
            <p className="ab-eyebrow">
              <span className="ab-eyebrow-rule" aria-hidden="true" />
              Water Bird Engineering · Since 2007
            </p>
            <h1>Water, Treated With Care</h1>
            <p className="ab-lead">
              Water Bird is a water treatment and engineering company. Our focus is to deliver
              reliable and sustainable solutions that help industries operate efficiently,
              save water and protect the environment.
            </p>
            <div className="ab-hero-actions">
              <Link to="/contact-us" className="btn btn-primary">Work With Us →</Link>
              <Link to="/services/ro-plant" className="ab-link-light">Explore Systems ›</Link>
            </div>
          </Reveal>

          <Reveal className="ab-hero-media">
            <div className="ab-photo-frame">
              <img src={image('ro-plant')} alt="Industrial reverse osmosis water treatment system" onError={hide} />
            </div>
            <div className="ab-photo-caption">
              <span>Industrial Process Systems</span>
              <strong>R.O · D.M · Boiler · Cooling</strong>
            </div>
          </Reveal>
        </div>

        {/* Clean hairline metrics bar */}
        <div className="container">
          <div className="ab-metrics">
            {metrics.map(([value, label]) => (
              <div key={label} className="ab-metric">
                <strong>{value}</strong>
                <span>{label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Balanced two-column Mission & Vision band */}
      <section className="ab-section ab-purpose">
        <div className="container">
          <Reveal className="ab-section-head">
            <p className="ab-tag">Direction &amp; Purpose</p>
            <h2>Engineered for long-term water reliability.</h2>
          </Reveal>

          <div className="ab-purpose-grid">
            <Reveal className="ab-purpose-card">
              <span className="ab-index">01</span>
              <h3>Our Mission</h3>
              <p>To provide dependable water treatment solutions suited to each customer’s needs.</p>
            </Reveal>

            <Reveal className="ab-purpose-card">
              <span className="ab-index">02</span>
              <h3>Our Vision</h3>
              <p>A future where water is used wisely and treated responsibly.</p>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Structured 2x2 Core Values grid on deep navy */}
      <section className="ab-section ab-values">
        <div className="container">
          <Reveal className="ab-section-head">
            <p className="ab-tag ab-tag-light">Core Principles</p>
            <h2>Our Values</h2>
          </Reveal>

          <div className="ab-values-grid">
            {values.map(([num, title, text]) => (
              <Reveal key={title} className="ab-value-card">
                <span className="ab-value-num">{num}</span>
                <h3>{title}</h3>
                <p>{text}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Capability showcase strip */}
      <section className="ab-capabilities" aria-label="Service capabilities">
        <div className="container ab-cap-head">
          <p className="ab-tag">Capabilities</p>
          <h2>Core engineering disciplines</h2>
        </div>

        <div className="ab-panels">
          {panels.map(([title, text, slug]) => (
            <Link key={slug} to={`/services/${slug}`}>
              <img src={image(slug)} alt={title} onError={hide} />
              <div className="ab-panel-overlay">
                <h3>{title}</h3>
                <p>{text}</p>
                <span className="ab-panel-arrow" aria-hidden="true">→</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <QualityPolicy />
    </div>
  )
}

export default About
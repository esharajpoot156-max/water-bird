// About Us page: animated banner, counters, values, service explorer,
// CEO message and quality policy
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import services from '../data/services.js'
import CeoMessage from '../components/CeoMessage.jsx'
import QualityPolicy from '../components/QualityPolicy.jsx'
import AboutSection from '../components/AboutSection.jsx'
import './About.css'

// The four themes shown on the CEO poster
const values = [
  { title: 'Water Treatment Solutions', text: 'Reliable and sustainable solutions that help industries operate efficiently.' },
  { title: 'Quality & Reliability', text: 'We remain committed to quality and value the trust of our customers.' },
  { title: 'Sustainability', text: 'Helping to save water and protect the environment.' },
  { title: 'Long-Term Partnership', text: 'Building lasting relationships with our customers.' },
]

// Fades its content in when it scrolls into view
function Reveal({ children }) {
  const ref = useRef(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true)
          observer.disconnect() // animate only once
        }
      },
      { threshold: 0.15 },
    )
    observer.observe(ref.current)
    return () => observer.disconnect()
  }, [])

  return <div ref={ref} className={visible ? 'reveal show' : 'reveal'}>{children}</div>
}

// Counts from 0 up to the given number
function CountUp({ end }) {
  const [value, setValue] = useState(0)

  useEffect(() => {
    let frame
    let start
    const step = (time) => {
      start = start ?? time
      const progress = Math.min((time - start) / 1500, 1) // 1.5 seconds
      setValue(Math.round(progress * end))
      if (progress < 1) frame = requestAnimationFrame(step)
    }
    frame = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frame)
  }, [end])

  return <strong>{value}</strong>
}

function About() {
  const [activeValue, setActiveValue] = useState(0)
  const [activeService, setActiveService] = useState(0)
  const years = new Date().getFullYear() - 2007
  const service = services[activeService]

  // Sets the browser tab title
  useEffect(() => {
    document.title = 'About Us | Water Bird'
  }, [])

  return (
    <>
      {/* Banner with moving water */}
      <section className="about-hero">
        <div className="container about-hero-content">
          <h1>About Water Bird</h1>
          <p>Water Treatment &amp; Engineering since 2007</p>
        </div>
        <div className="about-water" aria-hidden="true">
          <span />
          <span />
        </div>
      </section>

      <AboutSection />

      {/* Click a card to read about it */}
      <section className="section section-light">
        <div className="container">
          <Reveal>
            <h2 className="about-title">What We Stand For</h2>
            <div className="value-grid">
              {values.map((value, index) => (
                <button
                  key={value.title}
                  type="button"
                  className={index === activeValue ? 'value-card active' : 'value-card'}
                  aria-pressed={index === activeValue}
                  onClick={() => setActiveValue(index)}
                >
                  {value.title}
                </button>
              ))}
            </div>
            <p key={activeValue} className="value-text">{values[activeValue].text}</p>
          </Reveal>
        </div>
      </section>

      {/* Service explorer: list on the left, details on the right */}
      <section className="section">
        <div className="container">
          <Reveal>
            <h2 className="about-title">What We Do</h2>
            <div className="explorer">
              <div className="explorer-list">
                {services.map((item, index) => (
                  <button
                    key={item.slug}
                    type="button"
                    className={index === activeService ? 'active' : ''}
                    aria-pressed={index === activeService}
                    onClick={() => setActiveService(index)}
                  >
                    {item.title}
                  </button>
                ))}
              </div>
              <div key={service.slug} className="explorer-panel">
                <h3>{service.title}</h3>
                <p>{service.intro}</p>
                <Link to={`/services/${service.slug}`} className="btn btn-outline">View Service</Link>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <CeoMessage />
      <QualityPolicy />
    </>
  )
}

export default About
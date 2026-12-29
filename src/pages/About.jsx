// About Us: intro images, mission and vision, values, service panels, CEO and policy
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import CeoMessage from '../components/CeoMessage.jsx'
import QualityPolicy from '../components/QualityPolicy.jsx'
import './About.css'

// Path of a service image in the public folder
const image = (slug) => `${import.meta.env.BASE_URL}images/services/${slug}.jpg`
// Hides a missing image so the blue background remains
const hide = (e) => { e.currentTarget.style.display = 'none' }

const circles = ['boiler-water-treatment', 'ro-plant', 'swimming-pool-treatment',
  'waste-water-treatment', 'softening-plant', 'cooling-water-treatment']

// DRAFT TEXT: Water Bird must approve values, mission and vision
const values = [
  ['Quality', 'We remain committed to quality in the solutions we deliver.'],
  ['Trust', 'We value the trust our customers place in us.'],
  ['Innovation', 'We look for better ways to meet water treatment needs.'],
  ['Sustainability', 'We aim to help save water and protect the environment.'],
]

const panels = [
  ['Water Treatment', 'Boiler, cooling and drinking water', 'boiler-water-treatment'],
  ['Waste Water', 'Responsible treatment of used water', 'waste-water-treatment'],
  ['Plants', 'R.O, D.M and softening plants', 'ro-plant'],
  ['Pool Treatment', 'Clean and maintained pool water', 'swimming-pool-treatment'],
  ['Water Proofing', 'Protection for buildings', 'water-proofing'],
]

// Animates its content when it scrolls into view
function Reveal({ children, className = '' }) {
  const ref = useRef(null)
  const [show, setShow] = useState(false)

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setShow(true)
        observer.disconnect()
      }
    }, { threshold: 0.15 })
    observer.observe(ref.current)
    return () => observer.disconnect()
  }, [])

  return <div ref={ref} className={`reveal ${show ? 'show' : ''} ${className}`}>{children}</div>
}

function About() {
  useEffect(() => {
    document.title = 'About Us | Water Bird'
  }, [])

  return (
    <>
      {/* Introduction with two overlapping images */}
      <section className="ab-section container ab-split">
        <Reveal>
          <p className="ab-tag">Since 2007</p>
          <h1>Water, Treated With Care</h1>
          <p>
            Water Bird is a water treatment and engineering company. Our focus is to deliver
            reliable and sustainable solutions that help industries operate efficiently,
            save water and protect the environment.
          </p>
          <Link to="/contact-us" className="btn btn-primary">Work With Us</Link>
        </Reveal>
        <Reveal className="ab-images">
          <div className="ab-image-tall"><img src={image('ro-plant')} alt="" onError={hide} /></div>
          <div className="ab-image-small"><img src={image('drinking-water-treatment')} alt="" onError={hide} /></div>
        </Reveal>
      </section>

      {/* Rotating circles beside mission and vision */}
      <section className="ab-section container ab-split">
        <div className="orbit" aria-hidden="true">
          {circles.map((slug, i) => (
            <span key={slug} style={{ '--i': i }}>
              <img src={image(slug)} alt="" onError={hide} />
            </span>
          ))}
          <strong>Water Bird</strong>
        </div>
        <Reveal>
          <h2>Our Mission</h2>
          <p>To provide dependable water treatment solutions suited to each customer’s needs.</p>
          <h2>Our Vision</h2>
          <p>A future where water is used wisely and treated responsibly.</p>
        </Reveal>
      </section>

      {/* Values */}
      <section className="ab-section ab-values">
        <div className="container">
          <Reveal><h2>Our Values</h2></Reveal>
          {values.map(([title, text]) => (
            <Reveal key={title} className="ab-value">
              <span className="ab-drop" />
              <div>
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Panels that widen on hover */}
      <section className="ab-panels">
        {panels.map(([title, text, slug]) => (
          <Link key={slug} to={`/services/${slug}`}>
            <img src={image(slug)} alt="" onError={hide} />
            <div>
              <h3>{title}</h3>
              <p>{text}</p>
            </div>
          </Link>
        ))}
      </section>

      <CeoMessage />
      <QualityPolicy />
    </>
  )
}

export default About
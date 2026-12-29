// About section for Home and About pages: moving water shapes, text and highlights
// DRAFT TEXT: to be approved by Water Bird
import { Link } from 'react-router-dom'
import services from '../data/services.js'
import './AboutSection.css'

// Short points built from confirmed themes
const highlights = [
  ['Water Treatment', 'Boiler, cooling, drinking, pool and waste water.'],
  ['Plants & Systems', 'Softening, R.O and D.M plants.'],
  ['Quality & Reliability', 'Committed to quality and customer trust.'],
  ['Sustainability', 'Helping save water and protect the environment.'],
]

// Path of a service image in the public folder
const image = (slug) => `${import.meta.env.BASE_URL}images/services/${slug}.jpg`

// Hides a missing image so the blue shape remains
const hide = (e) => { e.currentTarget.style.display = 'none' }

function AboutSection() {
  return (
    <section className="about-block">
      <div className="container about-block-grid">
        {/* Two liquid-shaped pictures and a floating badge */}
        <div className="about-visual">
          <div className="blob blob-big">
            <img src={image('ro-plant')} alt="" onError={hide} />
          </div>
          <div className="blob blob-small">
            <img src={image('drinking-water-treatment')} alt="" onError={hide} />
          </div>
          <div className="about-badge">
            <strong>2007</strong>
            <span>Established</span>
          </div>
        </div>

        <div>
          <p className="about-tag">About Water Bird</p>
          <h2>Water Treatment &amp; Engineering since 2007</h2>
          <p>
            Water Bird is a water treatment and engineering company with {services.length} service
            areas. Our focus is to deliver reliable and sustainable solutions that help industries
            operate efficiently, save water and protect the environment.
          </p>

          <ul className="about-points">
            {highlights.map(([title, text]) => (
              <li key={title}>
                <h3>{title}</h3>
                <span>{text}</span>
              </li>
            ))}
          </ul>

          <Link to="/contact-us" className="btn btn-primary">Discuss Your Requirements</Link>
        </div>
      </div>

      {/* Scrolling strip with all service names, repeated for a seamless loop */}
      <div className="ticker" aria-hidden="true">
        <div>
          {[...services, ...services].map((item, index) => (
            <span key={index}>{item.title}</span>
          ))}
        </div>
      </div>
    </section>
  )
}

export default AboutSection
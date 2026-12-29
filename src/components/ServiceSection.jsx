// Home page service section: image cards that tilt and fill with water on hover
import { Link } from 'react-router-dom'
import services from '../data/services.js'
import './ServiceSection.css'

// Tilts the card towards the mouse
const tilt = (e) => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const card = e.currentTarget
  const box = card.getBoundingClientRect()
  const x = (e.clientX - box.left) / box.width - 0.5 // -0.5 to 0.5
  const y = (e.clientY - box.top) / box.height - 0.5
  card.style.setProperty('--rx', `${y * -8}deg`)
  card.style.setProperty('--ry', `${x * 8}deg`)
}

// Puts the card back when the mouse leaves
const reset = (e) => {
  e.currentTarget.style.setProperty('--rx', '0deg')
  e.currentTarget.style.setProperty('--ry', '0deg')
}

function ServiceSection() {
  return (
    <section id="services" className="svc">
      <div className="container">
        <div className="svc-heading">
          <p>What We Do</p>
          <h2>Our Services</h2>
        </div>

        <div className="svc-grid">
          {services.map((service) => (
            <Link
              key={service.slug}
              to={`/services/${service.slug}`}
              className="svc-card"
              onMouseMove={tilt}
              onMouseLeave={reset}
            >
              {/* Blue background stays if the image is missing */}
              <img
                src={service.image}
                alt=""
                loading="lazy"
                onError={(e) => { e.currentTarget.style.display = 'none' }}
              />
              {/* Water that rises on hover */}
              <span className="svc-water" aria-hidden="true" />

              <div className="svc-content">
                <h3>{service.title}</h3>
                <p>{service.short}</p>
                <span className="svc-link">Explore Service →</span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}

export default ServiceSection
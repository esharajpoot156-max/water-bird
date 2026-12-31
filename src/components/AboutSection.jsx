// About section: a photo expands to full screen while scrolling
import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import './AboutSection.css'

// Change this if you want a different photo
const photo = `${import.meta.env.BASE_URL}images/about.jpg`

function AboutSection() {
  const sectionRef = useRef(null)

  useEffect(() => {
    const section = sectionRef.current
    // Users who prefer less motion see the full photo straight away
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      section.style.setProperty('--p', 1)
      return
    }

    // Saves scroll progress (0 to 1) as a CSS variable
    const update = () => {
      const box = section.getBoundingClientRect()
      const progress = Math.min(Math.max(-box.top / (box.height - window.innerHeight), 0), 1)
      section.style.setProperty('--p', progress)
    }

    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [])

  return (
    <section ref={sectionRef} className="zoom">
      {/* Stays on screen while the page scrolls */}
      <div className="zoom-stage">
        <h2 className="zoom-title">Built around water.</h2>

        <div className="zoom-frame">
          <img src={photo} alt="Reverse osmosis water treatment plant" />
          <div className="zoom-text">
            <p>About Water Bird · Since 2007</p>
            <h3>Water treatment and engineering for efficient, sustainable operations.</h3>
            <Link to="/contact-us" className="btn btn-primary">Discuss Your Requirements →</Link>
          </div>
        </div>
      </div>
    </section>
  )
}

export default AboutSection
// Apple Keynote Pitch-Black Leadership Film Frame
import { useEffect, useRef, useState } from 'react'
import Tilt3D from './Tilt3D.jsx'
import './CeoMessage.css'

function CeoMessage() {
  const ref = useRef(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true)
          obs.disconnect()
        }
      },
      { threshold: 0.2 }
    )
    obs.observe(el)
    return () => obs.disconnect()
  }, [])

  return (
    <section ref={ref} className={`ceo-ap${visible ? ' ceo-ap-visible' : ''}`}>
      <div className="container ceo-ap-grid">
        <Tilt3D className="ceo-ap-frame" maxTilt={5}>
          <img
            src={`${import.meta.env.BASE_URL}images/ceo.jpg`}
            alt="Ch. Rafaqat Ali, Chief Executive Officer of Water Bird"
            onError={(e) => { e.currentTarget.style.display = 'none' }}
          />
        </Tilt3D>

        <div className="ceo-ap-copy">
          <p className="ceo-ap-eyebrow">Leadership</p>
          <blockquote>
            “Reliable and sustainable water treatment helps industries operate efficiently, save water, and protect our shared environment.”
          </blockquote>
          <p className="ceo-ap-sub">
            We value the trust of our customers and remain committed to quality, innovation, and long-term partnership.
          </p>
          <div className="ceo-ap-sig">
            <strong>Ch. Rafaqat Ali</strong>
            <span>Chief Executive Officer · Water Bird</span>
          </div>
        </div>
      </div>
    </section>
  )
}

export default CeoMessage
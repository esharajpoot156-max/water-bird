// CEO message: photo slides in from the left, text from the right
import { useEffect, useRef } from 'react'
import './CeoMessage.css'

function CeoMessage() {
  const photoRef = useRef(null)
  const textRef = useRef(null)

  useEffect(() => {
    // No movement for users who prefer less motion
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const observer = new IntersectionObserver((entries) => {
      entries.filter((entry) => entry.isIntersecting).forEach((entry) => {
        // Photo starts on the left, text on the right
        const from = entry.target === photoRef.current ? '-100px' : '100px'
        entry.target.animate(
          [
            { opacity: 0, transform: `translateX(${from})` },
            { opacity: 1, transform: 'translateX(0)' },
          ],
          { duration: 1000, easing: 'ease-out', fill: 'backwards' },
        )
        observer.unobserve(entry.target) // play once
      })
    }, { threshold: 0.15 })

    observer.observe(photoRef.current)
    observer.observe(textRef.current)
    return () => observer.disconnect()
  }, [])

  return (
    // overflow hidden stops sideways scrolling during the slide
    <section className="section" style={{ overflow: 'hidden' }}>
      <div className="container ceo-message">
        <img
          ref={photoRef}
          src={`${import.meta.env.BASE_URL}images/ceo.jpg`}
          alt="Ch. Rafaqat Ali, Chief Executive Officer of Water Bird"
          onError={(e) => { e.currentTarget.style.display = 'none' }}
        />

        <div ref={textRef}>
          <h2>Message from the CEO</h2>
          <blockquote>
            <p>
              At Water Bird, our focus is to deliver reliable and sustainable water treatment
              solutions that help industries operate efficiently, save water and protect the
              environment.
            </p>
            <p>
              We value the trust of our customers and remain committed to quality, innovation
              and long-term partnership.
            </p>
          </blockquote>
          <p className="ceo-name">
            <strong>Ch. Rafaqat Ali</strong>
            <span>Chief Executive Officer (CEO)</span>
          </p>
        </div>
      </div>
    </section>
  )
}

export default CeoMessage
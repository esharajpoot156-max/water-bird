// Executive Animated CEO Message with replayable GSAP ScrollTrigger choreography
import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import './CeoMessage.css'

gsap.registerPlugin(ScrollTrigger)

const quoteLines = [
  'Reliable and sustainable water treatment',
  'helps industries operate efficiently, save water,',
  'and protect our shared environment.',
]

const pillars = [
  ['01', 'Engineering Quality', 'Built to industrial standards'],
  ['02', 'Customer Trust', 'Long-term plant partnerships'],
  ['03', 'Sustainable Care', 'Responsible water stewardship'],
]

function CeoMessage() {
  const sectionRef = useRef(null)

  useEffect(() => {
    const section = sectionRef.current
    if (!section || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const ctx = gsap.context(() => {
      // Replayable entrance animation when scrolling into view
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: 'top 76%',
          toggleActions: 'play none none reverse',
        },
        defaults: { ease: 'power3.out' },
      })

      tl.from('.ceo-frame-inner', {
        clipPath: 'inset(18% 0% 0% 0% round 14px)',
        opacity: 0,
        y: 34,
        duration: 0.9,
      })
        .from('.ceo-corner', {
          scale: 0.35,
          opacity: 0,
          duration: 0.55,
          stagger: 0.08,
        }, '-=0.58')
        .from('.ceo-year-badge', {
          scale: 0.78,
          opacity: 0,
          y: 18,
          duration: 0.55,
          ease: 'back.out(1.6)',
        }, '-=0.45')
        .from('.ceo-rule-draw', {
          scaleX: 0,
          duration: 0.55,
          transformOrigin: 'left center',
        }, '-=0.72')
        .from('.ceo-eyebrow-text', {
          x: -14,
          opacity: 0,
          duration: 0.45,
        }, '-=0.35')
        .from('.ceo-quotemark', {
          scale: 0.65,
          opacity: 0,
          duration: 0.45,
        }, '-=0.3')
        .from('.ceo-qline-inner', {
          yPercent: 112,
          opacity: 0,
          duration: 0.68,
          stagger: 0.1,
        }, '-=0.28')
        .from('.ceo-sub-text', {
          y: 18,
          opacity: 0,
          duration: 0.55,
        }, '-=0.38')
        .from('.ceo-sig-path', {
          strokeDashoffset: 280,
          duration: 1.05,
          ease: 'power2.inOut',
        }, '-=0.32')
        .from('.ceo-sig-meta', {
          y: 12,
          opacity: 0,
          duration: 0.48,
        }, '-=0.6')
        .from('.ceo-pillar-line', {
          scaleX: 0,
          duration: 0.5,
          stagger: 0.08,
          transformOrigin: 'left center',
        }, '-=0.35')
        .from('.ceo-pillar-body', {
          y: 14,
          opacity: 0,
          duration: 0.45,
          stagger: 0.08,
        }, '-=0.4')

      // Continuous smooth scroll-scrubbed parallax inside portrait frame
      gsap.fromTo(
        '.ceo-portrait-img',
        { yPercent: -5, scale: 1.1 },
        {
          yPercent: 5,
          scale: 1.05,
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.7,
          },
        }
      )
    }, section)

    return () => ctx.revert()
  }, [])

  return (
    <section id="ceo-message" ref={sectionRef} className="ceo-section" aria-label="Message from the CEO">
      <div className="container ceo-layout">
        {/* Left: Executive portrait with rotating ambient ring, parallax & shimmer sweep */}
        <figure className="ceo-media">
          <div className="ceo-frame-wrap">
            <div className="ceo-ambient-ring" aria-hidden="true" />
            <span className="ceo-corner ceo-corner-tl" aria-hidden="true" />
            <span className="ceo-corner ceo-corner-br" aria-hidden="true" />

            <div className="ceo-frame-inner">
              <img
                className="ceo-portrait-img"
                src={`${import.meta.env.BASE_URL}images/ceo.webp`}
                alt="Ch. Rafaqat Ali, Chief Executive Officer of Water Bird"
                // Load only when the visitor gets near the photo
                loading="lazy"
                width="896"
                height="1200"
                onError={(e) => { e.currentTarget.style.display = 'none' }}
              />
              <span className="ceo-sheen" aria-hidden="true" />
            </div>

            <div className="ceo-year-badge" aria-hidden="true">
              <span>Since</span>
              <strong>2007</strong>
            </div>
          </div>

          <figcaption className="ceo-caption">
            <span>Water Bird Engineering</span>
            <strong>Executive Office</strong>
          </figcaption>
        </figure>

        {/* Right: Masked line-by-line leadership statement & animated SVG signature */}
        <div className="ceo-content">
          <p className="ceo-eyebrow">
            <span className="ceo-rule-draw" aria-hidden="true" />
            <span className="ceo-eyebrow-text">Message from Leadership</span>
          </p>

          <span className="ceo-quotemark" aria-hidden="true">“</span>

          <blockquote className="ceo-quote">
            {quoteLines.map((line) => (
              <span key={line} className="ceo-qline-mask">
                <span className="ceo-qline-inner">{line}</span>
              </span>
            ))}
          </blockquote>

          <p className="ceo-sub-text">
            We value the trust of our customers and remain committed to quality, innovation, and long-term partnership.
          </p>

          <div className="ceo-signature-block">
            <svg className="ceo-sig-svg" viewBox="0 0 220 42" fill="none" aria-hidden="true">
              <path
                className="ceo-sig-path"
                d="M8 29 C22 8, 38 6, 40 24 C42 36, 54 16, 68 18 C79 20, 82 28, 96 22 C112 15, 132 10, 148 20 C158 26, 174 21, 212 17"
                stroke="#0077b6"
                strokeWidth="2.3"
                strokeLinecap="round"
                strokeDasharray="280"
                strokeDashoffset="0"
              />
            </svg>
            <div className="ceo-sig-meta">
              <strong>Ch. Rafaqat Ali</strong>
              <span>Chief Executive Officer · Water Bird</span>
            </div>
          </div>

          <div className="ceo-pillars">
            {pillars.map(([num, title, desc]) => (
              <div key={num} className="ceo-pillar">
                <span className="ceo-pillar-line" aria-hidden="true" />
                <div className="ceo-pillar-body">
                  <span className="ceo-pillar-num">{num}</span>
                  <strong>{title}</strong>
                  <small>{desc}</small>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

export default CeoMessage
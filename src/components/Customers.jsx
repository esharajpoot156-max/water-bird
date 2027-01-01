// Curved orbital dome customer showcase — continuous infinite rolling wheel
import { useEffect, useRef, useState } from 'react'
import AnimatedContent from './AnimatedContent.jsx'
import './Customers.css'

const customers = [
  ['al-rehman', 'Al Rehman Developers'], ['big-bird', 'Big Bird'],
  ['penta-square', 'Penta Square'], ['al-khair', 'Al-Khair Group'],
  ['sun-gold', 'Sun Gold'], ['hoest', 'HOEST'],
  ['frp-engineers', 'FRP Engineers'], ['master', 'Master Ballpoint Pen'],
  ['pak-one', 'Pak One Engineers'], ['fbl-group', 'FBL Group'],
  ['steak-studio', 'Steak Studio'], ['cannon-foam', 'Cannon Foam Industries'],
  ['tnic', 'TNIC'], ['tauheed', 'Tauheed'],
  ['shams', 'Shams'], ['gfc-fans', 'GFC Fans'],
  ['super-asia', 'Super Asia'], ['gree', 'GREE'],
  ['electrolux', 'Electrolux'], ['izhar', 'Izhar Group'],
  ['industrad', 'Industrad Group'], ['advanzo', 'Advanzo'],
  ['coca-cola', 'Coca-Cola'], ['ng-appliances', 'NG Appliances'],
  ['mep-solutions', 'MEP Solutions'], ['svaruba', 'SVARUBA'],
  ['api-solutions', 'API Solutions'], ['eggspectation', 'eggspectation'],
  ['royal-palm', 'Royal Palm Golf & Country Club'], ['rizcon', 'Rizcon Engineering'],
  ['sarwar', 'Sarwar'], ['elite', 'Elite'],
]

const TOTAL = customers.length
const AUTO_SPEED = 0.24 // logos per second — smooth continuous roll

function getWheelMetrics(width) {
  if (width <= 520) {
    return {
      radius: 318,
      domeRadius: 298,
      textRadius: 222,
      stepDeg: 27,
      centerY: 128,
      stageHeight: 372,
      maxVisible: 3.3,
    }
  }
  if (width <= 860) {
    return {
      radius: 440,
      domeRadius: 422,
      textRadius: 334,
      stepDeg: 22.5,
      centerY: 158,
      stageHeight: 430,
      maxVisible: 3.6,
    }
  }
  if (width <= 1180) {
    return {
      radius: 560,
      domeRadius: 538,
      textRadius: 438,
      stepDeg: 21,
      centerY: 182,
      stageHeight: 486,
      maxVisible: 4.1,
    }
  }
  return {
    radius: 660,
    domeRadius: 636,
    textRadius: 516,
    stepDeg: 20,
    centerY: 194,
    stageHeight: 512,
    maxVisible: 4.3,
  }
}

function wrapDelta(index, phase) {
  let d = (index - phase) % TOTAL
  if (d > TOTAL / 2) d -= TOTAL
  if (d < -TOTAL / 2) d += TOTAL
  return d
}

function CustomerLogo({ file, name }) {
  const [missing, setMissing] = useState(false)
  if (missing) return <span className="cd-fallback">{name}</span>
  return (
    <img
      src={`${import.meta.env.BASE_URL}images/customers/${file}.png`}
      alt={name}
      draggable={false}
      referrerPolicy="no-referrer"
      onError={() => setMissing(true)}
    />
  )
}

function Customers() {
  const stageRef = useRef(null)
  const cardRefs = useRef([])
  const ringRef = useRef(null)
  const domeRef = useRef(null)
  const phaseRef = useRef(0)
  const targetPhaseRef = useRef(null)
  const hoveredRef = useRef(false)
  const dragRef = useRef({ active: false, startX: 0, startPhase: 0, moved: false })
  const activeIdxRef = useRef(0)
  const metricsRef = useRef(getWheelMetrics(1440))

  const [activeIndex, setActiveIndex] = useState(0)

  const syncGeometry = (width) => {
    const m = getWheelMetrics(width)
    metricsRef.current = m
    const stage = stageRef.current
    if (stage) {
      stage.style.height = `${m.stageHeight}px`
      stage.style.setProperty('--cd-center-y', `${m.centerY}px`)
      stage.style.setProperty('--cd-pivot-y', `${m.centerY + m.radius}px`)
      stage.style.setProperty('--cd-dome-size', `${m.domeRadius * 2}px`)
      stage.style.setProperty('--cd-ring-size', `${m.textRadius * 2.5}px`)
    }
    if (domeRef.current) {
      domeRef.current.style.width = `${m.domeRadius * 2}px`
      domeRef.current.style.height = `${m.domeRadius * 2}px`
      domeRef.current.style.top = `${m.centerY + m.radius - m.domeRadius}px`
    }
  }

  useEffect(() => {
    const stage = stageRef.current
    if (!stage) return

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    syncGeometry(stage.clientWidth || window.innerWidth)

    const onResize = () => syncGeometry(stage.clientWidth || window.innerWidth)
    window.addEventListener('resize', onResize, { passive: true })

    let rafId = 0
    let lastTime = performance.now()
    let inView = false
    // Every .cd-card starts CSS-hidden (visibility: hidden), so initialize flags to 1
    const hiddenFlags = new Uint8Array(TOTAL).fill(1)

    const layoutWheel = (phase) => {
      const m = metricsRef.current
      const centerIdx = ((Math.round(phase) % TOTAL) + TOTAL) % TOTAL
      if (centerIdx !== activeIdxRef.current) {
        activeIdxRef.current = centerIdx
        setActiveIndex(centerIdx)
      }

      if (ringRef.current) {
        const ringDeg = -(phase * m.stepDeg * 0.42) % 360
        ringRef.current.style.transform = `translate(-50%, -50%) rotate(${ringDeg.toFixed(2)}deg)`
      }

      const cards = cardRefs.current
      for (let i = 0; i < TOTAL; i++) {
        const el = cards[i]
        if (!el) continue

        const d = wrapDelta(i, phase)
        const absD = Math.abs(d)

        if (absD > m.maxVisible) {
          if (!hiddenFlags[i]) {
            el.style.opacity = '0'
            el.style.visibility = 'hidden'
            el.style.pointerEvents = 'none'
            hiddenFlags[i] = 1
          }
          continue
        }

        const angleDeg = d * m.stepDeg
        const angleRad = (angleDeg * Math.PI) / 180
        const x = m.radius * Math.sin(angleRad)
        const y = m.radius * (1 - Math.cos(angleRad))

        const scale = 0.78 + 0.40 * Math.exp(-(d * d) * 0.34)
        const rot = angleDeg * 0.86

        const fadeStart = m.maxVisible - 1.05
        const opacity = absD <= fadeStart
          ? 1
          : Math.max(0, 1 - (absD - fadeStart) / 1.05)

        const isCenter = absD < 0.48
        const z = Math.round(60 - absD * 10)

        if (hiddenFlags[i]) {
          el.style.visibility = 'visible'
          el.style.pointerEvents = 'auto'
          hiddenFlags[i] = 0
        }
        el.style.opacity = opacity.toFixed(3)
        el.style.zIndex = String(z)
        el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%) rotate(${rot.toFixed(2)}deg) scale(${scale.toFixed(3)})`
        el.classList.toggle('is-active', isCenter)
      }
    }

    // Paint frame 0 immediately so cards are NEVER blank when the section first appears
    layoutWheel(phaseRef.current)

    const renderFrame = (now) => {
      rafId = 0
      if (!inView || document.hidden) return

      const dt = Math.min((now - lastTime) / 1000, 0.05)
      lastTime = now

      if (dragRef.current.active) {
        // controlled directly by pointer move
      } else if (targetPhaseRef.current !== null) {
        const diff = targetPhaseRef.current - phaseRef.current
        if (Math.abs(diff) < 0.003) {
          phaseRef.current = targetPhaseRef.current
          targetPhaseRef.current = null
        } else {
          phaseRef.current += diff * Math.min(1, dt * 7.5)
        }
      } else if (!reduceMotion && !hoveredRef.current) {
        phaseRef.current += dt * AUTO_SPEED
      }

      layoutWheel(phaseRef.current)
      rafId = requestAnimationFrame(renderFrame)
    }

    const viewObs = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting
        if (inView) {
          lastTime = performance.now()
          layoutWheel(phaseRef.current)
          if (!rafId) rafId = requestAnimationFrame(renderFrame)
        } else if (rafId) {
          cancelAnimationFrame(rafId)
          rafId = 0
        }
      },
      { rootMargin: '260px 0px' },
    )
    viewObs.observe(stage)

    return () => {
      if (rafId) cancelAnimationFrame(rafId)
      viewObs.disconnect()
      window.removeEventListener('resize', onResize)
    }
  }, [])

  const stepBy = (delta) => {
    const base = targetPhaseRef.current ?? Math.round(phaseRef.current)
    targetPhaseRef.current = base + delta
  }

  const focusIndex = (idx) => {
    if (dragRef.current.moved) return
    const delta = wrapDelta(idx, phaseRef.current)
    if (Math.abs(delta) < 0.1) return
    targetPhaseRef.current = phaseRef.current + delta
  }

  const handlePointerDown = (e) => {
    if (e.target.closest('button.cd-arrow')) return
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startPhase: phaseRef.current,
      moved: false,
    }
    targetPhaseRef.current = null
    e.currentTarget.setPointerCapture?.(e.pointerId)
  }

  const handlePointerMove = (e) => {
    if (!dragRef.current.active) return
    const dx = e.clientX - dragRef.current.startX
    if (Math.abs(dx) > 6) dragRef.current.moved = true
    const m = metricsRef.current
    const pxPerStep = Math.max(120, (m.radius * Math.PI * m.stepDeg) / 180)
    phaseRef.current = dragRef.current.startPhase - dx / pxPerStep
  }

  const handlePointerUp = () => {
    if (!dragRef.current.active) return
    const wasMoved = dragRef.current.moved
    dragRef.current.active = false
    if (wasMoved) {
      targetPhaseRef.current = Math.round(phaseRef.current)
      window.setTimeout(() => { dragRef.current.moved = false }, 40)
    }
  }

  // Exact circular path text spanning 360° seamlessly around the dome rim (zero overlap)
  const svgRadius = 478
  const circumference = Math.round(2 * Math.PI * svgRadius)
  const arcText = 'WATER BIRD  •  32+ PARTNERS  •  '

  return (
    <section className="cd-section" aria-label="Our Partners">
      <AnimatedContent variant="blur" direction="up" distance={28} className="container cd-head">
        <h2>Trusted by 32+ leading organizations.</h2>
        <p>
          Industrial plants, hospitals, hospitality groups, and engineering leaders rely on Water Bird across Pakistan.
        </p>
      </AnimatedContent>

      <div
        ref={stageRef}
        className="cd-stage"
        onMouseEnter={() => { hoveredRef.current = true }}
        onMouseLeave={() => { hoveredRef.current = false }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
      >
        {/* Deep-marine curved dome rising from bottom center */}
        <div ref={domeRef} className="cd-dome" aria-hidden="true">
          <div className="cd-dome-rim" />
          <svg
            ref={ringRef}
            className="cd-ring-svg"
            viewBox="-620 -620 1240 1240"
            aria-hidden="true"
          >
            <defs>
              <path
                id="cd-text-circle"
                d={`M 0, -${svgRadius} A ${svgRadius},${svgRadius} 0 1,1 0, ${svgRadius} A ${svgRadius},${svgRadius} 0 1,1 0, -${svgRadius}`}
              />
            </defs>
            <text
              className="cd-ring-text"
              textLength={circumference - 56}
              lengthAdjust="spacing"
            >
              <textPath href="#cd-text-circle" startOffset="0%">
                {arcText.repeat(3).trimEnd()}
              </textPath>
            </text>
          </svg>
        </div>

        {/* Orbital rolling logo cards */}
        <div className="cd-wheel" role="list">
          {customers.map(([file, name], i) => (
            <button
              key={file}
              type="button"
              role="listitem"
              ref={(el) => { cardRefs.current[i] = el }}
              className="cd-card"
              onClick={() => focusIndex(i)}
              aria-label={`Center ${name}`}
            >
              <span className="cd-card-cap" aria-hidden="true" />
              <span className="cd-card-body">
                <CustomerLogo file={file} name={name} />
              </span>
            </button>
          ))}
        </div>

        {/* Quiet active partner label & interactive prev/next controls inside dome */}
        <div className="cd-controls">
          <button
            type="button"
            className="cd-arrow"
            onClick={() => stepBy(-1)}
            aria-label="Previous partner logo"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="15 18 9 12 15 6" />
            </svg>
          </button>

          <div className="cd-active-meta" aria-live="polite">
            <span className="cd-active-name">{customers[activeIndex][1]}</span>
            <span className="cd-active-count">
              {String(activeIndex + 1).padStart(2, '0')} / {TOTAL}
            </span>
          </div>

          <button
            type="button"
            className="cd-arrow"
            onClick={() => stepBy(1)}
            aria-label="Next partner logo"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="9 18 15 12 9 6" />
            </svg>
          </button>
        </div>
      </div>
    </section>
  )
}

export default Customers
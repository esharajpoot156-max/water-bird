// Curved orbital dome customer showcase — rolling logos, yellow counter-ring, click sound & auto-scroll to CEO
import { useEffect, useRef, useState } from 'react'
import AnimatedContent from './AnimatedContent.jsx'
import { playButtonPop, playWaterTick, setSoundEnabled, unlockUiAudio } from '../utils/uiSound.js'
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
const AUTO_SPEED = 0.62 // smooth brisk pace (~1.6s per logo, crisp click rhythm)

// Simple curved round yellow progress arc spanning the visible dome arch (-58° -> +58°)
const YELLOW_R = 434
const YELLOW_HALF_RAD = (58 * Math.PI) / 180
const YELLOW_START_X = (-YELLOW_R * Math.sin(YELLOW_HALF_RAD)).toFixed(1)
const YELLOW_END_X = (YELLOW_R * Math.sin(YELLOW_HALF_RAD)).toFixed(1)
const YELLOW_END_Y = (-YELLOW_R * Math.cos(YELLOW_HALF_RAD)).toFixed(1)
const YELLOW_ARC_LEN = YELLOW_R * (YELLOW_HALF_RAD * 2)
const YELLOW_ARC_PATH = `M ${YELLOW_START_X},${YELLOW_END_Y} A ${YELLOW_R},${YELLOW_R} 0 0,1 ${YELLOW_END_X},${YELLOW_END_Y}`

function getWheelMetrics(width) {
  if (width <= 520) {
    return {
      radius: 318,
      domeRadius: 298,
      stepDeg: 27,
      centerY: 126,
      stageHeight: 406,
      maxVisible: 3.3,
    }
  }
  if (width <= 860) {
    return {
      radius: 440,
      domeRadius: 422,
      stepDeg: 22.5,
      centerY: 158,
      stageHeight: 468,
      maxVisible: 3.6,
    }
  }
  if (width <= 1180) {
    return {
      radius: 560,
      domeRadius: 538,
      stepDeg: 21,
      centerY: 180,
      stageHeight: 518,
      maxVisible: 4.1,
    }
  }
  return {
    radius: 660,
    domeRadius: 636,
    stepDeg: 20,
    centerY: 194,
    stageHeight: 552,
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
  const yellowArcRef = useRef(null)
  const domeRef = useRef(null)
  const progressFillRef = useRef(null)

  const phaseRef = useRef(0)
  const targetPhaseRef = useRef(null)
  const hoveredRef = useRef(false)
  const dragRef = useRef({ active: false, startX: 0, startPhase: 0, moved: false })
  const activeIdxRef = useRef(0)
  const metricsRef = useRef(getWheelMetrics(1440))

  // Sound + auto-scroll tracking refs
  const inViewRef = useRef(false)
  const autoScrolledRef = useRef(false)
  const startPhaseRef = useRef(0)
  const hasEnteredViewRef = useRef(false)

  const [activeIndex, setActiveIndex] = useState(0)
  const [soundOn, setSoundOn] = useState(true)

  useEffect(() => {
    setSoundEnabled(soundOn)
  }, [soundOn])

  // Unlock AudioContext on first keyboard interaction as well
  useEffect(() => {
    const unlock = () => {
      unlockUiAudio()
      window.removeEventListener('keydown', unlock)
    }
    window.addEventListener('keydown', unlock)
    return () => window.removeEventListener('keydown', unlock)
  }, [])

  const syncGeometry = (width) => {
    const m = getWheelMetrics(width)
    metricsRef.current = m
    const stage = stageRef.current
    if (stage) {
      stage.style.height = `${m.stageHeight}px`
      stage.style.setProperty('--cd-center-y', `${m.centerY}px`)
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
    // Every .cd-card starts CSS-hidden (visibility: hidden), so initialize flags to 1
    const hiddenFlags = new Uint8Array(TOTAL).fill(1)

    const scrollToCeo = () => {
      if (autoScrolledRef.current) return
      autoScrolledRef.current = true
      const ceo = document.getElementById('ceo-message')
      if (ceo) {
        ceo.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }
    }

    const layoutWheel = (phase, allowSound) => {
      const m = metricsRef.current
      const centerIdx = ((Math.round(phase) % TOTAL) + TOTAL) % TOTAL

      if (centerIdx !== activeIdxRef.current) {
        activeIdxRef.current = centerIdx
        setActiveIndex(centerIdx)
        if (allowSound && inViewRef.current) {
          playWaterTick()
        }
      }

      // Update progress fraction (0..1 across all 32 logos)
      const progressed = Math.min(Math.max(Math.abs(phase - startPhaseRef.current) / TOTAL, 0), 1)
      // Show a small visible yellow tip right from logo 1 so progress feels immediate
      const arcProgress = Math.max(progressed, 1 / TOTAL)

      if (progressFillRef.current) {
        progressFillRef.current.style.transform = `scaleX(${arcProgress.toFixed(4)})`
      }

      // Simple curved round yellow progress line growing smoothly left -> right across dome
      if (yellowArcRef.current) {
        const dashOffset = YELLOW_ARC_LEN * (1 - arcProgress)
        yellowArcRef.current.style.strokeDashoffset = dashOffset.toFixed(2)
      }

      // Rotate outer cyan text synced with wheel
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

    // Paint frame 0 immediately so cards are never blank
    layoutWheel(phaseRef.current, false)

    const renderFrame = (now) => {
      rafId = 0
      if (!inViewRef.current || document.hidden) return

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

      layoutWheel(phaseRef.current, true)

      // Once all 32 logos have rolled through while viewing, auto-scroll smoothly to CEO section
      if (
        hasEnteredViewRef.current &&
        !autoScrolledRef.current &&
        !dragRef.current.active &&
        !hoveredRef.current &&
        Math.abs(phaseRef.current - startPhaseRef.current) >= TOTAL
      ) {
        scrollToCeo()
      }

      rafId = requestAnimationFrame(renderFrame)
    }

    const viewObs = new IntersectionObserver(
      ([entry]) => {
        inViewRef.current = entry.isIntersecting
        if (entry.isIntersecting) {
          if (!hasEnteredViewRef.current) {
            hasEnteredViewRef.current = true
            startPhaseRef.current = phaseRef.current
          }
          lastTime = performance.now()
          layoutWheel(phaseRef.current, false)
          if (!rafId) rafId = requestAnimationFrame(renderFrame)
        } else if (rafId) {
          cancelAnimationFrame(rafId)
          rafId = 0
        }
      },
      { rootMargin: '80px 0px', threshold: 0.15 },
    )
    viewObs.observe(stage)

    return () => {
      if (rafId) cancelAnimationFrame(rafId)
      viewObs.disconnect()
      window.removeEventListener('resize', onResize)
    }
  }, [])

  const stepBy = (delta) => {
    unlockUiAudio()
    const base = targetPhaseRef.current ?? Math.round(phaseRef.current)
    targetPhaseRef.current = base + delta
  }

  const focusIndex = (idx) => {
    if (dragRef.current.moved) return
    unlockUiAudio()
    const delta = wrapDelta(idx, phaseRef.current)
    if (Math.abs(delta) < 0.1) return
    targetPhaseRef.current = phaseRef.current + delta
  }

  const toggleSound = () => {
    unlockUiAudio()
    setSoundOn((prev) => {
      const next = !prev
      setSoundEnabled(next)
      if (next) playButtonPop()
      return next
    })
  }

  const handlePointerDown = (e) => {
    if (e.target.closest('button.cd-arrow') || e.target.closest('button.cd-sound')) return
    unlockUiAudio()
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

  // Outer cyan arc text (clockwise)
  const svgRadius = 478
  const circumference = Math.round(2 * Math.PI * svgRadius)
  const arcText = 'WATER BIRD  •  32+ PARTNERS  •  '

  return (
    <section id="customers-section" className="cd-section" aria-label="Our Partners">
      <AnimatedContent variant="slide" direction="up" distance={24} className="container cd-head">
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

          {/* Outer cyan curved text ring */}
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

          {/* Simple round yellow progress arc showing how many logos have rolled (1 -> 32) */}
          <svg
            className="cd-ring-svg cd-yellow-svg"
            viewBox="-620 -620 1240 1240"
            aria-hidden="true"
          >
            <path className="cd-yellow-track" d={YELLOW_ARC_PATH} />
            <path
              ref={yellowArcRef}
              className="cd-yellow-progress"
              d={YELLOW_ARC_PATH}
              style={{
                strokeDasharray: YELLOW_ARC_LEN.toFixed(1),
                strokeDashoffset: (YELLOW_ARC_LEN * (1 - 1 / TOTAL)).toFixed(1),
              }}
            />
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

        {/* Bottom controls: Prev / Active Name + Golden Progress / Sound Toggle / Next */}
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
            <span className="cd-progress-track" aria-hidden="true">
              <span ref={progressFillRef} className="cd-progress-fill" />
            </span>
          </div>

          <button
            type="button"
            className={soundOn ? 'cd-sound is-on' : 'cd-sound'}
            onClick={toggleSound}
            aria-label={soundOn ? 'Mute logo click sound' : 'Unmute logo click sound'}
            title={soundOn ? 'Sound on' : 'Sound muted'}
          >
            {soundOn ? (
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
              </svg>
            ) : (
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                <line x1="23" y1="9" x2="17" y2="15" />
                <line x1="17" y1="9" x2="23" y2="15" />
              </svg>
            )}
          </button>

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
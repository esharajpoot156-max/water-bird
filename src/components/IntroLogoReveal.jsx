// Intro logo reveal: ring closes into the swan, swan slides left, name appears letter by letter
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import './IntroLogoReveal.css'

const SWAN_SRC = `${import.meta.env.BASE_URL}images/logo-swan.webp`
const INTRO_HOLD_MS = 2300 // time before the intro starts leaving
const INTRO_EXIT_MS = 500 // time of the slide-up exit

// Brand name split into words, each with its own colour class
const WORDS = [
  { text: 'Water', tone: 'blue' },
  { text: 'Bird', tone: 'green' },
]

function IntroLogoReveal({ onComplete }) {
  const [exiting, setExiting] = useState(false) // slide-up has started
  const nameRef = useRef(null)
  const lockupRef = useRef(null)

  // Keep the latest callback without restarting the timers
  const onCompleteRef = useRef(onComplete)
  onCompleteRef.current = onComplete

  const leave = useCallback(() => setExiting(true), [])

  // Measure the name so the swan can start in the exact centre
  useLayoutEffect(() => {
    const shift = (nameRef.current.offsetWidth + 14) / 2
    lockupRef.current.style.setProperty('--shift', `${shift}px`)
  }, [])

  // Start the hold timer, lock scrolling and listen for skip keys
  useEffect(() => {
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const timer = window.setTimeout(leave, reduceMotion ? 1200 : INTRO_HOLD_MS)

    const onKeyDown = (e) => {
      if (['Escape', 'Enter', ' '].includes(e.key)) leave()
    }
    window.addEventListener('keydown', onKeyDown)

    return () => {
      window.clearTimeout(timer)
      window.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = prevOverflow
    }
  }, [leave])

  // After the exit animation, tell the app to remove the intro
  useEffect(() => {
    if (!exiting) return undefined
    const timer = window.setTimeout(() => onCompleteRef.current?.(), INTRO_EXIT_MS)
    return () => window.clearTimeout(timer)
  }, [exiting])

  let index = 0 // running letter number, used for the delay

  return (
    <div
      className={exiting ? 'wb-intro is-exiting' : 'wb-intro'}
      role="dialog"
      aria-label="Water Bird introduction"
      aria-modal="true"
    >
      <div className="wb-lockup" ref={lockupRef}>
        <div className="wb-mark">
          {/* White disc and coloured arcs that spin and close in */}
          <svg className="wb-ring" viewBox="0 0 200 200" aria-hidden="true">
            <circle className="wb-disc" cx="100" cy="100" r="72" />
            <circle className="wb-arc blue" cx="100" cy="100" r="86" />
            <circle className="wb-arc green" cx="100" cy="100" r="86" />
            <circle className="wb-arc navy" cx="100" cy="100" r="86" />
          </svg>
          <img className="wb-swan" src={SWAN_SRC} alt="" draggable={false} />
        </div>

        {/* Text block laid out like the real logo */}
        <div className="wb-text" ref={nameRef}>
        {/* Name, revealed one letter at a time */}
        <div className="wb-name" aria-label="Water Bird">
          {WORDS.map((word) => (
            <span key={word.text} className={`wb-word ${word.tone}`} aria-hidden="true">
              {[...word.text].map((letter, i) => (
                <span key={i} className="wb-letter" style={{ '--i': index++ }}>
                  {letter}
                </span>
              ))}
            </span>
          ))}
        </div>
          <p className="wb-tagline">Solution Is On Our Behalf</p>
          <p className="wb-subline">Water Treatment &amp; Engineering</p>
        </div>
      </div>

      <button type="button" className="wb-intro-skip" onClick={leave}>
        Skip ›
      </button>
    </div>
  )
}

export default IntroLogoReveal
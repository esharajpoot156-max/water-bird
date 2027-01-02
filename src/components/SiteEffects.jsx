// Animations shared by every page
import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router-dom'
import { playButtonPop, unlockUiAudio } from '../utils/uiSound.js'
import './SiteEffects.css'

// Elements that slide up when they scroll into view
const targets = [
  '.section h2', '.section p', '.svc-heading', '.svc-card',
  '.application-grid li', '.benefit-grid li', '.related-grid a',
  '.side-box', '.contact-form', '.location-info',
].map((item) => `main ${item}`).join(',')

function SiteEffects() {
  const { pathname } = useLocation()
  const barRef = useRef(null)

  // Page fade-in and scroll reveals, restarted on every new page
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    document.querySelector('main')?.animate([{ opacity: 0 }, { opacity: 1 }], 500)

    // Skip elements the About page or AnimatedContent already animates
    const elements = [...document.querySelectorAll(targets)].filter(
      (el) => !el.closest('.reveal') && !el.closest('.ac-wrap'),
    )

    const observer = new IntersectionObserver((entries) => {
      entries
        .filter((entry) => entry.isIntersecting)
        .forEach((entry, index) => {
          const el = entry.target
          el.style.opacity = ''
          el.animate(
            [{ opacity: 0, translate: '0 40px' }, { opacity: 1, translate: '0 0' }],
            { duration: 700, delay: index * 90, easing: 'ease-out', fill: 'backwards' },
          )
          observer.unobserve(el) // animate only once
        })
    })

    elements.forEach((el) => {
      el.style.opacity = '0'
      observer.observe(el)
    })

    // Cleanup: make everything visible again
    return () => {
      observer.disconnect()
      elements.forEach((el) => { el.style.opacity = '' })
    }
  }, [pathname])

  // Progress bar and click ripple
  useEffect(() => {
    const progress = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight
      barRef.current.style.scale = `${max > 0 ? window.scrollY / max : 0} 1`
    }

    const onPointerDown = (e) => {
      unlockUiAudio()

      const target = e.target
      if (
        target instanceof Element &&
        target.closest('button, a.btn, a.header-cta, a.bento-link, .mega-toggle')
      ) {
        playButtonPop()
      }

      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
      const drop = document.createElement('span')
      drop.className = 'click-ripple'
      drop.style.left = `${e.clientX}px`
      drop.style.top = `${e.clientY}px`
      document.body.appendChild(drop)
      drop.addEventListener('animationend', () => drop.remove())
    }

    progress()
    window.addEventListener('scroll', progress, { passive: true })
    window.addEventListener('pointerdown', onPointerDown)
    return () => {
      window.removeEventListener('scroll', progress)
      window.removeEventListener('pointerdown', onPointerDown)
    }
  }, [pathname])

  return <div ref={barRef} className="scroll-bar" aria-hidden="true" />
}

export default SiteEffects
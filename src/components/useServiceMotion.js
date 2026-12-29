// Scroll animations for the service pages (a different one for each section)
import { useEffect } from 'react'

// [which elements, starting look, ending look]
const effects = [
  // Headings are revealed from bottom to top
  ['.sd h2', { clipPath: 'inset(100% 0 0 0)', translate: '0 30px' }, { clipPath: 'inset(0 0 0 0)', translate: '0 0' }],
  // Picture opens like a curtain
  ['.sd-picture', { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }],
  // Application rows slide in from the right
  ['.sd-rows li', { opacity: 0, translate: '80px 0' }, { opacity: 1, translate: '0 0' }],
  // Approach steps drop from above
  ['.sd-steps li', { opacity: 0, translate: '0 -50px' }, { opacity: 1, translate: '0 0' }],
  // Benefit cards flip into place
  ['.sd-benefits li', { opacity: 0, transform: 'perspective(600px) rotateY(90deg)' },
    { opacity: 1, transform: 'perspective(600px) rotateY(0deg)' }],
  // Related cards grow
  ['.sd-cards a', { opacity: 0, scale: '0.7' }, { opacity: 1, scale: '1' }],
  // Final buttons bounce up
  ['.sd-cta .btn', { opacity: 0, translate: '0 40px' }, { opacity: 1, translate: '0 0' }],
]

export default function useServiceMotion(slug) {
  useEffect(() => {
    // No movement for users who prefer less motion
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const observers = effects.map(([selector, from, to]) => {
      const elements = [...document.querySelectorAll(selector)]
      const observer = new IntersectionObserver((entries) => {
        entries.filter((entry) => entry.isIntersecting).forEach((entry, index) => {
          entry.target.style.opacity = ''
          // index gives a one-after-another effect
          entry.target.animate([from, to], {
            duration: 800,
            delay: index * 130,
            easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)',
            fill: 'backwards',
          })
          observer.unobserve(entry.target) // play once
        })
      })
      // The curtain picture uses its parent, because a fully clipped box is never "visible"
      elements.forEach((el) => {
        if (selector !== '.sd-picture' && !selector.endsWith('h2')) el.style.opacity = '0'
        observer.observe(el)
      })
      if (selector === '.sd-picture' || selector.endsWith('h2')) {
        elements.forEach((el) => { el.style.clipPath = '' })
      }
      return observer
    })

    // Parallax: the hero photo moves slower than the page
    const parallax = () => {
      const photo = document.querySelector('.sd-hero > img')
      if (photo) photo.style.translate = `0 ${window.scrollY * 0.3}px`
    }
    window.addEventListener('scroll', parallax, { passive: true })

    return () => {
      observers.forEach((observer) => observer.disconnect())
      window.removeEventListener('scroll', parallax)
    }
  }, [slug])
}
// Lightweight GPU-only scroll-reveal wrapper (no heavy blur repaints, never hides sections)
import { Children, cloneElement, isValidElement, useEffect, useRef, useState } from 'react'
import './AnimatedContent.css'

const DIRECTION_OFFSETS = {
  up: [0, 1],
  down: [0, -1],
  left: [1, 0],
  right: [-1, 0],
}

const WIPE_CLIPS = {
  up: 'inset(100% 0% 0% 0%)',
  down: 'inset(0% 0% 100% 0%)',
  left: 'inset(0% 0% 0% 100%)',
  right: 'inset(0% 100% 0% 0%)',
}

function AnimatedContent({
  children,
  variant = 'slide',
  direction = 'up',
  distance = 28,
  blur = false,
  blurAmount = 6,
  tilt = false,
  wipe = false,
  scale,
  duration = 0.62,
  delay = 0,
  stagger = 0,
  ease = 'cubic-bezier(0.16, 1, 0.3, 1)',
  threshold = 0.04,
  rootMargin = '0px 0px 40px 0px',
  once = true,
  as: Tag = 'div',
  className = '',
  style,
  ...rest
}) {
  const ref = useRef(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return

    if (
      typeof IntersectionObserver === 'undefined' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      setVisible(true)
      return
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true)
          if (once) observer.unobserve(el)
        } else if (!once) {
          setVisible(false)
        }
      },
      { threshold, rootMargin },
    )

    observer.observe(el)

    // Safety fallback: never leave tall blocks invisible after rapid jumps
    const rect = el.getBoundingClientRect()
    if (rect.top < window.innerHeight + 60 && rect.bottom > -60) {
      setVisible(true)
      if (once) observer.unobserve(el)
    }

    return () => observer.disconnect()
  }, [threshold, rootMargin, once])

  const useBlur = blur && blurAmount > 0 && variant !== 'wipe'
  const useTilt = tilt || variant === 'tilt'
  const useZoom = variant === 'zoom'
  const wipeDir = wipe === true ? direction : wipe || (variant === 'wipe' ? direction : null)

  const [dx, dy] = DIRECTION_OFFSETS[direction] || DIRECTION_OFFSETS.up
  const moveX = variant === 'wipe' ? dx * Math.min(distance, 14) : dx * distance
  const moveY = variant === 'wipe' ? dy * Math.min(distance, 14) : dy * distance

  const startScale = scale ?? (useZoom ? 0.94 : useTilt ? 0.98 : 1)
  const rotX = useTilt ? (direction === 'down' ? -7 : 8) : 0
  const rotY = useTilt ? (direction === 'left' ? 7 : direction === 'right' ? -7 : -2.5) : 0

  const motionVars = {
    '--ac-dur': `${duration}s`,
    '--ac-delay': `${delay}s`,
    '--ac-ease': ease,
    '--ac-x': `${moveX}px`,
    '--ac-y': `${moveY}px`,
    '--ac-rx': `${rotX}deg`,
    '--ac-ry': `${rotY}deg`,
    '--ac-scale': String(startScale),
    '--ac-blur': useBlur ? `${Math.min(blurAmount, 6)}px` : '0px',
    '--ac-clip': wipeDir ? WIPE_CLIPS[wipeDir] || WIPE_CLIPS.up : 'none',
  }

  const isStaggered = stagger > 0

  const rootClass = [
    'ac-wrap',
    isStaggered ? 'ac-stagger' : 'ac-single',
    useTilt ? 'ac-has-tilt' : '',
    useBlur ? 'ac-has-blur' : '',
    wipeDir ? 'ac-has-wipe' : '',
    visible ? 'is-visible' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ')

  if (isStaggered) {
    let idx = 0
    const staggeredChildren = Children.map(children, (child) => {
      if (!isValidElement(child)) return child
      const currentIdx = idx++
      const childClass = ['ac-item', child.props.className || ''].filter(Boolean).join(' ')
      const childStyle = {
        ...child.props.style,
        '--ac-item-delay': `${(delay + currentIdx * stagger).toFixed(3)}s`,
      }
      return cloneElement(child, { className: childClass, style: childStyle })
    })

    return (
      <Tag ref={ref} className={rootClass} style={{ ...motionVars, ...style }} {...rest}>
        {staggeredChildren}
      </Tag>
    )
  }

  return (
    <Tag ref={ref} className={rootClass} style={{ ...motionVars, ...style }} {...rest}>
      {children}
    </Tag>
  )
}

export default AnimatedContent

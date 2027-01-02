// Water Bird Fanned Multi-Object 3D Industrial Equipment Carousel Hero
// All 7 separate CAD-style water treatment machines appear together in a 3D depth arc
// (inspired by the Jolt showcase) and smoothly orbit one by one into the front-center spotlight.
import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import * as THREE from 'three'
import { FiArrowLeft, FiArrowRight, FiPause, FiPlay } from 'react-icons/fi'
import {
  buildEquipmentHeroScene,
  createWaterEnvMap,
  EQUIPMENT_CATALOG,
} from '../three/waterHero3D.js'
import { afterDraw, detectSoftwareGl, disposeSceneTree } from '../three/waterUtils.js'
import './WaterHero.css'

gsap.registerPlugin(ScrollTrigger)

const AUTO_DWELL_MS = 4600
const TOTAL = EQUIPMENT_CATALOG.length

function WaterHero() {
  const heroRef = useRef(null)
  const canvasWrapRef = useRef(null)
  const controllerRef = useRef(null)

  const [activeIndex, setActiveIndex] = useState(0)
  const [isPlaying, setIsPlaying] = useState(() =>
    typeof window !== 'undefined'
      ? !window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : true
  )
  const [contextLost, setContextLost] = useState(false)
  const [sceneReady, setSceneReady] = useState(false) // hides the loader

  const activeItem = EQUIPMENT_CATALOG[activeIndex]

  const isPlayingRef = useRef(isPlaying)
  useEffect(() => {
    isPlayingRef.current = isPlaying
    controllerRef.current?.setPlaying(isPlaying)
  }, [isPlaying])

  const handleSelect = useCallback((idx) => {
    const wrapped = ((idx % TOTAL) + TOTAL) % TOTAL
    controllerRef.current?.goTo(wrapped)
  }, [])

  const handlePrev = useCallback(() => {
    controllerRef.current?.step(-1)
  }, [])

  const handleNext = useCallback(() => {
    controllerRef.current?.step(1)
  }, [])

  const handleTogglePlay = useCallback(() => {
    setIsPlaying((prev) => !prev)
  }, [])

  const handleExploreServices = useCallback((e) => {
    const target = document.getElementById('services')
    if (!target) return
    e.preventDefault()
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced || !controllerRef.current?.zoomPulse) {
      target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' })
      return
    }
    controllerRef.current.zoomPulse(() => {
      target.scrollIntoView({ behavior: 'smooth' })
    })
  }, [])

  // Desktop-only scroll parallax for the text (the entrance animation is in the CSS)
  useEffect(() => {
    const hero = heroRef.current
    if (!hero || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const mm = gsap.matchMedia()
    const ctx = gsap.context(() => {
      mm.add('(min-width: 961px)', () => {
        gsap.to('.wb-copy-inner', {
          y: -48,
          ease: 'none',
          scrollTrigger: {
            trigger: hero,
            start: 'top top',
            end: 'bottom top',
            scrub: 0.6,
          },
        })
      })
    }, hero)

    return () => {
      mm.revert()
      ctx.revert()
    }
  }, [])

  // Real-time Three.js WebGL fanned 7-object orbital carousel loop
  useEffect(() => {
    const container = canvasWrapRef.current
    if (!container) return

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const isSoftwareGl = detectSoftwareGl()
    const isCompact =
      window.innerWidth < 960 ||
      (typeof navigator !== 'undefined' &&
        typeof navigator.hardwareConcurrency === 'number' &&
        navigator.hardwareConcurrency <= 4)

    let renderer
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: false,
        powerPreference: 'high-performance',
      })
      renderer.outputColorSpace = THREE.SRGBColorSpace
      renderer.toneMapping = THREE.ACESFilmicToneMapping
      renderer.toneMappingExposure = 1.08
      renderer.shadowMap.enabled = !isSoftwareGl
      renderer.shadowMap.type = THREE.PCFSoftShadowMap
      renderer.setPixelRatio(
        isSoftwareGl
          ? 1
          : isCompact
            ? Math.min(window.devicePixelRatio || 1, 1.25)
            : Math.min(window.devicePixelRatio || 1, 1.5),
      )
      container.appendChild(renderer.domElement)
    } catch (err) {
      console.error('WebGL initialization failed:', err)
      setSceneReady(true) // no 3D on this device, so no endless spinner
      return
    }

    const onContextLost = (e) => {
      e.preventDefault()
      setContextLost(true)
    }
    const onContextRestored = () => setContextLost(false)
    renderer.domElement.addEventListener('webglcontextlost', onContextLost)
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored)

    const scene = new THREE.Scene()
    scene.background = new THREE.Color('#ebf4fb')
    scene.fog = new THREE.Fog('#e3f0f9', 17, 36)
    const envTex = createWaterEnvMap(renderer)
    scene.environment = envTex

    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 80)
    const camState = { baseZ: 11.8, baseY: 2.1, lookY: 1.5, dollyOffset: 0 }
    camera.position.set(0, camState.baseY, camState.baseZ)

    // Balanced 3-point warm/cool studio lighting rig
    const hemi = new THREE.HemisphereLight('#ffffff', '#6d9ec2', 1.15)
    scene.add(hemi)

    const keyLight = new THREE.DirectionalLight('#fffaf2', 2.15)
    keyLight.position.set(7.5, 11, 8.5)
    if (!isSoftwareGl) {
      keyLight.castShadow = true
      keyLight.shadow.mapSize.set(1024, 1024)
      keyLight.shadow.camera.near = 2
      keyLight.shadow.camera.far = 30
      keyLight.shadow.camera.left = -8
      keyLight.shadow.camera.right = 8
      keyLight.shadow.camera.top = 7
      keyLight.shadow.camera.bottom = -4
      keyLight.shadow.bias = -0.0005
      keyLight.shadow.normalBias = 0.025
    }
    scene.add(keyLight)

    const fillLight = new THREE.DirectionalLight('#c4e8ff', 1.2)
    fillLight.position.set(-8, 4.5, 5.5)
    scene.add(fillLight)

    const rimLight = new THREE.DirectionalLight('#48cae4', 1.35)
    rimLight.position.set(-1.5, 5.8, -8.5)
    scene.add(rimLight)

    const maxAnisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy?.() || 1)
    const { sceneRoot, backdrop, stageGroup, orbitGuide, slots, dust } =
      buildEquipmentHeroScene({ isSoftwareGl, isCompact, maxAnisotropy })
    scene.add(sceneRoot)

    if (!isSoftwareGl && typeof renderer.compile === 'function') {
      renderer.compile(scene, camera)
    }

    // Fanned 7-object orbital carousel state (zero GC allocations in tick)
    const carousel = { phase: 0 }
    let currentIdx = 0
    let activeSpinY = 0
    let userDragOffset = 0
    let dragging = false
    let dragMoved = false
    let dragStartX = 0
    let dragLastX = 0
    let orbitTween = null
    let isOrbiting = false
    let dwellAccumMs = 0

    // Reusable raycaster for clicking left/right flanking 3D models directly
    const raycaster = new THREE.Raycaster()
    const rayNdc = new THREE.Vector2()
    const pickTargets = slots.map((s) => s.model)

    // Responsive framing so fanned trio dominates the right side on desktop & centers inside its dedicated mobile stage
    const applySize = () => {
      const w = container.clientWidth || window.innerWidth || 1280
      const h = container.clientHeight || window.innerHeight || 720
      renderer.setSize(w, h, false)
      camera.aspect = w / h

      const isDesktop = (window.innerWidth || w) >= 961
      if (isDesktop) {
        camState.baseZ = w >= 1280 ? 11.8 : 12.8
        camState.baseY = 2.08
        camState.lookY = 1.48
        const viewH = 2 * camState.baseZ * Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5))
        const viewW = viewH * camera.aspect
        const shiftX = Math.min(2.55, Math.max(1.85, viewW * 0.2))
        stageGroup.position.set(shiftX, -0.04, 0)
        stageGroup.scale.setScalar(w >= 1280 ? 0.98 : 0.88)
      } else {
        const aspect = w / Math.max(h, 1)
        camState.baseZ = aspect < 1.25 ? 9.6 : aspect < 1.65 ? 8.8 : 8.2
        camState.baseY = 1.88
        camState.lookY = 1.36
        stageGroup.position.set(0, -0.04, 0)
        stageGroup.scale.setScalar(w < 420 ? 0.88 : w < 640 ? 0.94 : 0.98)
      }

      const dist = camState.baseZ - backdrop.position.z
      const bgViewH = 2 * dist * Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5))
      const bgViewW = bgViewH * camera.aspect
      backdrop.scale.set((bgViewW * 1.28) / 46, (bgViewH * 1.28) / 26, 1)
      backdrop.position.y = camState.lookY

      camera.updateProjectionMatrix()
    }

    applySize()
    const resizeObserver = new ResizeObserver(applySize)
    resizeObserver.observe(container)

    // Smoothly orbit all 7 machines so the target equipment slides front-center via shortest arc
    const goTo = (nextIdx) => {
      const target = ((nextIdx % TOTAL) + TOTAL) % TOTAL
      if (target === currentIdx && !isOrbiting) return

      // Shortest signed step delta around the 7-slot circle
      let delta = target - currentIdx
      if (delta > TOTAL / 2) delta -= TOTAL
      if (delta < -TOTAL / 2) delta += TOTAL

      const targetPhase = Math.round(carousel.phase) + delta
      currentIdx = target
      setActiveIndex(target)
      dwellAccumMs = 0
      userDragOffset = 0
      activeSpinY = 0

      if (orbitTween) orbitTween.kill()

      if (reducedMotion) {
        carousel.phase = targetPhase
        isOrbiting = false
        return
      }

      isOrbiting = true
      orbitTween = gsap.timeline({
        onComplete: () => {
          isOrbiting = false
          orbitTween = null
          // Keep phase numerically small over long sessions
          carousel.phase = ((carousel.phase % TOTAL) + TOTAL) % TOTAL
        },
      })
      orbitTween.to(
        carousel,
        {
          phase: targetPhase,
          duration: Math.min(1.25, 0.88 + Math.abs(delta) * 0.14),
          ease: 'power3.inOut',
        },
        0
      )
      // Subtle studio camera push during rotation handoff
      orbitTween.to(
        camState,
        { dollyOffset: -0.45, duration: 0.45, ease: 'power2.inOut' },
        0
      )
      orbitTween.to(
        camState,
        { dollyOffset: 0, duration: 0.65, ease: 'power3.out' },
        0.45
      )
    }

    controllerRef.current = {
      goTo,
      step: (delta) => goTo(currentIdx + delta),
      setPlaying: (playing) => {
        if (playing) dwellAccumMs = 0
      },
      zoomPulse: (onDone) => {
        if (orbitTween) orbitTween.kill()
        orbitTween = gsap.timeline({
          onComplete: () => {
            orbitTween = null
            camState.dollyOffset = 0
          },
        })
        orbitTween.to(camState, { dollyOffset: -4.2, duration: 0.48, ease: 'power3.inOut' }, 0)
        orbitTween.call(() => { if (onDone) onDone() }, null, 0.38)
        orbitTween.to(camState, { dollyOffset: 0, duration: 0.62, ease: 'power3.out' }, 0.78)
      },
    }

    // Entrance sweep: fan the entire carousel out gracefully on first load
    if (!reducedMotion) {
      gsap.from(stageGroup.scale, {
        x: stageGroup.scale.x * 0.84,
        y: stageGroup.scale.y * 0.84,
        z: stageGroup.scale.z * 0.84,
        duration: 1.05,
        ease: 'power3.out',
      })
    }

    // Pointer parallax, drag-to-spin front machine & click flanking 3D models to focus
    const pointer = { x: 0, y: 0, tx: 0, ty: 0 }
    const onPointerMove = (e) => {
      const rect = container.getBoundingClientRect()
      const nx = ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1
      const ny = 1 - ((e.clientY - rect.top) / Math.max(rect.height, 1)) * 2
      pointer.tx = THREE.MathUtils.clamp(nx, -1.2, 1.2)
      pointer.ty = THREE.MathUtils.clamp(ny, -1.2, 1.2)

      if (dragging) {
        const dx = e.clientX - dragLastX
        if (Math.abs(e.clientX - dragStartX) > 6) dragMoved = true
        dragLastX = e.clientX
        userDragOffset += dx * 0.0085
      }
    }
    const onPointerDown = (e) => {
      dragging = true
      dragMoved = false
      dragStartX = e.clientX
      dragLastX = e.clientX
      container.classList.add('is-dragging')
    }
    const onPointerUp = (e) => {
      const wasClick = dragging && !dragMoved
      dragging = false
      container.classList.remove('is-dragging')

      if (wasClick) {
        const rect = container.getBoundingClientRect()
        rayNdc.set(
          ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1,
          1 - ((e.clientY - rect.top) / Math.max(rect.height, 1)) * 2
        )
        raycaster.setFromCamera(rayNdc, camera)
        const hits = raycaster.intersectObjects(pickTargets, true)
        if (hits.length > 0) {
          const hitIdx = hits[0].object.userData.equipmentIndex
          if (typeof hitIdx === 'number' && hitIdx !== currentIdx) {
            goTo(hitIdx)
          }
        }
      }
    }
    const onPointerLeave = () => {
      pointer.tx = 0
      pointer.ty = 0
      dragging = false
      container.classList.remove('is-dragging')
    }

    window.addEventListener('pointermove', onPointerMove, { passive: true })
    window.addEventListener('pointerup', onPointerUp)
    window.addEventListener('pointerleave', onPointerLeave)
    container.addEventListener('pointerdown', onPointerDown)

    let frameId = 0
    const timers = new Set()
    const registerTimer = (id) => {
      timers.add(id)
      return id
    }
    let disposed = false
    let lastTime = performance.now()
    let elapsed = 0

    // Place every one of the 7 machines along the fanned 3D depth ellipse based on current carousel.phase
    const updateCarouselLayout = (dt) => {
      if (isPlayingRef.current && !isOrbiting && !dragging && !reducedMotion) {
        activeSpinY += dt * 0.42
      }

      for (let i = 0; i < slots.length; i++) {
        const item = slots[i]
        // Shortest wrapped slot distance from active front center (-3.5 .. +3.5)
        const raw = i - carousel.phase
        const d = ((((raw + TOTAL * 0.5) % TOTAL) + TOTAL) % TOTAL) - TOTAL * 0.5
        const absD = Math.abs(d)
        const theta = (d * Math.PI * 2) / TOTAL

        // Smooth front-focus bell curve (1.0 at center, ~0.32 at ±1 flanks, ~0.01 in back)
        const heroFocus = Math.exp(-absD * absD * 1.15)
        const frontness = (Math.cos(theta) + 1) * 0.5

        // Wide fanned ellipse matching Jolt's crisp left-flank / center-hero / right-flank framing
        const x = Math.sin(theta) * 3.1
        const z = (Math.cos(theta) - 1) * 3.15 + 0.92
        const scale = 0.28 + 0.35 * frontness + 0.42 * heroFocus
        const floatY = reducedMotion ? 0 : Math.sin(elapsed * 0.9 + i * 1.15) * 0.045
        const y = (1 - heroFocus) * 0.28 + floatY

        item.slot.position.set(x, y, z)
        item.slot.scale.setScalar(scale)

        // Subtle Jolt-inspired inward tilt on left/right flanking units, poised hero center angle
        const tiltZ = -Math.sin(theta) * 0.095 + heroFocus * -0.025
        item.slot.rotation.z = tiltZ

        // Active center machine smoothly rotates continuously around its vertical Y axis to reveal all sides;
        // flanking/background machines hold a crisp 3/4 showcase silhouette while gently breathing
        const yawCenter = item.baseRotY + activeSpinY + userDragOffset + pointer.x * 0.18
        const yawFlank =
          item.baseRotY - Math.sin(theta) * 0.38 + (reducedMotion ? 0 : Math.sin(elapsed * 0.55 + i) * 0.1)
        item.model.rotation.y = THREE.MathUtils.lerp(yawFlank, yawCenter, heroFocus)

        // Per-machine grounded radial shadow tracking X/Z depth and scale
        item.shadow.position.set(x, 0.006, z)
        item.shadow.scale.setScalar(scale * (1.02 - floatY * 0.3))
        item.shadow.material.opacity = 0.08 + 0.28 * heroFocus + 0.08 * frontness
      }

      // Gently turn the floor orbital azimuth guide along with carousel rotation
      orbitGuide.rotation.y = -carousel.phase * ((Math.PI * 2) / TOTAL) * 0.4
    }

    // Set initial layout immediately before first frame
    updateCarouselLayout(0)

    const tick = () => {
      if (disposed) return

      const now = performance.now()
      const dt = Math.min((now - lastTime) / 1000, 0.08)
      lastTime = now

      // Skip all 3D math, buffer uploads, and draw calls when offscreen or hidden
      if (document.hidden || window.scrollY >= window.innerHeight * 1.3) {
        if (isSoftwareGl) {
          afterDraw(renderer, tick, registerTimer)
        } else {
          frameId = requestAnimationFrame(tick)
        }
        return
      }

      if (!reducedMotion) {
        elapsed += dt
        pointer.x = THREE.MathUtils.damp(pointer.x, pointer.tx, 4.0, dt)
        pointer.y = THREE.MathUtils.damp(pointer.y, pointer.ty, 4.0, dt)
      }

      // Auto-advance carousel one by one so each equipment rotates into front spotlight
      if (isPlayingRef.current && !isOrbiting && !dragging && !reducedMotion && !document.hidden) {
        dwellAccumMs += dt * 1000
        if (dwellAccumMs >= AUTO_DWELL_MS) {
          goTo(currentIdx + 1)
        }
      }

      updateCarouselLayout(dt)

      // Live internal animated mechanisms (e.g. cooling tower 6-blade axial fan rotor)
      if (!reducedMotion) {
        for (const item of slots) {
          const parts = item.model.userData.animatedParts
          if (!parts) continue
          for (const part of parts) {
            if (part.type === 'spinY') {
              part.obj.rotation.y += dt * part.speed
            }
          }
        }

        // Subtle studio air depth specks
        const arr = dust.points.geometry.attributes.position.array
        const { base, seed } = dust
        for (let i = 0; i < seed.length; i++) {
          const i3 = i * 3
          const yShift = base[i3 + 1] + elapsed * 0.14
          arr[i3 + 1] = ((yShift % 4.0) + 4.0) % 4.0 + 0.18
          arr[i3] = base[i3] + Math.sin(elapsed * 0.45 + seed[i]) * 0.18
        }
        dust.points.geometry.attributes.position.needsUpdate = true
      }

      // Subtle scroll parallax + mouse-driven camera depth
      const scrollP = Math.min(window.scrollY / Math.max(window.innerHeight, 1), 1.1)
      camera.position.x = pointer.x * 0.42
      camera.position.y = camState.baseY + pointer.y * 0.22 + scrollP * 0.55
      camera.position.z = camState.baseZ + camState.dollyOffset
      camera.lookAt(0, camState.lookY, 0)

      if (!document.hidden && window.scrollY < window.innerHeight * 1.4) {
        renderer.render(scene, camera)
      }

      if (isSoftwareGl) {
        afterDraw(renderer, tick, registerTimer)
      } else {
        frameId = requestAnimationFrame(tick)
      }
    }

    if (isSoftwareGl) {
      renderer.render(scene, camera)
      afterDraw(renderer, tick, registerTimer)
    } else {
      frameId = requestAnimationFrame(tick)
    }

    // Two frames later the first picture is on screen, so hide the loader
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        if (!disposed) setSceneReady(true)
      })
    })

    return () => {
      disposed = true
      cancelAnimationFrame(frameId)
      timers.forEach((id) => clearTimeout(id))
      timers.clear()
      if (orbitTween) orbitTween.kill()
      controllerRef.current = null
      resizeObserver.disconnect()
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerup', onPointerUp)
      window.removeEventListener('pointerleave', onPointerLeave)
      container.removeEventListener('pointerdown', onPointerDown)
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost)
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored)
      disposeSceneTree(scene)
      envTex.dispose()
      renderer.dispose()
      renderer.domElement.remove()
    }
  }, [])

  return (
    <section ref={heroRef} className="wb-hero" aria-label="Water Bird hero">
      {/* Full-bleed live Three.js WebGL fanned multi-object showcase canvas */}
      <div
        ref={canvasWrapRef}
        className="wb-canvas-full"
        role="img"
        aria-label={`Interactive 3D showcase carousel of 7 water treatment systems, featuring ${activeItem.name}`}
      />

      {/* Spinner shown until the 3D scene is ready */}
      {!sceneReady && (
        <div className="wb-loader" role="status">
          <span className="wb-loader-ring" aria-hidden="true" />
          Loading 3D view…
        </div>
      )}

      {contextLost && (
        <div className="wb-webgl-notice" role="status">
          3D graphics context paused. Refresh the page if display does not resume.
        </div>
      )}

      <div className="container wb-hero-layout">
        <div className="wb-copy">
          <div className="wb-copy-inner">
            <p className="wb-eyebrow">WATER TREATMENT &amp; ENGINEERING</p>

            <h1 className="wb-heading">
              <span className="wb-heading-mask">
                <span className="wb-heading-line">Pure Water.</span>
              </span>
              <span className="wb-heading-mask">
                <span className="wb-heading-line wb-heading-accent">Smarter Solutions.</span>
              </span>
            </h1>

            <p className="wb-sub">
              Delivering reliable and sustainable water treatment solutions for industrial and commercial needs.
            </p>

            <div className="wb-actions">
              <a href="#services" className="btn wb-btn-primary" onClick={handleExploreServices}>
                Explore Our Services
              </a>
              <Link to="/contact-us" className="btn wb-btn-secondary">
                Contact Us
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom showcase control bar matching Jolt's clean horizontal selector rhythm */}
      <div className="container wb-showcase-hud-wrap">
        <div className="wb-showcase-hud" aria-label="3D equipment carousel controls">
          <div className="wb-hud-meta">
            <div className="wb-hud-title-row">
              <span className="wb-hud-name">{activeItem.name}</span>
              <span className="wb-hud-count" aria-live="polite">
                {activeItem.index} / 0{TOTAL}
              </span>
            </div>
            <p className="wb-hud-sub">{activeItem.subtitle}</p>
          </div>

          <div className="wb-hud-controls-row">
            <div className="wb-hud-buttons" role="group" aria-label="Playback controls">
              <button
                type="button"
                className="wb-hud-btn"
                onClick={handlePrev}
                aria-label="Previous equipment"
              >
                <FiArrowLeft size={15} />
              </button>
              <button
                type="button"
                className="wb-hud-btn wb-hud-btn-play"
                onClick={handleTogglePlay}
                aria-label={isPlaying ? 'Pause carousel' : 'Resume carousel'}
              >
                {isPlaying ? <FiPause size={14} /> : <FiPlay size={14} />}
              </button>
              <button
                type="button"
                className="wb-hud-btn"
                onClick={handleNext}
                aria-label="Next equipment"
              >
                <FiArrowRight size={15} />
              </button>
            </div>

            <div className="wb-hud-selector" role="tablist" aria-label="Select equipment system">
              {EQUIPMENT_CATALOG.map((item, idx) => {
                const active = idx === activeIndex
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    aria-label={`Show ${item.name}`}
                    title={item.name}
                    className={`wb-hud-chip${active ? ' is-active' : ''}`}
                    onClick={() => handleSelect(idx)}
                  >
                    {item.index}
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default WaterHero
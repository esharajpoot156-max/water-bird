// Scroll-driven pinned 3D Industrial Equipment Services Showcase
// Inspired by the Frova scroll-scrubbed showcase, adapted to Water Bird's 10 treatment systems.
import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import * as THREE from 'three'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import services from '../data/services.js'
import { SERVICE_3D_META, buildServiceShowcaseScene, createServiceEnvMap } from '../three/serviceEquipment.js'
import { afterDraw, detectSoftwareGl, disposeSceneTree } from '../three/waterUtils.js'
import './ServiceSection.css'

gsap.registerPlugin(ScrollTrigger)

const SLUGS = services.map((s) => s.slug)
const TOTAL = services.length
const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v)
const smoothstep = (edge0, edge1, x) => {
  const t = clamp01((x - edge0) / (edge1 - edge0))
  return t * t * (3 - 2 * t)
}

function ServiceSection() {
  const navigate = useNavigate()
  const trackRef = useRef(null)
  const stickyRef = useRef(null)
  const canvasWrapRef = useRef(null)
  const progressBarRef = useRef(null)
  const watermarkRef = useRef(null)
  const cueRef = useRef(null)
  const zoomVeilRef = useRef(null)
  const triggerZoomRef = useRef(null)

  const [activeIdx, setActiveIdx] = useState(0)
  const [webglFailed, setWebglFailed] = useState(false)
  const activeIdxRef = useRef(0)

  const handleExploreClick = useCallback((e, idx) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return
    e.preventDefault()
    if (triggerZoomRef.current) {
      triggerZoomRef.current(idx)
    } else {
      navigate(`/services/${services[idx].slug}`)
    }
  }, [navigate])

  const jumpToService = useCallback((idx) => {
    const track = trackRef.current
    if (!track) return
    const rect = track.getBoundingClientRect()
    const trackTop = rect.top + window.scrollY
    const scrollable = Math.max(0, track.offsetHeight - window.innerHeight)
    const targetY = trackTop + (clamp01(idx / Math.max(1, TOTAL - 1)) * scrollable)
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    window.scrollTo({ top: targetY, behavior: reduced ? 'auto' : 'smooth' })
  }, [])

  const onStepKeyDown = useCallback((e) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
      e.preventDefault()
      jumpToService(Math.min(TOTAL - 1, activeIdxRef.current + 1))
    } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
      e.preventDefault()
      jumpToService(Math.max(0, activeIdxRef.current - 1))
    }
  }, [jumpToService])

  useEffect(() => {
    const track = trackRef.current
    const sticky = stickyRef.current
    const host = canvasWrapRef.current
    if (!track || !sticky || !host) return

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const isSoftwareGl = detectSoftwareGl()
    const isCompact = window.innerWidth <= 960

    // Scroll & interaction state (kept out of React state for zero per-frame re-renders)
    const scrollState = {
      targetProgress: 0,
      progress: 0,
      velocity: 0,
      dragRotY: 0,
      dragTargetY: 0,
      dragging: false,
      dragMoved: false,
      downX: 0,
      downY: 0,
      lastPointerX: 0,
      pointerX: 0,
      pointerY: 0,
      inView: true,
      contextLost: false,
    }

    const zoomState = {
      active: false,
      slug: null,
      slotIdx: 0,
      startMs: 0,
      durationMs: 760,
      navigated: false,
      startCamX: 0,
      startCamY: 0,
      startCamZ: 9.4,
      startScale: 1,
      startRotY: 0,
      startPosX: 0,
      startPosY: 0,
      startPosZ: 0,
    }

    const syncActiveDom = (progress) => {
      const storyPos = progress * (TOTAL - 1)
      const nearest = Math.round(storyPos)
      const idx = Math.max(0, Math.min(TOTAL - 1, nearest))
      if (idx !== activeIdxRef.current) {
        activeIdxRef.current = idx
        setActiveIdx(idx)
      }
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${progress.toFixed(4)})`
      }
      if (cueRef.current) {
        const cueOpacity = clamp01(1 - progress * 14)
        cueRef.current.style.opacity = cueOpacity.toFixed(3)
        cueRef.current.style.pointerEvents = cueOpacity > 0.2 ? 'auto' : 'none'
      }
      if (watermarkRef.current) {
        const localFrac = storyPos - idx
        const shiftX = (-localFrac * 110).toFixed(1)
        const shiftY = (localFrac * -18).toFixed(1)
        watermarkRef.current.style.transform = `translate3d(${shiftX}px, ${shiftY}px, 0)`
      }
    }

    let autoScrollTimer = 0
    let autoScrolledNext = false

    // GSAP ScrollTrigger scrub tied directly to scroll progress (seamless forward + reverse)
    const st = ScrollTrigger.create({
      trigger: track,
      start: 'top top',
      end: 'bottom bottom',
      scrub: reducedMotion ? false : 0.65,
      invalidateOnRefresh: true,
      onUpdate(self) {
        scrollState.targetProgress = self.progress
        if (reducedMotion) {
          scrollState.progress = self.progress
          syncActiveDom(self.progress)
        }

        // Smoothly glide to Customers once visitor finishes Service 10 scrolling downward
        if (self.progress >= 0.992 && self.direction > 0 && !autoScrolledNext) {
          if (!autoScrollTimer) {
            autoScrollTimer = window.setTimeout(() => {
              autoScrollTimer = 0
              if (autoScrolledNext || scrollState.targetProgress < 0.97) return
              autoScrolledNext = true
              const nextSec = document.getElementById('customers-section')
              if (nextSec) {
                nextSec.scrollIntoView({ behavior: 'smooth', block: 'start' })
              }
            }, 480)
          }
        } else if (self.progress < 0.94) {
          if (autoScrollTimer) {
            window.clearTimeout(autoScrollTimer)
            autoScrollTimer = 0
          }
          if (self.progress < 0.72) {
            autoScrolledNext = false
          }
        }
      },
    })

    // Sync initial progress if page loads mid-scroll (e.g. #services anchor or reload)
    scrollState.targetProgress = st.progress
    scrollState.progress = st.progress
    syncActiveDom(st.progress)

    // Three.js WebGL initialization
    let renderer
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      })
    } catch {
      setWebglFailed(true)
      return () => {
        st.kill()
      }
    }

    const dprCap = isSoftwareGl
      ? 1
      : isCompact
        ? Math.min(window.devicePixelRatio || 1, 1.25)
        : Math.min(window.devicePixelRatio || 1, 1.5)
    renderer.setPixelRatio(dprCap)
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.08
    renderer.shadowMap.enabled = !isSoftwareGl
    renderer.shadowMap.type = THREE.PCFSoftShadowMap

    const canvas = renderer.domElement
    canvas.className = 'svs-webgl-canvas'
    canvas.setAttribute('aria-hidden', 'true')
    host.appendChild(canvas)

    const scene = new THREE.Scene()
    const envTex = createServiceEnvMap(renderer)
    scene.environment = envTex

    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 60)
    const baseCamZ = isCompact ? 11.4 : 9.4
    const baseCamY = isCompact ? 2.55 : 2.65
    camera.position.set(0, baseCamY, baseCamZ)

    // Studio three-point + ocean-cyan lighting rig
    const hemi = new THREE.HemisphereLight('#bfe9ff', '#07243f', 0.92)
    scene.add(hemi)

    const keyLight = new THREE.DirectionalLight('#f8fcff', 2.45)
    keyLight.position.set(6.5, 9.5, 7.2)
    if (!isSoftwareGl) {
      keyLight.castShadow = true
      keyLight.shadow.mapSize.set(1024, 1024)
      keyLight.shadow.camera.near = 2
      keyLight.shadow.camera.far = 26
      const sd = 4.6
      keyLight.shadow.camera.left = -sd
      keyLight.shadow.camera.right = sd
      keyLight.shadow.camera.top = sd
      keyLight.shadow.camera.bottom = -sd
      keyLight.shadow.bias = -0.0005
      keyLight.shadow.normalBias = 0.03
    }
    scene.add(keyLight)

    const rimLight = new THREE.DirectionalLight('#38bdf8', 1.85)
    rimLight.position.set(-7.5, 5.2, -5.8)
    scene.add(rimLight)

    const fillLight = new THREE.DirectionalLight('#0ea5e9', 0.72)
    fillLight.position.set(-5.0, 2.2, 5.8)
    scene.add(fillLight)

    const underBounce = new THREE.PointLight('#22d3ee', 1.1, 14, 1.8)
    underBounce.position.set(1.2, 0.65, 2.8)
    scene.add(underBounce)

    const maxAnisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy?.() || 1)
    const { sceneRoot, stageGroup, ring, shadow, slots } = buildServiceShowcaseScene({
      slugs: SLUGS,
      isSoftwareGl,
      isCompact,
      maxAnisotropy,
    })
    scene.add(sceneRoot)

    // Reusable temp colors to avoid allocations inside rAF
    const curGlow = new THREE.Color(slots[0].glow)
    const curTint = new THREE.Color(slots[0].tint)
    const rimBase = new THREE.Color('#38bdf8')

    // Responsive sizing keeping the 3D hero centered cleanly away from editorial text
    const updateSize = () => {
      const w = Math.max(1, host.clientWidth)
      const h = Math.max(1, host.clientHeight)
      renderer.setSize(w, h, false)
      camera.aspect = w / h
      camera.updateProjectionMatrix()

      const mobile = w <= 960
      stageGroup.position.x = mobile ? 0 : Math.min(1.88, Math.max(1.22, (w / h) * 0.94))
      stageGroup.position.y = mobile ? 0.55 : -1.55
      const stageScale = mobile ? 0.88 : Math.min(1.04, Math.max(0.86, w / 1380))
      stageGroup.scale.setScalar(stageScale)
    }
    updateSize()

    const resizeObs = new ResizeObserver(() => {
      updateSize()
      ScrollTrigger.refresh()
    })
    resizeObs.observe(host)

    // Pause WebGL rendering when section is far outside viewport so Hero & Services never fight
    const viewObs = new IntersectionObserver(
      ([entry]) => {
        scrollState.inView = entry.isIntersecting
      },
      { rootMargin: '250px 0px' }
    )
    viewObs.observe(track)

    // Raycaster for hovering and clicking any visible 3D equipment model to zoom & open
    const raycaster = new THREE.Raycaster()
    const rayNdc = new THREE.Vector2()
    const pickVisibleModels = (clientX, clientY) => {
      const rect = canvas.getBoundingClientRect()
      rayNdc.set(
        ((clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1,
        1 - ((clientY - rect.top) / Math.max(1, rect.height)) * 2
      )
      raycaster.setFromCamera(rayNdc, camera)
      const targets = []
      for (let i = 0; i < slots.length; i++) {
        if (slots[i].slot.visible && slots[i].slot.scale.x > 0.25) {
          targets.push(slots[i].model)
        }
      }
      if (!targets.length) return -1
      const hits = raycaster.intersectObjects(targets, true)
      if (!hits.length) return -1
      let obj = hits[0].object
      while (obj) {
        if (obj.userData && typeof obj.userData.slug === 'string') {
          return SLUGS.indexOf(obj.userData.slug)
        }
        obj = obj.parent
      }
      return -1
    }

    // Subtle pointer parallax + drag-to-spin inspection + click-to-zoom on 3D models
    const onPointerDown = (e) => {
      if (zoomState.active || e.target.closest('a, button')) return
      scrollState.dragging = true
      scrollState.dragMoved = false
      scrollState.downX = e.clientX
      scrollState.downY = e.clientY
      scrollState.lastPointerX = e.clientX
      sticky.classList.add('is-dragging')
    }

    const onPointerMove = (e) => {
      const rect = sticky.getBoundingClientRect()
      scrollState.pointerX = clamp01((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1
      scrollState.pointerY = clamp01((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1
      if (scrollState.dragging) {
        const dx = e.clientX - scrollState.lastPointerX
        if (Math.hypot(e.clientX - scrollState.downX, e.clientY - scrollState.downY) > 8) {
          scrollState.dragMoved = true
        }
        scrollState.lastPointerX = e.clientX
        scrollState.dragTargetY += dx * 0.0085
      } else if (!zoomState.active && scrollState.inView && !e.target.closest('a, button')) {
        const hitIdx = pickVisibleModels(e.clientX, e.clientY)
        sticky.classList.toggle('is-hover-model', hitIdx >= 0)
      } else {
        sticky.classList.remove('is-hover-model')
      }
    }

    const onPointerUp = (e) => {
      const wasTap = scrollState.dragging && !scrollState.dragMoved
      scrollState.dragging = false
      sticky.classList.remove('is-dragging')
      if (wasTap && !zoomState.active && scrollState.inView && !e.target.closest('a, button')) {
        const hitIdx = pickVisibleModels(e.clientX, e.clientY)
        if (hitIdx >= 0 && triggerZoomRef.current) {
          triggerZoomRef.current(hitIdx)
        }
      }
    }

    sticky.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('pointermove', onPointerMove, { passive: true })
    window.addEventListener('pointerup', onPointerUp)
    window.addEventListener('pointercancel', onPointerUp)

    const onContextLost = (e) => {
      e.preventDefault()
      scrollState.contextLost = true
    }
    const onContextRestored = () => {
      scrollState.contextLost = false
    }
    canvas.addEventListener('webglcontextlost', onContextLost, false)
    canvas.addEventListener('webglcontextrestored', onContextRestored, false)

    // Continuous Frova-inspired scroll choreography loop
    let rafId = 0
    let disposed = false
    const timers = new Set()
    const registerTimer = (id) => {
      timers.add(id)
      return id
    }
    const clock = new THREE.Clock()

    const worldFocus = new THREE.Vector3()
    const startLook = new THREE.Vector3()
    const curLook = new THREE.Vector3()

    triggerZoomRef.current = (idx) => {
      if (zoomState.active || disposed) return
      const targetIdx = Math.max(0, Math.min(TOTAL - 1, idx))
      const slug = services[targetIdx].slug
      if (reducedMotion || scrollState.contextLost) {
        navigate(`/services/${slug}`)
        return
      }
      const entry = slots[targetIdx]
      zoomState.active = true
      zoomState.slug = slug
      zoomState.slotIdx = targetIdx
      zoomState.startMs = performance.now()
      zoomState.navigated = false
      zoomState.startCamX = camera.position.x
      zoomState.startCamY = camera.position.y
      zoomState.startCamZ = camera.position.z
      zoomState.startScale = entry.slot.scale.x
      zoomState.startRotY = entry.slot.rotation.y
      zoomState.startPosX = entry.slot.position.x
      zoomState.startPosY = entry.slot.position.y
      zoomState.startPosZ = entry.slot.position.z
      const isMobile = host.clientWidth <= 960
      startLook.set(isMobile ? 0 : 0.72, isMobile ? 1.55 : 0.35, 0)
      sticky.classList.remove('is-hover-model')
      sticky.classList.add('is-zooming')

      // Safety timeout so navigation always completes even if tab throttles rAF
      registerTimer(window.setTimeout(() => {
        if (!disposed && !zoomState.navigated) {
          zoomState.navigated = true
          navigate(`/services/${slug}`)
        }
      }, 1050))
    }

    const applyFrame = (elapsed, dt) => {
      // Smoothly damp scroll progress for cinematic inertia forward and backward
      if (reducedMotion) {
        scrollState.progress = scrollState.targetProgress
      } else {
        const prev = scrollState.progress
        const damp = 1 - Math.exp(-Math.min(0.05, dt) * 11)
        scrollState.progress += (scrollState.targetProgress - prev) * damp
        scrollState.velocity = (scrollState.progress - prev) / Math.max(0.001, dt)
      }

      // Relax drag offset smoothly when not dragging so scroll poses always realign crisply
      if (!scrollState.dragging) {
        scrollState.dragTargetY *= Math.exp(-Math.min(0.05, dt) * 2.2)
      }
      scrollState.dragRotY += (scrollState.dragTargetY - scrollState.dragRotY) * (1 - Math.exp(-Math.min(0.05, dt) * 10))

      const p = clamp01(scrollState.progress)
      syncActiveDom(p)

      const storyPos = p * (TOTAL - 1)
      const i0 = Math.max(0, Math.min(TOTAL - 1, Math.floor(storyPos)))
      const i1 = Math.max(0, Math.min(TOTAL - 1, Math.ceil(storyPos)))
      const frac = storyPos - i0
      const blend = smoothstep(0.05, 0.95, frac)

      // Smoothly morph scene backdrop tint & rim accent between adjacent services
      curGlow.lerpColors(slots[i0].glow, slots[i1].glow, blend)
      curTint.lerpColors(slots[i0].tint, slots[i1].tint, blend)
      rimLight.color.lerpColors(rimBase, curGlow, 0.55)
      underBounce.color.copy(curGlow)
      sticky.style.setProperty('--svs-glow', `#${curGlow.getHexString()}`)
      sticky.style.setProperty('--svs-tint', `#${curTint.getHexString()}`)

      // Subtle camera dolly push during transition beats + pointer parallax
      const transitionPulse = Math.sin(frac * Math.PI)
      const camOffsetZ = reducedMotion ? 0 : -transitionPulse * 0.65
      const parX = reducedMotion ? 0 : scrollState.pointerX * 0.42
      const parY = reducedMotion ? 0 : -scrollState.pointerY * 0.22
      const isMobile = host.clientWidth <= 960
      const targetCamZ = (isMobile ? 11.4 : 9.4) + camOffsetZ
      const targetCamY = (isMobile ? 2.55 : 2.65) + parY
      camera.position.x += (parX - camera.position.x) * 0.08
      camera.position.y += (targetCamY - camera.position.y) * 0.08
      camera.position.z += (targetCamZ - camera.position.z) * 0.08
      camera.lookAt(
        isMobile ? 0 : 0.72,
        isMobile ? 1.55 : 0.35,
        0
      )

      // Animate calibration ring slowly with scroll + gentle float
      ring.rotation.z = p * Math.PI * 3.0 + (reducedMotion ? 0 : elapsed * 0.06)

      // Track hero presence for soft contact shadow scaling
      let maxPresence = 0

      for (let i = 0; i < slots.length; i++) {
        const entry = slots[i]
        const d = i - storyPos
        const absD = Math.abs(d)

        if (absD > 1.5) {
          entry.slot.visible = false
          continue
        }
        entry.slot.visible = true

        // Presence curve peaks at 1.0 when centered (d === 0), smoothly dissolves past ±1.15
        const presence = Math.pow(clamp01(1 - absD / 1.12), 1.65)
        maxPresence = Math.max(maxPresence, presence)

        if (reducedMotion) {
          const s = presence > 0.004 ? Math.max(0.01, presence) : 0.001
          entry.slot.position.set(0, 0, 0)
          entry.slot.rotation.set(0, entry.baseRotY + scrollState.dragRotY, 0)
          entry.slot.scale.setScalar(s)
        } else {
          // Frova-inspired curved arc & spin baton pass:
          // Incoming (d > 0) rises from lower-right depth unwinding its spin;
          // Outgoing (d < 0) sweeps upward & left-back accelerating into a graceful exit roll.
          const sign = d >= 0 ? 1 : -1
          const arcX = sign * Math.pow(absD, 1.35) * 4.4
          const arcY = d < 0
            ? Math.pow(absD, 1.15) * 2.75
            : -Math.pow(absD, 1.2) * 2.35
          const arcZ = -Math.pow(absD, 1.45) * 4.8

          const idleBob = Math.sin(elapsed * 1.15 + i * 0.9) * 0.075 * presence
          const idleSway = Math.sin(elapsed * 0.45 + i * 1.3) * 0.08 * presence
          const scrollSpin = -d * 1.65
          const bankZ = -d * 0.14 * Math.min(1, absD)
          const pitchX = d * 0.12 * Math.min(1, absD)

          const s = Math.max(0.008, 0.08 + presence * 0.96)
          entry.slot.position.set(arcX, arcY + idleBob, arcZ)
          entry.slot.rotation.set(
            pitchX,
            entry.baseRotY + scrollSpin + idleSway + scrollState.dragRotY * presence,
            bankZ
          )
          entry.slot.scale.setScalar(s)
        }

        // Live mechanical sub-part animation (impellers, clarifier bridge, dual radiator fans, ripple rings)
        const parts = entry.model.userData?.animatedParts
        if (parts && parts.length) {
          for (let k = 0; k < parts.length; k++) {
            const part = parts[k]
            if (part.type === 'spinY') {
              part.obj.rotation.y += part.speed * dt
            } else if (part.type === 'spinZ') {
              part.obj.rotation.z += part.speed * dt
            } else if (part.type === 'pulseRing') {
              const wave = (elapsed * part.speed + k * 0.5) % 1
              const sc = 0.72 + wave * 1.05
              part.obj.scale.set(sc, sc, 1)
              if (part.obj.material) {
                part.obj.material.opacity = (1 - wave) * 0.55
              }
            }
          }
        }
      }

      const shScale = 0.45 + maxPresence * 0.65
      shadow.scale.set(shScale, shScale, 1)
      if (shadow.material) shadow.material.opacity = 0.18 + maxPresence * 0.34

      // Smooth cinematic zoom-in straight into the selected 3D model before opening its detail page
      if (zoomState.active) {
        const rawT = clamp01((performance.now() - zoomState.startMs) / zoomState.durationMs)
        const easeZoom = rawT * rawT * rawT * (rawT * (rawT * 6 - 15) + 10)
        const targetEntry = slots[zoomState.slotIdx]

        for (let i = 0; i < slots.length; i++) {
          if (i !== zoomState.slotIdx) {
            slots[i].slot.scale.multiplyScalar(Math.max(0.01, 1 - rawT * 1.6))
          }
        }

        targetEntry.slot.visible = true
        targetEntry.slot.position.set(
          THREE.MathUtils.lerp(zoomState.startPosX, 0, easeZoom),
          THREE.MathUtils.lerp(zoomState.startPosY, 0, easeZoom),
          THREE.MathUtils.lerp(zoomState.startPosZ, 1.15, easeZoom)
        )
        targetEntry.slot.rotation.set(
          0,
          THREE.MathUtils.lerp(zoomState.startRotY, targetEntry.baseRotY, easeZoom),
          0
        )
        targetEntry.slot.scale.setScalar(
          THREE.MathUtils.lerp(zoomState.startScale, Math.max(1.85, zoomState.startScale * 1.88), easeZoom)
        )

        targetEntry.slot.updateMatrixWorld(true)
        targetEntry.slot.getWorldPosition(worldFocus)
        worldFocus.y += 1.45 * stageGroup.scale.y

        camera.position.set(
          THREE.MathUtils.lerp(zoomState.startCamX, worldFocus.x, easeZoom * 0.96),
          THREE.MathUtils.lerp(zoomState.startCamY, worldFocus.y + 0.08, easeZoom * 0.96),
          THREE.MathUtils.lerp(zoomState.startCamZ, Math.max(2.35, zoomState.startCamZ * 0.28), easeZoom)
        )
        curLook.lerpVectors(startLook, worldFocus, easeZoom)
        camera.lookAt(curLook)

        if (zoomVeilRef.current) {
          zoomVeilRef.current.style.opacity = smoothstep(0.76, 1.0, rawT).toFixed(3)
        }

        if (rawT >= 1 && !zoomState.navigated && !disposed) {
          zoomState.navigated = true
          navigate(`/services/${zoomState.slug}`)
        }
      }
    }

    // Initial synchronous frame so the scene never flashes blank
    applyFrame(0, 0.016)
    renderer.render(scene, camera)

    const tick = () => {
      if (disposed) return
      const dt = Math.min(0.05, clock.getDelta() || 0.016)
      const elapsed = clock.elapsedTime

      if (scrollState.inView && !scrollState.contextLost) {
        applyFrame(elapsed, dt)
        renderer.render(scene, camera)
      }

      if (isSoftwareGl) {
        afterDraw(renderer, () => {
          if (!disposed) rafId = requestAnimationFrame(tick)
        }, registerTimer)
      } else {
        rafId = requestAnimationFrame(tick)
      }
    }
    rafId = requestAnimationFrame(tick)

    return () => {
      disposed = true
      triggerZoomRef.current = null
      cancelAnimationFrame(rafId)
      if (autoScrollTimer) window.clearTimeout(autoScrollTimer)
      timers.forEach((id) => window.clearTimeout(id))
      timers.clear()
      st.kill()
      resizeObs.disconnect()
      viewObs.disconnect()
      sticky.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerup', onPointerUp)
      window.removeEventListener('pointercancel', onPointerUp)
      canvas.removeEventListener('webglcontextlost', onContextLost)
      canvas.removeEventListener('webglcontextrestored', onContextRestored)
      scene.environment = null
      envTex.dispose()
      disposeSceneTree(sceneRoot)
      renderer.dispose()
      if (canvas.parentNode === host) host.removeChild(canvas)
    }
  }, [navigate])

  const current = services[activeIdx]
  const meta = SERVICE_3D_META[current.slug] || {}
  const numStr = String(activeIdx + 1).padStart(2, '0')
  const totalStr = String(TOTAL).padStart(2, '0')

  return (
    <section
      id="services"
      ref={trackRef}
      className="svs-track"
      aria-label="Water Bird Industrial Services"
      onKeyDown={onStepKeyDown}
    >
      <div
        ref={stickyRef}
        className="svs-sticky"
        style={{
          '--svs-glow': meta.glow || '#38bdf8',
          '--svs-tint': meta.tint || '#0a4b7d',
        }}
      >
        {/* Scrubbed top hairline progress bar */}
        <div className="svs-topbar" aria-hidden="true">
          <div ref={progressBarRef} className="svs-topbar-fill" />
        </div>

        {/* Dynamic atmospheric glow & oversized code watermark */}
        <div className="svs-backdrop" aria-hidden="true">
          <div className="svs-glow-orb" />
          <div className="svs-grid-fade" />
          <span ref={watermarkRef} className="svs-watermark">{meta.code}</span>
        </div>

        {/* Real-time Three.js 3D equipment canvas */}
        <div ref={canvasWrapRef} className="svs-canvas-wrap">
          {webglFailed && (
            <div className="svs-webgl-fallback" aria-hidden="true">
              <span>{meta.code}</span>
            </div>
          )}
        </div>

        {/* Editorial overlay synced strictly to scroll progress */}
        <div className="svs-hud container">
          <div className="svs-eyebrow-row">
            <span className="svs-section-label">Engineering Services</span>
            <span className="svs-divider" aria-hidden="true" />
            <span className="svs-counter">
              <strong>{numStr}</strong> / {totalStr}
            </span>
          </div>

          <div key={current.slug} className="svs-copy">
            <p className="svs-meta-line">
              <span className="svs-code">{meta.code}</span>
              <span className="svs-dot" aria-hidden="true">·</span>
              <span>{meta.tag}</span>
            </p>

            <h2 className="svs-title">{current.title}</h2>
            <p className="svs-desc">{current.subtitle ?? current.short}</p>

            {current.benefits?.length > 0 && (
              <ul className="svs-benefits">
                {current.benefits.slice(0, 3).map((b) => (
                  <li key={b}>{b}</li>
                ))}
              </ul>
            )}

            <div className="svs-actions">
              <Link
                to={`/services/${current.slug}`}
                className="svs-cta-primary"
                onClick={(e) => handleExploreClick(e, activeIdx)}
              >
                Explore Service
                <span aria-hidden="true">→</span>
              </Link>
              <Link to="/contact-us" className="svs-cta-secondary">
                Request a Quote
                <span aria-hidden="true">›</span>
              </Link>
            </div>
          </div>

          {/* Bottom minimal service selector & scroll cue */}
          <div className="svs-bottom-bar">
            <nav className="svs-steps" aria-label="Jump to service">
              {services.map((svc, idx) => (
                <button
                  key={svc.slug}
                  type="button"
                  className={idx === activeIdx ? 'svs-step is-active' : 'svs-step'}
                  onClick={() => jumpToService(idx)}
                  aria-label={`${String(idx + 1).padStart(2, '0')} ${svc.title}`}
                  aria-current={idx === activeIdx ? 'step' : undefined}
                  title={svc.title}
                >
                  <span className="svs-step-num">{String(idx + 1).padStart(2, '0')}</span>
                  <span className="svs-step-bar" aria-hidden="true" />
                </button>
              ))}
            </nav>

            <div className="svs-nav-arrows">
              <button
                type="button"
                className="svs-arrow-btn"
                onClick={() => jumpToService(Math.max(0, activeIdx - 1))}
                disabled={activeIdx === 0}
                aria-label="Previous service"
              >
                ↑
              </button>
              <button
                type="button"
                className="svs-arrow-btn"
                onClick={() => jumpToService(Math.min(TOTAL - 1, activeIdx + 1))}
                disabled={activeIdx === TOTAL - 1}
                aria-label="Next service"
              >
                ↓
              </button>
            </div>
          </div>

          <div ref={cueRef} className="svs-scroll-cue" aria-hidden="true">
            <span>Scroll to explore</span>
            <span className="svs-cue-line" />
          </div>

          {!webglFailed && (
            <p className="svs-drag-hint" aria-hidden="true">Drag to rotate · Click to open</p>
          )}
        </div>

        {/* Seamless zoom-in veil faded during click-to-open transition */}
        <div ref={zoomVeilRef} className="svs-zoom-veil" aria-hidden="true" />
      </div>
    </section>
  )
}

export default ServiceSection
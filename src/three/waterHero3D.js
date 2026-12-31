// Studio environment, wide cyclorama backdrop & fanned 7-object 3D showcase stage
// for Water Bird's sequential industrial water treatment equipment carousel.
import * as THREE from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { buildEquipmentCollection, EQUIPMENT_CATALOG } from './industrialEquipment.js'
import { createContactShadow } from './waterUtils.js'

export { EQUIPMENT_CATALOG }

// Studio environment reflections (works identically on hardware GPU and SwiftShader)
export function createWaterEnvMap(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer)
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
  pmrem.dispose()
  return envTex
}

// Bright glacial-white (left, keeping untouched deep-navy header & copy crisp)
// fading to cool silver-blue studio cyclorama (right, framing metallic steel & glass equipment)
function createStudioBackdrop() {
  const w = 1024
  const h = 512
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')

  const base = ctx.createLinearGradient(0, 0, w, h)
  base.addColorStop(0, '#f8fcff')
  base.addColorStop(0.4, '#eef6fc')
  base.addColorStop(0.72, '#d5eaf8')
  base.addColorStop(1, '#bddbf1')
  ctx.fillStyle = base
  ctx.fillRect(0, 0, w, h)

  // Wide soft studio spotlight glow behind the right-hand 3D fanned showcase
  const glow = ctx.createRadialGradient(w * 0.68, h * 0.45, 30, w * 0.68, h * 0.45, w * 0.44)
  glow.addColorStop(0, 'rgba(255, 255, 255, 0.78)')
  glow.addColorStop(0.45, 'rgba(205, 236, 255, 0.34)')
  glow.addColorStop(1, 'rgba(189, 219, 241, 0)')
  ctx.fillStyle = glow
  ctx.fillRect(0, 0, w, h)

  // Soft lower horizon band anchoring the floating carousel orbit
  const floor = ctx.createLinearGradient(0, h * 0.6, 0, h)
  floor.addColorStop(0, 'rgba(12, 65, 110, 0)')
  floor.addColorStop(1, 'rgba(12, 65, 110, 0.1)')
  ctx.fillStyle = floor
  ctx.fillRect(0, h * 0.6, w, h * 0.4)

  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  const geo = new THREE.PlaneGeometry(46, 26)
  const mat = new THREE.MeshBasicMaterial({ map: tex, depthWrite: false })
  const mesh = new THREE.Mesh(geo, mat)
  mesh.position.set(0, 0.6, -12)
  mesh.renderOrder = -2
  return mesh
}

// Wide architectural floor ring guide giving subtle orbital grounding without boxing in objects
function createOrbitRingGuide() {
  const group = new THREE.Group()
  group.position.y = -0.02

  const size = 512
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')
  ctx.clearRect(0, 0, size, size)

  const cx = size / 2
  const cy = size / 2

  // Subtle concentric orbital guide rings
  ctx.strokeStyle = 'rgba(0, 119, 182, 0.14)'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.arc(cx, cy, size * 0.45, 0, Math.PI * 2)
  ctx.stroke()

  ctx.strokeStyle = 'rgba(11, 37, 69, 0.08)'
  ctx.lineWidth = 1.5
  ctx.beginPath()
  ctx.arc(cx, cy, size * 0.34, 0, Math.PI * 2)
  ctx.stroke()

  // Precision azimuth degree ticks around outer orbit path
  for (let i = 0; i < 84; i++) {
    const a = (i / 84) * Math.PI * 2
    const major = i % 7 === 0
    const r0 = major ? size * 0.42 : size * 0.436
    const r1 = size * 0.46
    ctx.strokeStyle = major ? 'rgba(11, 37, 69, 0.25)' : 'rgba(11, 37, 69, 0.1)'
    ctx.lineWidth = major ? 2 : 1
    ctx.beginPath()
    ctx.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0)
    ctx.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1)
    ctx.stroke()
  }

  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  const plane = new THREE.Mesh(
    new THREE.PlaneGeometry(8.6, 5.4),
    new THREE.MeshBasicMaterial({
      map: tex,
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    })
  )
  plane.rotation.x = -Math.PI / 2
  plane.position.set(0, 0.004, -1.1)
  group.add(plane)

  return group
}

// Sparse fine atmospheric depth motes (no droplets/bubbles)
function createStudioDepthSpecks(count) {
  const geo = new THREE.BufferGeometry()
  const base = new Float32Array(count * 3)
  const pos = new Float32Array(count * 3)
  const seed = new Float32Array(count)
  for (let i = 0; i < count; i++) {
    const i3 = i * 3
    const r = 2.4 + Math.random() * 3.8
    const theta = Math.random() * Math.PI * 2
    base[i3] = Math.cos(theta) * r
    base[i3 + 1] = Math.random() * 4.2 + 0.15
    base[i3 + 2] = Math.sin(theta) * r * 0.55 - 1.0
    pos[i3] = base[i3]
    pos[i3 + 1] = base[i3 + 1]
    pos[i3 + 2] = base[i3 + 2]
    seed[i] = Math.random() * Math.PI * 2
  }
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3))

  const c = document.createElement('canvas')
  c.width = 32
  c.height = 32
  const ctx = c.getContext('2d')
  const grad = ctx.createRadialGradient(16, 16, 0, 16, 16, 16)
  grad.addColorStop(0, 'rgba(0, 138, 196, 0.5)')
  grad.addColorStop(0.5, 'rgba(0, 138, 196, 0.14)')
  grad.addColorStop(1, 'rgba(0, 138, 196, 0)')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, 32, 32)
  const tex = new THREE.CanvasTexture(c)

  const mat = new THREE.PointsMaterial({
    size: 0.055,
    map: tex,
    transparent: true,
    opacity: 0.4,
    depthWrite: false,
    sizeAttenuation: true,
  })
  const points = new THREE.Points(geo, mat)
  return { points, base, seed }
}

export function buildEquipmentHeroScene({ isSoftwareGl = false, isCompact = false, maxAnisotropy = 4 } = {}) {
  const sceneRoot = new THREE.Group()

  const backdrop = createStudioBackdrop()
  sceneRoot.add(backdrop)

  const stageGroup = new THREE.Group()
  sceneRoot.add(stageGroup)

  const orbitGuide = createOrbitRingGuide()
  stageGroup.add(orbitGuide)

  // Transparent directional shadow receiver spanning the whole carousel footprint
  const shadowPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(11, 8),
    new THREE.ShadowMaterial({ opacity: 0.2, color: '#082038' })
  )
  shadowPlane.rotation.x = -Math.PI / 2
  shadowPlane.position.set(0, 0.002, -1.0)
  shadowPlane.receiveShadow = true
  stageGroup.add(shadowPlane)

  const { models } = buildEquipmentCollection({
    maxAnisotropy: isSoftwareGl ? 1 : maxAnisotropy,
    isCompact,
  })

  // Wrap every equipment model in its own orbital slot + dedicated grounded contact shadow
  // so all 7 systems remain visible in a fanned 3D depth carousel and rotate smoothly one by one
  const slots = models.map((model, idx) => {
    const slot = new THREE.Group()
    slot.name = `slot-${model.userData.id}`
    model.visible = true
    model.position.set(0, 0, 0)
    // Center model pivot cleanly inside slot for poised floating tilt
    slot.add(model)

    const shadow = createContactShadow(1.65, 0.34)
    shadow.position.y = 0.006
    stageGroup.add(shadow)

    // Store index for click-to-focus raycasting
    model.traverse((obj) => {
      obj.userData.equipmentIndex = idx
    })

    stageGroup.add(slot)
    return {
      index: idx,
      slot,
      model,
      shadow,
      baseRotY: model.userData.baseRotY ?? -0.35,
    }
  })

  const dust = createStudioDepthSpecks(isSoftwareGl ? 24 : isCompact ? 34 : 52)
  stageGroup.add(dust.points)

  return {
    sceneRoot,
    backdrop,
    stageGroup,
    orbitGuide,
    slots,
    dust,
  }
}

// Procedural CAD-grade industrial water treatment 3D assemblies for Water Bird
// Each builder produces a separate, grounded, multi-part THREE.Group (zero bottles, zero droplets).
import * as THREE from 'three'
import { createBrushedTexture, createGaugeTexture } from './waterUtils.js'

export const EQUIPMENT_CATALOG = [
  {
    id: 'ro-plant',
    index: '01',
    name: 'Reverse Osmosis Plant',
    shortName: 'RO Plant',
    subtitle: 'High-pressure membrane skid · 5,000 LPH',
  },
  {
    id: 'filtration',
    index: '02',
    name: 'Water Filtration Vessels',
    shortName: 'Filtration',
    subtitle: 'Multi-media & activated carbon dual train',
  },
  {
    id: 'boiler',
    index: '03',
    name: 'Boiler Water Treatment',
    shortName: 'Boiler System',
    subtitle: 'Thermal deaerator & chemical dosing skid',
  },
  {
    id: 'cooling',
    index: '04',
    name: 'Cooling Water System',
    shortName: 'Cooling Tower',
    subtitle: 'Induced-draft tower with treatment loop',
  },
  {
    id: 'softener',
    index: '05',
    name: 'Water Softening Plant',
    shortName: 'Softener',
    subtitle: 'Duplex FRP ion-exchange vessels & brine tank',
  },
  {
    id: 'dm-plant',
    index: '06',
    name: 'DM Water Treatment Plant',
    shortName: 'DM Plant',
    subtitle: 'Cation, anion & mixed-bed demineralizer',
  },
  {
    id: 'pump-skid',
    index: '07',
    name: 'Industrial Pump & Piping Skid',
    shortName: 'Pump Skid',
    subtitle: 'Duplex multistage pumps, valves & headers',
  },
]

// ── Procedural Canvas Textures ──────────────────────────────────────────────

function makeCanvasTexture(width, height, draw, { isColor = true, anisotropy = 4, repeatX = 1, repeatY = 1 } = {}) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  draw(ctx, width, height)
  const tex = new THREE.CanvasTexture(canvas)
  if (isColor) tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = anisotropy
  if (repeatX > 1 || repeatY > 1) {
    tex.wrapS = THREE.RepeatWrapping
    tex.wrapT = THREE.RepeatWrapping
    tex.repeat.set(repeatX, repeatY)
  }
  return tex
}

function createNameplateTexture(modelCode, label, spec, anisotropy) {
  return makeCanvasTexture(
    512,
    192,
    (ctx, w, h) => {
      const grad = ctx.createLinearGradient(0, 0, w, h)
      grad.addColorStop(0, '#092038')
      grad.addColorStop(1, '#103558')
      ctx.fillStyle = grad
      ctx.fillRect(0, 0, w, h)

      ctx.strokeStyle = '#38bdf8'
      ctx.lineWidth = 6
      ctx.strokeRect(10, 10, w - 20, h - 20)

      // Corner rivets
      ctx.fillStyle = '#cbd5e1'
      for (const [rx, ry] of [
        [28, 28],
        [w - 28, 28],
        [28, h - 28],
        [w - 28, h - 28],
      ]) {
        ctx.beginPath()
        ctx.arc(rx, ry, 6, 0, Math.PI * 2)
        ctx.fill()
      }

      ctx.fillStyle = '#7dd3fc'
      ctx.font = '700 22px sans-serif'
      ctx.textAlign = 'center'
      ctx.fillText('WATER BIRD ENGINEERING', w / 2, 56)

      ctx.fillStyle = '#ffffff'
      ctx.font = '800 48px sans-serif'
      ctx.fillText(modelCode, w / 2, 114)

      ctx.fillStyle = '#bae6fd'
      ctx.font = '600 20px sans-serif'
      ctx.fillText(`${label}  ·  ${spec}`, w / 2, 154)
    },
    { isColor: true, anisotropy }
  )
}

function createHmiTexture(title, value, unit, sub, anisotropy) {
  return makeCanvasTexture(
    320,
    220,
    (ctx, w, h) => {
      ctx.fillStyle = '#071a2d'
      ctx.fillRect(0, 0, w, h)

      // Header bar
      ctx.fillStyle = '#0e365c'
      ctx.fillRect(0, 0, w, 40)
      ctx.fillStyle = '#7dd3fc'
      ctx.font = '700 16px sans-serif'
      ctx.fillText('WATER BIRD PLC', 16, 26)
      ctx.fillStyle = '#e0f2fe'
      ctx.font = '600 14px sans-serif'
      ctx.textAlign = 'right'
      ctx.fillText(title, w - 16, 26)
      ctx.textAlign = 'left'

      // Main readout card
      ctx.fillStyle = '#0c2944'
      ctx.fillRect(16, 56, w - 32, 86)
      ctx.strokeStyle = '#1e5b8a'
      ctx.lineWidth = 2
      ctx.strokeRect(16, 56, w - 32, 86)

      ctx.fillStyle = '#38bdf8'
      ctx.font = '700 46px monospace'
      ctx.fillText(value, 28, 112)
      ctx.fillStyle = '#bae6fd'
      ctx.font = '600 20px sans-serif'
      ctx.fillText(unit, 198, 112)
      ctx.fillStyle = '#94a3b8'
      ctx.font = '500 14px sans-serif'
      ctx.fillText(sub, 28, 134)

      // Simple mini bar graph
      const bars = [0.58, 0.72, 0.65, 0.84, 0.78, 0.9, 0.74, 0.82, 0.88, 0.79]
      for (let i = 0; i < bars.length; i++) {
        const bx = 20 + i * 28
        const bh = Math.round(bars[i] * 42)
        ctx.fillStyle = i >= 8 ? '#38bdf8' : '#0284c7'
        ctx.fillRect(bx, h - 18 - bh, 18, bh)
      }
      ctx.strokeStyle = '#1e4a6d'
      ctx.beginPath()
      ctx.moveTo(16, h - 17)
      ctx.lineTo(w - 16, h - 17)
      ctx.stroke()
    },
    { isColor: true, anisotropy }
  )
}

function createMediaStrataTexture(layers, anisotropy) {
  return makeCanvasTexture(
    256,
    512,
    (ctx, w, h) => {
      let y = 0
      for (const layer of layers) {
        const lh = Math.round(layer.frac * h)
        ctx.fillStyle = layer.color
        ctx.fillRect(0, y, w, lh)
        // Granular speckle for realistic sand/carbon/resin texture
        const count = Math.round(lh * 5.2)
        for (let i = 0; i < count; i++) {
          const sx = (i * 73 + y * 19) % w
          const sy = y + ((i * 41 + sx * 7) % Math.max(lh, 1))
          const r = 1 + (i % 3) * 0.7
          ctx.fillStyle = i % 2 === 0 ? layer.light : layer.dark
          ctx.fillRect(sx, sy, r, r)
        }
        // Subtle seam
        if (y > 0) {
          ctx.fillStyle = 'rgba(0,0,0,0.22)'
          ctx.fillRect(0, y - 2, w, 4)
        }
        y += lh
      }
    },
    { isColor: true, anisotropy }
  )
}

function createPleatedCartridgeTexture(anisotropy) {
  return makeCanvasTexture(
    256,
    256,
    (ctx, w, h) => {
      ctx.fillStyle = '#edf3f8'
      ctx.fillRect(0, 0, w, h)
      const pleats = 32
      const pw = w / pleats
      for (let i = 0; i < pleats; i++) {
        const x = i * pw
        const g = ctx.createLinearGradient(x, 0, x + pw, 0)
        g.addColorStop(0, '#c6d4e1')
        g.addColorStop(0.5, '#f8fbff')
        g.addColorStop(1, '#b8c8d8')
        ctx.fillStyle = g
        ctx.fillRect(x, 0, pw, h)
      }
      // Subtle horizontal binding bands
      for (const by of [64, 128, 192]) {
        ctx.fillStyle = 'rgba(13, 38, 66, 0.14)'
        ctx.fillRect(0, by, w, 4)
      }
    },
    { isColor: true, anisotropy }
  )
}

function createLouverBackingTexture(anisotropy) {
  return makeCanvasTexture(
    256,
    256,
    (ctx, w, h) => {
      ctx.fillStyle = '#091f35'
      ctx.fillRect(0, 0, w, h)
      for (let y = 0; y < h; y += 16) {
        ctx.fillStyle = '#153a5d'
        ctx.fillRect(0, y, w, 6)
        ctx.fillStyle = '#061524'
        ctx.fillRect(0, y + 6, w, 10)
      }
      // Diagonal honeycomb cooling fill pattern behind slats
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.16)'
      ctx.lineWidth = 2
      for (let x = -h; x < w + h; x += 22) {
        ctx.beginPath()
        ctx.moveTo(x, 0)
        ctx.lineTo(x + h, h)
        ctx.stroke()
      }
    },
    { isColor: true, anisotropy }
  )
}

// ── Shared Material Library ─────────────────────────────────────────────────

function createIndustrialMaterials(maxAnisotropy) {
  const brushed = createBrushedTexture(maxAnisotropy)
  const gaugeTex = createGaugeTexture(maxAnisotropy)
  const cartridgeTex = createPleatedCartridgeTexture(maxAnisotropy)
  const louverTex = createLouverBackingTexture(maxAnisotropy)

  const sandCarbonTex = createMediaStrataTexture(
    [
      { frac: 0.28, color: '#27313d', light: '#3b4858', dark: '#171f27' }, // Anthracite / carbon
      { frac: 0.34, color: '#c8b89b', light: '#dfd2b8', dark: '#a69374' }, // Silica sand
      { frac: 0.20, color: '#8d99a6', light: '#aab5c0', dark: '#6a7682' }, // Fine gravel
      { frac: 0.18, color: '#5c6670', light: '#798591', dark: '#3e464e' }, // Support pebble bed
    ],
    maxAnisotropy
  )

  const cationResinTex = createMediaStrataTexture(
    [
      { frac: 0.78, color: '#c58a2d', light: '#e4b457', dark: '#936119' },
      { frac: 0.22, color: '#788492', light: '#99a5b3', dark: '#545f6c' },
    ],
    maxAnisotropy
  )

  const anionResinTex = createMediaStrataTexture(
    [
      { frac: 0.78, color: '#45a6c7', light: '#7cd0ea', dark: '#297a99' },
      { frac: 0.22, color: '#788492', light: '#99a5b3', dark: '#545f6c' },
    ],
    maxAnisotropy
  )

  const mixedResinTex = createMediaStrataTexture(
    [
      { frac: 0.38, color: '#c58a2d', light: '#e4b457', dark: '#936119' },
      { frac: 0.40, color: '#45a6c7', light: '#7cd0ea', dark: '#297a99' },
      { frac: 0.22, color: '#788492', light: '#99a5b3', dark: '#545f6c' },
    ],
    maxAnisotropy
  )

  const mats = {
    stainless: new THREE.MeshPhysicalMaterial({
      color: '#d4dce6',
      metalness: 0.92,
      roughness: 0.24,
      bumpMap: brushed,
      bumpScale: 0.008,
      clearcoat: 0.25,
      clearcoatRoughness: 0.32,
    }),
    stainlessDark: new THREE.MeshStandardMaterial({
      color: '#8f9fb0',
      metalness: 0.88,
      roughness: 0.36,
      bumpMap: brushed,
      bumpScale: 0.006,
    }),
    chrome: new THREE.MeshStandardMaterial({
      color: '#eef3f8',
      metalness: 0.98,
      roughness: 0.1,
    }),
    navySkid: new THREE.MeshStandardMaterial({
      color: '#0d2642',
      metalness: 0.56,
      roughness: 0.44,
    }),
    slateMotor: new THREE.MeshStandardMaterial({
      color: '#173859',
      metalness: 0.62,
      roughness: 0.38,
    }),
    cabinetGray: new THREE.MeshStandardMaterial({
      color: '#cbd6e2',
      metalness: 0.42,
      roughness: 0.48,
    }),
    brass: new THREE.MeshStandardMaterial({
      color: '#c29248',
      metalness: 0.86,
      roughness: 0.26,
    }),
    copper: new THREE.MeshStandardMaterial({
      color: '#b8724e',
      metalness: 0.84,
      roughness: 0.28,
    }),
    valveRed: new THREE.MeshStandardMaterial({
      color: '#b83232',
      metalness: 0.25,
      roughness: 0.42,
    }),
    valveBlue: new THREE.MeshStandardMaterial({
      color: '#0077b6',
      metalness: 0.28,
      roughness: 0.38,
    }),
    frpBlue: new THREE.MeshPhysicalMaterial({
      color: '#0d6ca3',
      metalness: 0.14,
      roughness: 0.22,
      clearcoat: 0.92,
      clearcoatRoughness: 0.12,
    }),
    frpLight: new THREE.MeshPhysicalMaterial({
      color: '#e6eff7',
      metalness: 0.08,
      roughness: 0.26,
      clearcoat: 0.72,
      clearcoatRoughness: 0.18,
    }),
    frpDarkCyan: new THREE.MeshPhysicalMaterial({
      color: '#094e78',
      metalness: 0.2,
      roughness: 0.28,
      clearcoat: 0.75,
      clearcoatRoughness: 0.18,
    }),
    rubber: new THREE.MeshStandardMaterial({
      color: '#16202a',
      metalness: 0.02,
      roughness: 0.88,
    }),
    concreteBasin: new THREE.MeshStandardMaterial({
      color: '#4c5f73',
      metalness: 0.08,
      roughness: 0.82,
    }),
    glassShell: new THREE.MeshPhysicalMaterial({
      color: '#d8f1ff',
      metalness: 0.05,
      roughness: 0.04,
      transparent: true,
      opacity: 0.28,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      depthWrite: false,
    }),
    fluidBlue: new THREE.MeshPhysicalMaterial({
      color: '#1ca3d8',
      metalness: 0.02,
      roughness: 0.14,
      transparent: true,
      opacity: 0.68,
      clearcoat: 0.8,
      depthWrite: false,
    }),
    fluidAmber: new THREE.MeshPhysicalMaterial({
      color: '#d29336',
      metalness: 0.02,
      roughness: 0.18,
      transparent: true,
      opacity: 0.7,
      clearcoat: 0.6,
      depthWrite: false,
    }),
    cartridge: new THREE.MeshStandardMaterial({
      map: cartridgeTex,
      roughness: 0.76,
      metalness: 0.02,
    }),
    sandCarbon: new THREE.MeshStandardMaterial({
      map: sandCarbonTex,
      roughness: 0.88,
      metalness: 0.02,
    }),
    cationResin: new THREE.MeshStandardMaterial({
      map: cationResinTex,
      roughness: 0.52,
      metalness: 0.04,
    }),
    anionResin: new THREE.MeshStandardMaterial({
      map: anionResinTex,
      roughness: 0.48,
      metalness: 0.04,
    }),
    mixedResin: new THREE.MeshStandardMaterial({
      map: mixedResinTex,
      roughness: 0.5,
      metalness: 0.04,
    }),
    louverBacking: new THREE.MeshStandardMaterial({
      map: louverTex,
      roughness: 0.62,
      metalness: 0.24,
    }),
    gaugeFace: new THREE.MeshStandardMaterial({
      map: gaugeTex,
      roughness: 0.28,
      metalness: 0.04,
    }),
    membraneWrap: new THREE.MeshPhysicalMaterial({
      color: '#eef6fc',
      roughness: 0.28,
      metalness: 0.08,
      clearcoat: 0.5,
    }),
    membraneCore: new THREE.MeshStandardMaterial({
      color: '#0e7490',
      roughness: 0.35,
      metalness: 0.2,
    }),
    boltMat: new THREE.MeshStandardMaterial({
      color: '#c9d4e0',
      metalness: 0.94,
      roughness: 0.28,
    }),
    ledCyan: new THREE.MeshStandardMaterial({
      color: '#38bdf8',
      emissive: '#0ea5e9',
      emissiveIntensity: 0.85,
      roughness: 0.2,
    }),
    ledGreen: new THREE.MeshStandardMaterial({
      color: '#22c55e',
      emissive: '#16a34a',
      emissiveIntensity: 0.65,
      roughness: 0.2,
    }),
    maxAnisotropy,
  }

  return mats
}

// ── Reusable CAD Geometry Helpers ───────────────────────────────────────────

const _tmpMat = new THREE.Matrix4()
const _tmpScale = new THREE.Vector3(1, 1, 1)
const _tmpPos = new THREE.Vector3()
const _upY = new THREE.Vector3(0, 1, 0)

function setShadows(obj, cast = true, receive = true) {
  obj.castShadow = cast
  obj.receiveShadow = receive
  return obj
}

// Collect world-relative bolt matrices in local assembly space for single-call InstancedMesh batching
function makeBoltCollector() {
  const list = []
  return {
    list,
    add(x, y, z, normalVec, size = 0.032) {
      const q = new THREE.Quaternion().setFromUnitVectors(_upY, normalVec.clone().normalize())
      list.push({ x, y, z, q, size })
    },
    build(parent, mat) {
      if (!list.length) return
      const geo = new THREE.CylinderGeometry(1, 1, 0.72, 6)
      const inst = new THREE.InstancedMesh(geo, mat, list.length)
      inst.castShadow = false
      inst.receiveShadow = true
      for (let i = 0; i < list.length; i++) {
        const b = list[i]
        _tmpPos.set(b.x, b.y, b.z)
        _tmpScale.setScalar(b.size)
        _tmpMat.compose(_tmpPos, b.q, _tmpScale)
        inst.setMatrixAt(i, _tmpMat)
      }
      inst.instanceMatrix.needsUpdate = true
      inst.computeBoundingSphere()
      parent.add(inst)
    },
  }
}

function addBoltedFlange(parent, pos, axis, outerR, thickness, boltCount, mats, bolts) {
  const dir = axis.clone().normalize()
  const q = new THREE.Quaternion().setFromUnitVectors(_upY, dir)
  const flange = new THREE.Group()
  flange.position.copy(pos)
  flange.quaternion.copy(q)

  const disc = setShadows(
    new THREE.Mesh(new THREE.CylinderGeometry(outerR, outerR, thickness, 24), mats.stainlessDark)
  )
  flange.add(disc)

  const gasket = new THREE.Mesh(
    new THREE.CylinderGeometry(outerR * 0.88, outerR * 0.88, thickness * 0.35, 24),
    mats.rubber
  )
  flange.add(gasket)

  if (bolts && boltCount > 0) {
    const boltR = outerR * 0.8
    const nLocal = new THREE.Vector3(0, 1, 0)
    const nWorld = nLocal.clone().applyQuaternion(q)
    for (let i = 0; i < boltCount; i++) {
      const a = (i / boltCount) * Math.PI * 2
      const localPt = new THREE.Vector3(Math.cos(a) * boltR, thickness * 0.52, Math.sin(a) * boltR)
      localPt.applyQuaternion(q).add(pos)
      bolts.add(localPt.x, localPt.y, localPt.z, nWorld, Math.max(0.016, outerR * 0.1))
    }
  }

  parent.add(flange)
  return flange
}

function addPipeRun(parent, pts, radius, mat, tubularSegments = 28, radialSegments = 12, addEndFlanges = false, mats = null, bolts = null) {
  const vectors = pts.map((p) => (p instanceof THREE.Vector3 ? p : new THREE.Vector3(p[0], p[1], p[2])))
  const curve = new THREE.CatmullRomCurve3(vectors, false, 'catmullrom', 0.18)
  const geo = new THREE.TubeGeometry(curve, tubularSegments, radius, radialSegments, false)
  const mesh = setShadows(new THREE.Mesh(geo, mat))
  parent.add(mesh)

  if (addEndFlanges && mats) {
    const t0 = curve.getTangent(0)
    const t1 = curve.getTangent(1)
    addBoltedFlange(parent, vectors[0], t0, radius * 1.85, radius * 0.75, 6, mats, bolts)
    addBoltedFlange(parent, vectors[vectors.length - 1], t1, radius * 1.85, radius * 0.75, 6, mats, bolts)
  }
  return mesh
}

function addPressureGauge(parent, pos, rotY, mats, stemLen = 0.14) {
  const g = new THREE.Group()
  g.position.set(pos[0], pos[1], pos[2])
  g.rotation.y = rotY

  // Brass stem & hex fitting
  const stem = setShadows(new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, stemLen, 10), mats.brass))
  stem.position.y = stemLen * 0.5
  g.add(stem)

  const hex = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.036, 6), mats.brass)
  hex.position.y = stemLen * 0.28
  g.add(hex)

  // Stainless casing
  const bodyR = 0.115
  const body = setShadows(new THREE.Mesh(new THREE.CylinderGeometry(bodyR, bodyR, 0.068, 24), mats.chrome))
  body.rotation.x = Math.PI / 2
  body.position.y = stemLen + bodyR * 0.85
  g.add(body)

  // Dial face (forward +Z)
  const dial = new THREE.Mesh(new THREE.CircleGeometry(bodyR * 0.86, 24), mats.gaugeFace)
  dial.position.set(0, stemLen + bodyR * 0.85, 0.036)
  g.add(dial)

  // Subtle front glass
  const glass = new THREE.Mesh(new THREE.CircleGeometry(bodyR * 0.88, 24), mats.glassShell)
  glass.position.set(0, stemLen + bodyR * 0.85, 0.04)
  glass.renderOrder = 5
  g.add(glass)

  parent.add(g)
  return g
}

function addBallValve(parent, pos, rotEuler, mats, pipeR = 0.065, handleMat = null) {
  const v = new THREE.Group()
  v.position.set(pos[0], pos[1], pos[2])
  v.rotation.set(rotEuler[0], rotEuler[1], rotEuler[2])

  const body = setShadows(new THREE.Mesh(new THREE.CylinderGeometry(pipeR * 1.45, pipeR * 1.45, pipeR * 2.2, 16), mats.brass))
  body.rotation.z = Math.PI / 2
  v.add(body)

  for (const sx of [-pipeR * 1.15, pipeR * 1.15]) {
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(pipeR * 1.7, pipeR * 1.7, pipeR * 0.55, 6), mats.stainlessDark)
    collar.rotation.z = Math.PI / 2
    collar.position.x = sx
    v.add(collar)
  }

  const stem = new THREE.Mesh(new THREE.CylinderGeometry(pipeR * 0.36, pipeR * 0.36, pipeR * 1.9, 10), mats.chrome)
  stem.position.y = pipeR * 1.25
  v.add(stem)

  const handle = new THREE.Mesh(new THREE.BoxGeometry(pipeR * 3.1, pipeR * 0.28, pipeR * 0.65), handleMat || mats.valveBlue)
  handle.position.set(pipeR * 0.9, pipeR * 2.2, 0)
  v.add(handle)

  parent.add(v)
  return v
}

function addGateWheelValve(parent, pos, rotEuler, mats, pipeR = 0.075, wheelMat = null) {
  const v = new THREE.Group()
  v.position.set(pos[0], pos[1], pos[2])
  v.rotation.set(rotEuler[0], rotEuler[1], rotEuler[2])

  const body = setShadows(new THREE.Mesh(new THREE.CylinderGeometry(pipeR * 1.75, pipeR * 1.75, pipeR * 1.15, 20), mats.frpDarkCyan))
  body.rotation.z = Math.PI / 2
  v.add(body)

  const bonnet = setShadows(new THREE.Mesh(new THREE.CylinderGeometry(pipeR * 0.95, pipeR * 1.1, pipeR * 1.5, 14), mats.stainlessDark))
  bonnet.position.y = pipeR * 1.3
  v.add(bonnet)

  const stem = new THREE.Mesh(new THREE.CylinderGeometry(pipeR * 0.28, pipeR * 0.28, pipeR * 1.4, 10), mats.brass)
  stem.position.y = pipeR * 2.2
  v.add(stem)

  const wMat = wheelMat || mats.valveRed
  const wheelY = pipeR * 2.85
  const rim = new THREE.Mesh(new THREE.TorusGeometry(pipeR * 1.75, pipeR * 0.2, 10, 22), wMat)
  rim.rotation.x = Math.PI / 2
  rim.position.y = wheelY
  v.add(rim)

  for (let i = 0; i < 4; i++) {
    const spoke = new THREE.Mesh(new THREE.CylinderGeometry(pipeR * 0.13, pipeR * 0.13, pipeR * 3.35, 8), wMat)
    spoke.rotation.z = Math.PI / 2
    spoke.rotation.y = (i / 4) * Math.PI
    spoke.position.y = wheelY
    v.add(spoke)
  }

  parent.add(v)
  return v
}

function addSkidFrame(parent, width, depth, height, mats) {
  const skid = new THREE.Group()
  const footH = 0.08
  const beamH = Math.max(0.11, height - footH)
  const beamW = 0.12

  // Corner leveling pads resting strictly on y = 0
  const padOffsets = [
    [-width / 2 + 0.14, -depth / 2 + 0.14],
    [width / 2 - 0.14, -depth / 2 + 0.14],
    [-width / 2 + 0.14, depth / 2 - 0.14],
    [width / 2 - 0.14, depth / 2 - 0.14],
  ]
  for (const [px, pz] of padOffsets) {
    const rubberPad = setShadows(new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.105, 0.032, 12), mats.rubber))
    rubberPad.position.set(px, 0.016, pz)
    skid.add(rubberPad)
    const threaded = setShadows(new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, footH, 10), mats.stainlessDark))
    threaded.position.set(px, footH * 0.5, pz)
    skid.add(threaded)
  }

  // Outer perimeter C-channels
  const frontBeam = setShadows(new THREE.Mesh(new THREE.BoxGeometry(width, beamH, beamW), mats.navySkid))
  frontBeam.position.set(0, footH + beamH * 0.5, depth / 2 - beamW * 0.5)
  skid.add(frontBeam)
  const backBeam = frontBeam.clone()
  backBeam.position.z = -depth / 2 + beamW * 0.5
  skid.add(backBeam)

  const leftBeam = setShadows(new THREE.Mesh(new THREE.BoxGeometry(beamW, beamH, depth - beamW * 2), mats.navySkid))
  leftBeam.position.set(-width / 2 + beamW * 0.5, footH + beamH * 0.5, 0)
  skid.add(leftBeam)
  const rightBeam = leftBeam.clone()
  rightBeam.position.x = width / 2 - beamW * 0.5
  skid.add(rightBeam)

  // Internal cross members
  const crossCount = Math.max(2, Math.round(width / 0.85))
  for (let i = 1; i < crossCount; i++) {
    const cx = -width / 2 + (i / crossCount) * width
    const cross = setShadows(new THREE.Mesh(new THREE.BoxGeometry(0.08, beamH * 0.85, depth - beamW * 2), mats.slateMotor))
    cross.position.set(cx, footH + beamH * 0.45, 0)
    skid.add(cross)
  }

  // Deck plate (brushed stainless checkered plate look)
  const deckH = 0.036
  const deck = setShadows(new THREE.Mesh(new THREE.BoxGeometry(width - 0.06, deckH, depth - 0.06), mats.stainlessDark))
  deck.position.y = footH + beamH + deckH * 0.5
  skid.add(deck)

  parent.add(skid)
  return footH + beamH + deckH
}

function addDishedVesselGeometry(radius, cylH, domeH, radialSegs = 28) {
  const pts = []
  const domeSteps = 10
  // Bottom dome (avoid exact 0 radius for clean normals)
  for (let i = 0; i <= domeSteps; i++) {
    const t = (i / domeSteps) * (Math.PI * 0.5)
    const r = Math.max(0.004, Math.sin(t) * radius)
    const y = -cylH * 0.5 - Math.cos(t) * domeH
    pts.push(new THREE.Vector2(r, y))
  }
  // Top dome
  for (let i = 0; i <= domeSteps; i++) {
    const t = (i / domeSteps) * (Math.PI * 0.5)
    const r = Math.max(0.004, Math.cos(t) * radius)
    const y = cylH * 0.5 + Math.sin(t) * domeH
    pts.push(new THREE.Vector2(r, y))
  }
  return new THREE.LatheGeometry(pts, radialSegs)
}

function addControlCabinet(parent, pos, w, h, d, mats, hmiTex) {
  const cab = new THREE.Group()
  cab.position.set(pos[0], pos[1], pos[2])

  const body = setShadows(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mats.cabinetGray))
  body.position.y = h * 0.5
  cab.add(body)

  // Beveled front door
  const door = setShadows(new THREE.Mesh(new THREE.BoxGeometry(w * 0.94, h * 0.94, 0.032), mats.frpLight))
  door.position.set(0, h * 0.5, d * 0.5 + 0.012)
  cab.add(door)

  // Top navy drip canopy
  const cap = setShadows(new THREE.Mesh(new THREE.BoxGeometry(w + 0.04, 0.048, d + 0.06), mats.navySkid))
  cap.position.set(0, h + 0.02, 0.02)
  cab.add(cap)

  // Recessed HMI screen frame
  const bezelW = w * 0.72
  const bezelH = h * 0.42
  const bezel = new THREE.Mesh(new THREE.BoxGeometry(bezelW + 0.036, bezelH + 0.036, 0.024), mats.navySkid)
  bezel.position.set(0, h * 0.65, d * 0.5 + 0.032)
  cab.add(bezel)

  const screenMat = new THREE.MeshStandardMaterial({
    map: hmiTex,
    roughness: 0.16,
    metalness: 0.08,
    emissive: '#0c4a6e',
    emissiveIntensity: 0.25,
    emissiveMap: hmiTex,
  })
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(bezelW, bezelH), screenMat)
  screen.position.set(0, h * 0.65, d * 0.5 + 0.046)
  cab.add(screen)

  // Indicator lamps & selector switches
  const rowY = h * 0.3
  for (let i = 0; i < 3; i++) {
    const lx = (i - 1) * (w * 0.22)
    const lamp = new THREE.Mesh(
      new THREE.CylinderGeometry(0.024, 0.024, 0.026, 12),
      i === 0 ? mats.ledGreen : i === 1 ? mats.ledCyan : mats.valveRed
    )
    lamp.rotation.x = Math.PI / 2
    lamp.position.set(lx, rowY, d * 0.5 + 0.034)
    cab.add(lamp)
  }

  // Emergency stop knob & latch
  const eStop = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.03, 0.036, 14), mats.valveRed)
  eStop.rotation.x = Math.PI / 2
  eStop.position.set(-w * 0.22, h * 0.15, d * 0.5 + 0.04)
  cab.add(eStop)

  const latch = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.12, 0.028), mats.navySkid)
  latch.position.set(w * 0.38, h * 0.5, d * 0.5 + 0.038)
  cab.add(latch)

  // Bottom brass cable glands
  for (let i = 0; i < 3; i++) {
    const gx = (i - 1) * (w * 0.24)
    const gland = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.024, 0.06, 8), mats.brass)
    gland.position.set(gx, -0.02, 0)
    cab.add(gland)
  }

  parent.add(cab)
  return cab
}

function addElectricMotor(parent, pos, radius, length, mats, orientation = 'vertical') {
  const m = new THREE.Group()
  m.position.set(pos[0], pos[1], pos[2])
  if (orientation === 'horizontal') m.rotation.z = Math.PI / 2

  // Stator core
  const core = setShadows(new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, length, 24), mats.slateMotor))
  m.add(core)

  // Radial cooling fins for unmistakable industrial motor silhouette
  const finCount = 14
  for (let i = 0; i < finCount; i++) {
    const a = (i / finCount) * Math.PI * 2
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.018, length * 0.72, radius * 0.28), mats.navySkid)
    fin.position.set(Math.cos(a) * radius * 0.98, 0, Math.sin(a) * radius * 0.98)
    fin.rotation.y = -a + Math.PI / 2
    m.add(fin)
  }

  // Fan cowl endbell
  const cowl = setShadows(new THREE.Mesh(new THREE.CylinderGeometry(radius * 1.03, radius * 1.03, length * 0.28, 20), mats.navySkid))
  cowl.position.y = length * 0.48
  m.add(cowl)

  const cowlCap = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.72, radius * 1.02, 0.08, 20), mats.navySkid)
  cowlCap.position.y = length * 0.65
  m.add(cowlCap)

  // Terminal junction box
  const term = setShadows(new THREE.Mesh(new THREE.BoxGeometry(radius * 0.78, length * 0.34, radius * 0.56), mats.navySkid))
  term.position.set(0, -length * 0.05, radius * 1.06)
  m.add(term)

  parent.add(m)
  return m
}

function addNameplate(parent, pos, rotY, width, height, texture, mats) {
  const plate = new THREE.Group()
  plate.position.set(pos[0], pos[1], pos[2])
  plate.rotation.y = rotY
  const backing = new THREE.Mesh(new THREE.BoxGeometry(width + 0.02, height + 0.02, 0.02), mats.stainlessDark)
  plate.add(backing)
  const face = new THREE.Mesh(
    new THREE.PlaneGeometry(width, height),
    new THREE.MeshStandardMaterial({ map: texture, roughness: 0.32, metalness: 0.25 })
  )
  face.position.z = 0.012
  plate.add(face)
  parent.add(plate)
}

function finalizeMachine(group, meta, bolts, boltMat, targetSize = 3.55, animatedParts = []) {
  bolts.build(group, boltMat)

  group.updateMatrixWorld(true)
  const box = new THREE.Box3().setFromObject(group)
  const size = new THREE.Vector3()
  const center = new THREE.Vector3()
  box.getSize(size)
  box.getCenter(center)

  // Uniform fit inside a clean 3D showcase envelope (neither tall nor wide units ever clip)
  const maxDim = Math.max(size.x * 0.88, size.y, size.z * 0.88, 0.001)
  const scale = targetSize / maxDim

  // Re-pivot inner content so bottom-center rests strictly at (0, 0, 0)
  const wrapper = new THREE.Group()
  wrapper.name = `equipment-${meta.id}`
  group.position.set(-center.x * scale, -box.min.y * scale, -center.z * scale)
  group.scale.setScalar(scale)
  wrapper.add(group)

  // Base resting orientation (hero 3/4 view)
  wrapper.userData = {
    ...meta,
    baseRotY: meta.baseRotY ?? -0.42,
    animatedParts,
    radius: (Math.hypot(size.x, size.z) * scale) * 0.5,
  }
  return wrapper
}

// ── 1. Reverse Osmosis (RO) Plant Equipment ─────────────────────────────────

function buildROPlant(mats, radialSegs) {
  const g = new THREE.Group()
  const bolts = makeBoltCollector()
  const deckY = addSkidFrame(g, 3.1, 1.55, 0.26, mats)

  // Heavy welded steel rack holding 3 horizontal spiral-wound RO membrane vessels
  const rackX = [-1.05, 0, 1.05]
  for (const x of rackX) {
    const legF = setShadows(new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.15, 0.08), mats.navySkid))
    legF.position.set(x, deckY + 1.075, -0.05)
    g.add(legF)
    const legB = legF.clone()
    legB.position.z = -0.52
    g.add(legB)
    const topTie = setShadows(new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.07, 0.55), mats.navySkid))
    topTie.position.set(x, deckY + 2.12, -0.285)
    g.add(topTie)
  }

  // 3 horizontal membrane pressure vessels (top cutaway vessel reveals spiral RO membrane element!)
  const vesselY = [deckY + 0.92, deckY + 1.46, deckY + 2.0]
  vesselY.forEach((vy, idx) => {
    const isCutaway = idx === 2
    const vLen = 2.55
    const vR = 0.2
    const vz = -0.285

    if (isCutaway) {
      // Inner wound RO membrane cartridge + permeate core tube
      const coreTube = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, vLen + 0.14, 16), mats.membraneCore)
      coreTube.rotation.z = Math.PI / 2
      coreTube.position.set(0, vy, vz)
      g.add(coreTube)

      const elem1 = setShadows(new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 1.05, radialSegs), mats.membraneWrap))
      elem1.rotation.z = Math.PI / 2
      elem1.position.set(-0.56, vy, vz)
      g.add(elem1)

      const elem2 = elem1.clone()
      elem2.position.x = 0.56
      g.add(elem2)

      // Brine seal divider ring
      const seal = new THREE.Mesh(new THREE.TorusGeometry(0.152, 0.018, 10, 24), mats.rubber)
      seal.rotation.y = Math.PI / 2
      seal.position.set(0, vy, vz)
      g.add(seal)

      // Transparent glass shell so membrane internals read crisply
      const shell = new THREE.Mesh(new THREE.CylinderGeometry(vR, vR, vLen, radialSegs), mats.glassShell)
      shell.rotation.z = Math.PI / 2
      shell.position.set(0, vy, vz)
      shell.renderOrder = 4
      g.add(shell)
    } else {
      const shell = setShadows(new THREE.Mesh(new THREE.CylinderGeometry(vR, vR, vLen, radialSegs), idx === 1 ? mats.frpBlue : mats.stainless))
      shell.rotation.z = Math.PI / 2
      shell.position.set(0, vy, vz)
      g.add(shell)
    }

    // Stainless end-caps + bolted flanges
    for (const sx of [-vLen / 2, vLen / 2]) {
      const endCap = setShadows(new THREE.Mesh(new THREE.CylinderGeometry(vR * 1.04, vR * 1.04, 0.14, 24), mats.stainlessDark))
      endCap.rotation.z = Math.PI / 2
      endCap.position.set(sx, vy, vz)
      g.add(endCap)
      addBoltedFlange(g, new THREE.Vector3(sx + Math.sign(sx) * 0.08, vy, vz), new THREE.Vector3(1, 0, 0), vR * 0.92, 0.04, 6, mats, bolts)
    }

    // Saddle clamp straps at x = -0.82, 0.82
    for (const cx of [-0.82, 0.82]) {
      const strap = new THREE.Mesh(new THREE.TorusGeometry(vR + 0.012, 0.018, 8, 24), mats.rubber)
      strap.rotation.y = Math.PI / 2
      strap.position.set(cx, vy, vz)
      g.add(strap)
      const cradle = setShadows(new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.12, 0.44), mats.navySkid))
      cradle.position.set(cx, vy - vR - 0.01, vz)
      g.add(cradle)
    }
  })

  // Vertical multistage high-pressure centrifugal pump (front-left)
  const px = -1.08
  const pz = 0.36
  const pumpBase = setShadows(new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.14, 20), mats.navySkid))
  pumpBase.position.set(px, deckY + 0.07, pz)
  g.add(pumpBase)
  const pumpStack = setShadows(new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.92, 22), mats.stainless))
  pumpStack.position.set(px, deckY + 0.6, pz)
  g.add(pumpStack)
  // Tie-rods on multistage pump stack
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.96, 8), mats.chrome)
    rod.position.set(px + Math.cos(a) * 0.19, deckY + 0.6, pz + Math.sin(a) * 0.19)
    g.add(rod)
  }
  addElectricMotor(g, [px, deckY + 1.42, pz], 0.17, 0.52, mats, 'vertical')

  // Transparent pleated cartridge pre-filter housing (front-center)
  const fx = -0.32
  const fz = 0.42
  const fHead = setShadows(new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.2, 0.14, 20), mats.frpBlue))
  fHead.position.set(fx, deckY + 1.15, fz)
  g.add(fHead)
  const fCart = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.115, 0.9, 24), mats.cartridge)
  fCart.position.set(fx, deckY + 0.64, fz)
  g.add(fCart)
  const fGlass = new THREE.Mesh(new THREE.CylinderGeometry(0.165, 0.165, 0.98, 24), mats.glassShell)
  fGlass.position.set(fx, deckY + 0.64, fz)
  fGlass.renderOrder = 4
  g.add(fGlass)
  const fBoot = setShadows(new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.19, 0.1, 20), mats.navySkid))
  fBoot.position.set(fx, deckY + 0.12, fz)
  g.add(fBoot)

  // PLC Electrical Control Cabinet (front-right)
  const hmiTex = createHmiTexture('RO-5000', '4.82', 'm³/h', 'TDS 14 ppm · Recovery 75%', mats.maxAnisotropy)
  addControlCabinet(g, [0.88, deckY + 0.12, 0.42], 0.86, 1.05, 0.36, mats, hmiTex)
  // Cabinet stand legs
  for (const sx of [0.56, 1.2]) {
    const leg = setShadows(new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.14, 0.28), mats.navySkid))
    leg.position.set(sx, deckY + 0.07, 0.42)
    g.add(leg)
  }

  // Curved stainless feed, permeate & reject piping manifold
  addPipeRun(g, [[px + 0.16, deckY + 0.34, pz], [fx - 0.16, deckY + 0.34, fz]], 0.055, mats.stainless, 14, 12, true, mats, bolts)
  addPipeRun(
    g,
    [
      [fx, deckY + 1.22, fz],
      [fx, deckY + 1.56, fz],
      [-1.36, deckY + 1.56, 0.15],
      [-1.36, deckY + 0.92, -0.285],
    ],
    0.048,
    mats.stainless,
    24,
    10
  )
  // Side manifold linking vessels on both ends
  addPipeRun(g, [[-1.38, vesselY[0], -0.285], [-1.38, vesselY[2], -0.285]], 0.052, mats.stainless, 12, 10)
  addPipeRun(g, [[1.38, vesselY[0], -0.285], [1.38, vesselY[2], -0.285]], 0.052, mats.stainlessDark, 12, 10)
  addPipeRun(g, [[1.38, vesselY[0], -0.285], [1.38, deckY + 0.4, 0.05], [1.18, deckY + 0.4, 0.1]], 0.045, mats.copper, 16, 10)

  // Valves & gauges
  addBallValve(g, [-0.7, deckY + 0.34, 0.39], [0, 0, 0], mats, 0.05, mats.valveBlue)
  addBallValve(g, [1.38, deckY + 1.2, -0.285], [0, 0, Math.PI / 2], mats, 0.048, mats.valveRed)
  addPressureGauge(g, [-0.32, deckY + 1.22, fz], 0, mats, 0.12)
  addPressureGauge(g, [-1.38, vesselY[2] + 0.08, -0.285], 0.25, mats, 0.14)

  // Nameplate on front skid rail
  const plateTex = createNameplateTexture('RO-5000', 'REVERSE OSMOSIS', '5,000 LPH', mats.maxAnisotropy)
  addNameplate(g, [0, deckY - 0.12, 0.785], 0, 0.92, 0.3, plateTex, mats)

  return finalizeMachine(g, { ...EQUIPMENT_CATALOG[0], baseRotY: -0.35 }, bolts, mats.boltMat, 3.65)
}

// ── 2. Water Filtration Vessels & Filter Tanks ──────────────────────────────

function buildFiltrationVessels(mats, radialSegs) {
  const g = new THREE.Group()
  const bolts = makeBoltCollector()
  const deckY = addSkidFrame(g, 2.7, 1.5, 0.24, mats)

  // Left tank: Brushed Stainless Steel Pressure Filter Vessel with top bolted manway
  const lx = -0.68
  const rTank = 0.48
  const cylH = 1.65
  const domeH = 0.28
  const tankCenterY = deckY + 0.42 + domeH + cylH * 0.5

  const steelGeo = addDishedVesselGeometry(rTank, cylH, domeH, radialSegs)
  const steelTank = setShadows(new THREE.Mesh(steelGeo, mats.stainless))
  steelTank.position.set(lx, tankCenterY, -0.08)
  g.add(steelTank)

  // Weld reinforcement bands
  for (const wy of [-cylH * 0.5, 0, cylH * 0.5]) {
    const band = new THREE.Mesh(new THREE.TorusGeometry(rTank + 0.004, 0.015, 8, radialSegs), mats.stainlessDark)
    band.rotation.x = Math.PI / 2
    band.position.set(lx, tankCenterY + wy, -0.08)
    g.add(band)
  }

  // Steel support skirt/legs
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + 0.3
    const leg = setShadows(new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.68, 0.08), mats.navySkid))
    leg.position.set(lx + Math.cos(a) * (rTank * 0.8), deckY + 0.34, -0.08 + Math.sin(a) * (rTank * 0.8))
    leg.rotation.y = -a + Math.PI / 2
    g.add(leg)
  }

  // Bolted top manway hatch
  const manwayY = tankCenterY + cylH * 0.5 + domeH + 0.1
  const neck = setShadows(new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.2, 0.2, 20), mats.stainlessDark))
  neck.position.set(lx, manwayY - 0.08, -0.08)
  g.add(neck)
  addBoltedFlange(g, new THREE.Vector3(lx, manwayY + 0.02, -0.08), new THREE.Vector3(0, 1, 0), 0.26, 0.055, 10, mats, bolts)

  // Front side oval inspection port hatch
  const hatch = setShadows(new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.08, 18), mats.stainlessDark))
  hatch.rotation.x = Math.PI / 2
  hatch.position.set(lx, deckY + 1.05, -0.08 + rTank + 0.01)
  g.add(hatch)
  addBoltedFlange(g, new THREE.Vector3(lx, deckY + 1.05, -0.08 + rTank + 0.045), new THREE.Vector3(0, 0, 1), 0.165, 0.036, 8, mats, bolts)

  // Right tank: Transparent Sight-Glass Media Filter Vessel (shows stratified anthracite/sand/gravel!)
  const rx = 0.68
  const mediaH = cylH * 0.78
  const mediaCyl = new THREE.Mesh(new THREE.CylinderGeometry(rTank * 0.91, rTank * 0.91, mediaH, radialSegs), mats.sandCarbon)
  mediaCyl.position.set(rx, tankCenterY - (cylH - mediaH) * 0.5, -0.08)
  g.add(mediaCyl)

  // Center riser distributor tube & slotted lateral head visible inside
  const riser = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, cylH + 0.35, 14), mats.stainlessDark)
  riser.position.set(rx, tankCenterY + 0.05, -0.08)
  g.add(riser)
  // Upper water layer above filter media
  const topWater = new THREE.Mesh(new THREE.CylinderGeometry(rTank * 0.9, rTank * 0.9, cylH * 0.18, radialSegs), mats.fluidBlue)
  topWater.position.set(rx, tankCenterY + cylH * 0.36, -0.08)
  topWater.renderOrder = 3
  g.add(topWater)

  // Outer clear borosilicate glass cylinder shell + blue FRP end caps
  const glassBody = new THREE.Mesh(new THREE.CylinderGeometry(rTank, rTank, cylH, radialSegs), mats.glassShell)
  glassBody.position.set(rx, tankCenterY, -0.08)
  glassBody.renderOrder = 4
  g.add(glassBody)

  const capGeoTop = new THREE.SphereGeometry(rTank, radialSegs, 14, 0, Math.PI * 2, 0, Math.PI * 0.5)
  const capTop = setShadows(new THREE.Mesh(capGeoTop, mats.frpBlue))
  capTop.scale.y = domeH / rTank
  capTop.position.set(rx, tankCenterY + cylH * 0.5, -0.08)
  g.add(capTop)

  const capBot = setShadows(new THREE.Mesh(capGeoTop, mats.frpBlue))
  capBot.scale.y = -domeH / rTank
  capBot.position.set(rx, tankCenterY - cylH * 0.5, -0.08)
  g.add(capBot)

  for (const wy of [-cylH * 0.5, cylH * 0.5]) {
    addBoltedFlange(g, new THREE.Vector3(rx, tankCenterY + wy, -0.08), new THREE.Vector3(0, 1, 0), rTank + 0.03, 0.048, 12, mats, bolts)
  }

  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + 0.8
    const leg = setShadows(new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.68, 0.08), mats.navySkid))
    leg.position.set(rx + Math.cos(a) * (rTank * 0.8), deckY + 0.34, -0.08 + Math.sin(a) * (rTank * 0.8))
    leg.rotation.y = -a + Math.PI / 2
    g.add(leg)
  }

  // Multi-port front piping tree + brass valves + gauges
  const pipeZ = 0.5
  addPipeRun(g, [[lx, tankCenterY + cylH * 0.5 + domeH + 0.08, -0.08], [lx, manwayY + 0.3, -0.08], [0, manwayY + 0.3, pipeZ - 0.1], [0, deckY + 0.5, pipeZ]], 0.056, mats.stainless, 30, 12)
  addPipeRun(g, [[rx, tankCenterY + cylH * 0.5 + domeH + 0.02, -0.08], [rx, manwayY + 0.3, -0.08], [0.22, manwayY + 0.3, pipeZ - 0.1]], 0.056, mats.stainless, 22, 12)
  // Horizontal interconnecting manifold
  addPipeRun(g, [[-1.12, deckY + 0.9, pipeZ], [1.12, deckY + 0.9, pipeZ]], 0.06, mats.stainless, 14, 12, true, mats, bolts)
  addPipeRun(g, [[-1.12, deckY + 1.5, pipeZ], [1.12, deckY + 1.5, pipeZ]], 0.054, mats.stainlessDark, 14, 12, true, mats, bolts)
  // Vertical bridges
  addPipeRun(g, [[-0.5, deckY + 0.45, pipeZ], [-0.5, deckY + 1.5, pipeZ]], 0.048, mats.stainless, 10, 10)
  addPipeRun(g, [[0.5, deckY + 0.45, pipeZ], [0.5, deckY + 1.5, pipeZ]], 0.048, mats.stainless, 10, 10)

  addGateWheelValve(g, [-0.5, deckY + 1.18, pipeZ], [0, 0, Math.PI / 2], mats, 0.058, mats.valveBlue)
  addGateWheelValve(g, [0.5, deckY + 1.18, pipeZ], [0, 0, Math.PI / 2], mats, 0.058, mats.valveRed)
  addBallValve(g, [0, deckY + 0.9, pipeZ], [0, 0, 0], mats, 0.058, mats.valveBlue)
  addPressureGauge(g, [-0.95, deckY + 1.55, pipeZ], 0, mats, 0.12)
  addPressureGauge(g, [0.95, deckY + 1.55, pipeZ], 0, mats, 0.12)

  const plateTex = createNameplateTexture('MMF-AC', 'FILTRATION TRAIN', 'DUAL VESSEL', mats.maxAnisotropy)
  addNameplate(g, [0, deckY - 0.12, 0.76], 0, 0.92, 0.28, plateTex, mats)

  return finalizeMachine(g, { ...EQUIPMENT_CATALOG[1], baseRotY: -0.32 }, bolts, mats.boltMat, 3.6)
}

// ── 3. Industrial Boiler Water Treatment Equipment ──────────────────────────

function buildBoilerTreatment(mats, radialSegs) {
  const g = new THREE.Group()
  const bolts = makeBoltCollector()
  const deckY = addSkidFrame(g, 2.85, 1.6, 0.26, mats)

  // Heavy vertical insulated deaerator / boiler feed pressure vessel
  const vx = -0.58
  const vz = -0.1
  const rV = 0.56
  const cylH = 1.95
  const domeH = 0.34
  const vCenterY = deckY + 0.45 + domeH + cylH * 0.5

  // Support skirt cylinder resting flush on deck
  const skirt = setShadows(new THREE.Mesh(new THREE.CylinderGeometry(rV * 0.88, rV * 0.96, 0.72, radialSegs), mats.navySkid))
  skirt.position.set(vx, deckY + 0.36, vz)
  g.add(skirt)

  const vesselGeo = addDishedVesselGeometry(rV, cylH, domeH, radialSegs)
  const vessel = setShadows(new THREE.Mesh(vesselGeo, mats.stainless))
  vessel.position.set(vx, vCenterY, vz)
  g.add(vessel)

  // Crisp navy boiler band trim + seam collars
  for (const by of [-0.72, 0.72]) {
    const band = new THREE.Mesh(new THREE.CylinderGeometry(rV + 0.012, rV + 0.012, 0.12, radialSegs), mats.navySkid)
    band.position.set(vx, vCenterY + by, vz)
    g.add(band)
  }

  // Top deaerator steam dome & bolted safety relief valve stack
  const topY = vCenterY + cylH * 0.5 + domeH
  const domeNeck = setShadows(new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.26, 0.26, 22), mats.stainlessDark))
  domeNeck.position.set(vx, topY + 0.1, vz)
  g.add(domeNeck)
  addBoltedFlange(g, new THREE.Vector3(vx, topY + 0.22, vz), new THREE.Vector3(0, 1, 0), 0.34, 0.06, 12, mats, bolts)

  // Brass safety relief valve on top
  const srv = setShadows(new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.088, 0.34, 16), mats.brass))
  srv.position.set(vx + 0.12, topY + 0.42, vz)
  g.add(srv)
  const srvCap = new THREE.Mesh(new THREE.ConeGeometry(0.082, 0.12, 16), mats.valveRed)
  srvCap.position.set(vx + 0.12, topY + 0.62, vz)
  g.add(srvCap)

  // Top vertical sight glass level gauge mounted to front-left edge of vessel
  const sgX = vx + rV + 0.12
  const sgY = vCenterY - 0.1
  for (const oy of [-0.55, 0.55]) {
    addPipeRun(g, [[vx + rV * 0.9, sgY + oy, vz + 0.18], [sgX, sgY + oy, vz + 0.18]], 0.036, mats.brass, 8, 10)
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.09, 0.09), mats.brass)
    arm.position.set(sgX, sgY + oy, vz + 0.18)
    g.add(arm)
  }
  const sgGlass = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.044, 1.08, 16), mats.glassShell)
  sgGlass.position.set(sgX, sgY, vz + 0.18)
  sgGlass.renderOrder = 4
  g.add(sgGlass)
  const sgFluid = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.034, 0.72, 14), mats.fluidBlue)
  sgFluid.position.set(sgX, sgY - 0.17, vz + 0.18)
  sgFluid.renderOrder = 3
  g.add(sgFluid)

  // Translucent chemical dosing tank (oxygen scavenger / phosphate) + top agitator mixer motor (right side)
  const tx = 0.78
  const tz = -0.18
  const tR = 0.34
  const tH = 1.05
  const tStand = setShadows(new THREE.Mesh(new THREE.CylinderGeometry(tR + 0.02, tR + 0.04, 0.22, 20), mats.navySkid))
  tStand.position.set(tx, deckY + 0.11, tz)
  g.add(tStand)
  const tFluid = new THREE.Mesh(new THREE.CylinderGeometry(tR * 0.9, tR * 0.9, tH * 0.68, 22), mats.fluidBlue)
  tFluid.position.set(tx, deckY + 0.22 + tH * 0.35, tz)
  tFluid.renderOrder = 3
  g.add(tFluid)
  const tShell = new THREE.Mesh(new THREE.CylinderGeometry(tR, tR, tH, 24), mats.glassShell)
  tShell.position.set(tx, deckY + 0.22 + tH * 0.5, tz)
  tShell.renderOrder = 4
  g.add(tShell)
  // Rib rings
  for (const ry of [0.3, 0.65, 1.0]) {
    const rib = new THREE.Mesh(new THREE.TorusGeometry(tR + 0.008, 0.015, 8, 24), mats.frpLight)
    rib.rotation.x = Math.PI / 2
    rib.position.set(tx, deckY + 0.22 + ry, tz)
    g.add(rib)
  }
  const tLid = setShadows(new THREE.Mesh(new THREE.CylinderGeometry(tR + 0.03, tR + 0.03, 0.06, 24), mats.frpBlue))
  tLid.position.set(tx, deckY + 0.22 + tH + 0.03, tz)
  g.add(tLid)
  // Agitator shaft + motor on top of dosing tank
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.9, 10), mats.chrome)
  shaft.position.set(tx, deckY + 0.22 + tH * 0.55, tz)
  g.add(shaft)
  addElectricMotor(g, [tx, deckY + 0.22 + tH + 0.28, tz], 0.12, 0.34, mats, 'vertical')

  // Boiler feedwater horizontal pump (front-right)
  const fpx = 0.72
  const fpz = 0.44
  addElectricMotor(g, [fpx + 0.2, deckY + 0.28, fpz], 0.16, 0.48, mats, 'horizontal')
  const volute = setShadows(new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.22, 20), mats.stainlessDark))
  volute.rotation.z = Math.PI / 2
  volute.position.set(fpx - 0.22, deckY + 0.28, fpz)
  g.add(volute)
  const pumpBase = setShadows(new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.12, 0.38), mats.navySkid))
  pumpBase.position.set(fpx + 0.02, deckY + 0.06, fpz)
  g.add(pumpBase)

  // Feed manifold & dosing line connecting tank -> pump -> deaerator
  addPipeRun(
    g,
    [
      [vx + rV * 0.85, deckY + 0.92, vz + 0.18],
      [0.24, deckY + 0.92, 0.44],
      [fpx - 0.22, deckY + 0.48, fpz],
    ],
    0.052,
    mats.stainless,
    24,
    10
  )
  addPipeRun(g, [[fpx - 0.34, deckY + 0.28, fpz], [fpx - 0.55, deckY + 0.28, fpz], [fpx - 0.55, deckY + 0.28, 0.05]], 0.048, mats.stainlessDark, 16, 10)
  addPipeRun(g, [[tx, deckY + 0.32, tz + tR], [0.78, deckY + 0.32, 0.24], [0.42, deckY + 0.92, 0.24]], 0.026, mats.copper, 18, 8)

  addGateWheelValve(g, [0.24, deckY + 0.92, 0.44], [0, 0, 0], mats, 0.055, mats.valveRed)
  addPressureGauge(g, [vx, topY + 0.32, vz + 0.24], 0, mats, 0.14)
  addPressureGauge(g, [0.22, deckY + 0.98, 0.44], 0, mats, 0.12)

  const plateTex = createNameplateTexture('DA-200', 'BOILER TREATMENT', 'DEAERATOR SKID', mats.maxAnisotropy)
  addNameplate(g, [0, deckY - 0.12, 0.81], 0, 0.96, 0.3, plateTex, mats)

  return finalizeMachine(g, { ...EQUIPMENT_CATALOG[2], baseRotY: -0.3 }, bolts, mats.boltMat, 3.65)
}

// ── 4. Cooling Water Treatment System (Induced-Draft Cooling Tower) ─────────

function buildCoolingSystem(mats, radialSegs) {
  const g = new THREE.Group()
  const bolts = makeBoltCollector()
  const animatedParts = []

  // Heavy industrial cold-water basin resting directly on y = 0
  const bw = 2.45
  const bd = 2.05
  const basinH = 0.48
  const basin = setShadows(new THREE.Mesh(new THREE.BoxGeometry(bw, basinH, bd), mats.navySkid))
  basin.position.y = basinH * 0.5
  g.add(basin)

  // Basin inner water surface visible through edge lip
  const waterSurface = new THREE.Mesh(new THREE.PlaneGeometry(bw - 0.2, bd - 0.2), mats.fluidBlue)
  waterSurface.rotation.x = -Math.PI / 2
  waterSurface.position.y = basinH - 0.03
  g.add(waterSurface)

  // Main upper tower casing walls (recessed louver backing + real angled 3D slat banks)
  const towerW = 2.05
  const towerD = 1.65
  const towerH = 1.55
  const towerY = basinH + towerH * 0.5

  const coreBox = setShadows(new THREE.Mesh(new THREE.BoxGeometry(towerW - 0.1, towerH - 0.08, towerD - 0.1), mats.louverBacking))
  coreBox.position.y = towerY
  g.add(coreBox)

  // Corner structural steel columns
  for (const sx of [-towerW / 2, towerW / 2]) {
    for (const sz of [-towerD / 2, towerD / 2]) {
      const col = setShadows(new THREE.Mesh(new THREE.BoxGeometry(0.14, towerH + 0.08, 0.14), mats.stainlessDark))
      col.position.set(sx, towerY, sz)
      g.add(col)
    }
  }

  // Real physical horizontal angled louver slats on front & back faces
  const slatCount = 7
  for (const faceZ of [-towerD / 2, towerD / 2]) {
    for (let i = 0; i < slatCount; i++) {
      const sy = basinH + 0.18 + (i / (slatCount - 1)) * (towerH - 0.52)
      const slat = setShadows(new THREE.Mesh(new THREE.BoxGeometry(towerW - 0.14, 0.038, 0.13), mats.frpLight))
      slat.position.set(0, sy, faceZ)
      slat.rotation.x = faceZ > 0 ? 0.55 : -0.55
      g.add(slat)
    }
  }

  // Upper FRP water-blue fascia band
  const fascia = setShadows(new THREE.Mesh(new THREE.BoxGeometry(towerW + 0.12, 0.34, towerD + 0.12), mats.frpBlue))
  fascia.position.y = basinH + towerH + 0.08
  g.add(fascia)

  // Top fan deck slab
  const deckTopY = basinH + towerH + 0.28
  const fanDeck = setShadows(new THREE.Mesh(new THREE.BoxGeometry(towerW + 0.18, 0.08, towerD + 0.18), mats.stainlessDark))
  fanDeck.position.y = deckTopY
  g.add(fanDeck)

  // Contoured cylindrical induced-draft fan shroud (Lathe profile)
  const shroudPts = [
    new THREE.Vector2(0.56, 0),
    new THREE.Vector2(0.62, 0.08),
    new THREE.Vector2(0.58, 0.34),
    new THREE.Vector2(0.64, 0.52),
    new THREE.Vector2(0.68, 0.56),
    new THREE.Vector2(0.6, 0.56),
    new THREE.Vector2(0.54, 0.34),
    new THREE.Vector2(0.52, 0.02),
  ]
  const shroudGeo = new THREE.LatheGeometry(shroudPts, radialSegs)
  const shroud = setShadows(new THREE.Mesh(shroudGeo, mats.frpLight))
  shroud.position.y = deckTopY + 0.04
  g.add(shroud)

  // Safety grille rings over fan stack
  for (const r of [0.22, 0.38, 0.54]) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(r, 0.012, 6, 28), mats.navySkid)
    ring.rotation.x = Math.PI / 2
    ring.position.y = deckTopY + 0.57
    g.add(ring)
  }

  // Animated 6-blade axial fan rotor inside shroud!
  const fanRotor = new THREE.Group()
  fanRotor.position.y = deckTopY + 0.3
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 0.12, 16), mats.navySkid)
  fanRotor.add(hub)
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2
    const bladeHolder = new THREE.Group()
    bladeHolder.rotation.y = a
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.018, 0.11), mats.stainless)
    blade.position.x = 0.29
    blade.rotation.x = 0.36
    bladeHolder.add(blade)
    fanRotor.add(bladeHolder)
  }
  g.add(fanRotor)
  animatedParts.push({ type: 'spinY', obj: fanRotor, speed: 3.4 })

  // Side hot-water riser manifold & cold-water outlet header with flanged valves
  addPipeRun(
    g,
    [
      [towerW / 2 + 0.32, basinH * 0.65, 0.35],
      [towerW / 2 + 0.32, deckTopY - 0.12, 0.35],
      [towerW / 2 - 0.02, deckTopY - 0.12, 0.35],
    ],
    0.078,
    mats.stainless,
    24,
    12,
    true,
    mats,
    bolts
  )
  addGateWheelValve(g, [towerW / 2 + 0.32, basinH + 0.55, 0.35], [0, 0, Math.PI / 2], mats, 0.072, mats.valveBlue)
  addPressureGauge(g, [towerW / 2 + 0.32, basinH + 1.15, 0.45], 0, mats, 0.12)

  // Compact cooling chemical dosing box mounted on opposite side
  const doseX = -towerW / 2 - 0.32
  const doseBox = setShadows(new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.62, 0.54), mats.cabinetGray))
  doseBox.position.set(doseX, basinH + 0.42, 0)
  g.add(doseBox)
  const hmiTex = createHmiTexture('CT-150', '840', 'µS/cm', 'Blowdown Auto · pH 7.4', mats.maxAnisotropy)
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 0.2), new THREE.MeshStandardMaterial({ map: hmiTex, roughness: 0.2 }))
  screen.rotation.y = -Math.PI / 2
  screen.position.set(doseX - 0.184, basinH + 0.52, 0)
  g.add(screen)

  // Nameplate on front fascia
  const plateTex = createNameplateTexture('CT-150', 'COOLING SYSTEM', 'INDUCED DRAFT', mats.maxAnisotropy)
  addNameplate(g, [0, basinH + towerH + 0.08, towerD / 2 + 0.07], 0, 1.04, 0.28, plateTex, mats)

  return finalizeMachine(g, { ...EQUIPMENT_CATALOG[3], baseRotY: -0.45 }, bolts, mats.boltMat, 3.55, animatedParts)
}

// ── 5. Water Softening Plant Equipment (Duplex FRP + Brine Tank) ────────────

function buildSoftenerPlant(mats, radialSegs) {
  const g = new THREE.Group()
  const bolts = makeBoltCollector()
  const deckY = addSkidFrame(g, 2.95, 1.48, 0.24, mats)

  // Duplex glossy water-blue FRP pressure softener vessels
  const rS = 0.36
  const cylH = 1.68
  const domeH = 0.26
  const vY = deckY + 0.04 + domeH + cylH * 0.5
  const positionsX = [-0.92, -0.02]

  positionsX.forEach((vx, idx) => {
    // Structural base ring
    const baseRing = setShadows(new THREE.Mesh(new THREE.CylinderGeometry(rS * 0.94, rS * 1.04, 0.16, radialSegs), mats.rubber))
    baseRing.position.set(vx, deckY + 0.08, -0.1)
    g.add(baseRing)

    if (idx === 1) {
      // Right softener vessel shows cutaway amber softening resin bed!
      const resin = new THREE.Mesh(new THREE.CylinderGeometry(rS * 0.89, rS * 0.89, cylH * 0.72, radialSegs), mats.cationResin)
      resin.position.set(vx, vY - cylH * 0.12, -0.1)
      g.add(resin)
      const shell = new THREE.Mesh(new THREE.CylinderGeometry(rS, rS, cylH, radialSegs), mats.glassShell)
      shell.position.set(vx, vY, -0.1)
      shell.renderOrder = 4
      g.add(shell)
      const topDome = setShadows(
        new THREE.Mesh(new THREE.SphereGeometry(rS, radialSegs, 14, 0, Math.PI * 2, 0, Math.PI * 0.5), mats.frpBlue)
      )
      topDome.scale.y = domeH / rS
      topDome.position.set(vx, vY + cylH * 0.5, -0.1)
      g.add(topDome)
      const botDome = setShadows(
        new THREE.Mesh(new THREE.SphereGeometry(rS, radialSegs, 14, 0, Math.PI * 2, 0, Math.PI * 0.5), mats.frpBlue)
      )
      botDome.scale.y = -domeH / rS
      botDome.position.set(vx, vY - cylH * 0.5, -0.1)
      g.add(botDome)
      for (const wy of [-cylH * 0.5, cylH * 0.5]) {
        addBoltedFlange(g, new THREE.Vector3(vx, vY + wy, -0.1), new THREE.Vector3(0, 1, 0), rS + 0.024, 0.042, 10, mats, bolts)
      }
    } else {
      const geo = addDishedVesselGeometry(rS, cylH, domeH, radialSegs)
      const vessel = setShadows(new THREE.Mesh(geo, mats.frpBlue))
      vessel.position.set(vx, vY, -0.1)
      g.add(vessel)
      // Polished stainless collar bands
      for (const by of [-cylH * 0.3, cylH * 0.3]) {
        const band = new THREE.Mesh(new THREE.TorusGeometry(rS + 0.008, 0.014, 8, radialSegs), mats.chrome)
        band.rotation.x = Math.PI / 2
        band.position.set(vx, vY + by, -0.1)
        g.add(band)
      }
    }

    // Automatic digital multi-port control valve head perched on top neck
    const headY = vY + cylH * 0.5 + domeH + 0.14
    const headBase = setShadows(new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.16, 16), mats.navySkid))
    headBase.position.set(vx, headY - 0.08, -0.1)
    g.add(headBase)
    const headBox = setShadows(new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.24, 0.3), mats.slateMotor))
    headBox.position.set(vx, headY + 0.1, -0.05)
    g.add(headBox)
    const lcd = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.08), mats.ledCyan)
    lcd.position.set(vx, headY + 0.13, 0.105)
    g.add(lcd)
  })

  // Side cylindrical brine salt tank with translucent liquid fill + cover lid (right)
  const bx = 0.94
  const bz = -0.06
  const bR = 0.42
  const bH = 1.25
  const brineBody = setShadows(new THREE.Mesh(new THREE.CylinderGeometry(bR, bR * 0.96, bH, radialSegs), mats.frpLight))
  brineBody.position.set(bx, deckY + bH * 0.5, bz)
  g.add(brineBody)
  const brineBand = new THREE.Mesh(new THREE.CylinderGeometry(bR + 0.012, bR + 0.012, 0.12, radialSegs), mats.frpBlue)
  brineBand.position.set(bx, deckY + bH * 0.65, bz)
  g.add(brineBand)
  const brineLid = setShadows(new THREE.Mesh(new THREE.CylinderGeometry(bR + 0.03, bR + 0.03, 0.075, radialSegs), mats.navySkid))
  brineLid.position.set(bx, deckY + bH + 0.03, bz)
  g.add(brineLid)

  // Copper/stainless bypass manifold in front with 3 lever ball valves & flowmeter
  const mZ = 0.46
  addPipeRun(g, [[-1.32, deckY + 1.0, mZ], [0.46, deckY + 1.0, mZ]], 0.05, mats.stainless, 14, 10, true, mats, bolts)
  addPipeRun(g, [[-1.32, deckY + 1.5, mZ], [0.46, deckY + 1.5, mZ]], 0.05, mats.copper, 14, 10, true, mats, bolts)
  addPipeRun(g, [[-0.92, deckY + 1.0, mZ], [-0.92, vY + cylH * 0.5 + domeH + 0.18, -0.05]], 0.04, mats.stainless, 16, 10)
  addPipeRun(g, [[-0.02, deckY + 1.0, mZ], [-0.02, vY + cylH * 0.5 + domeH + 0.18, -0.05]], 0.04, mats.stainless, 16, 10)
  // Brine suction line into right vessel control head
  addPipeRun(g, [[bx - 0.1, deckY + bH + 0.05, bz], [bx - 0.1, deckY + 1.9, bz], [0.16, deckY + 1.9, -0.05]], 0.024, mats.copper, 20, 8)

  addBallValve(g, [-0.52, deckY + 1.0, mZ], [0, 0, 0], mats, 0.048, mats.valveBlue)
  addBallValve(g, [-0.52, deckY + 1.5, mZ], [0, 0, 0], mats, 0.048, mats.valveRed)
  addBallValve(g, [0.22, deckY + 1.0, mZ], [0, 0, 0], mats, 0.048, mats.valveBlue)
  addPressureGauge(g, [-1.18, deckY + 1.55, mZ], 0, mats, 0.12)
  addPressureGauge(g, [0.34, deckY + 1.55, mZ], 0, mats, 0.12)

  const plateTex = createNameplateTexture('WS-DUPLEX', 'WATER SOFTENER', 'ION EXCHANGE', mats.maxAnisotropy)
  addNameplate(g, [0, deckY - 0.11, 0.75], 0, 0.94, 0.27, plateTex, mats)

  return finalizeMachine(g, { ...EQUIPMENT_CATALOG[4], baseRotY: -0.34 }, bolts, mats.boltMat, 3.6)
}

// ── 6. DM (Demineralization) Water Treatment Plant ──────────────────────────

function buildDMPlant(mats, radialSegs) {
  const g = new THREE.Group()
  const bolts = makeBoltCollector()
  const deckY = addSkidFrame(g, 3.25, 1.52, 0.24, mats)

  // Steel back support frame rack
  const backZ = -0.56
  for (const fx of [-1.45, -0.48, 0.48, 1.45]) {
    const post = setShadows(new THREE.Mesh(new THREE.BoxGeometry(0.075, 2.45, 0.075), mats.navySkid))
    post.position.set(fx, deckY + 1.225, backZ)
    g.add(post)
  }
  for (const hy of [deckY + 1.45, deckY + 2.38]) {
    const rail = setShadows(new THREE.Mesh(new THREE.BoxGeometry(2.98, 0.075, 0.075), mats.navySkid))
    rail.position.set(0, hy, backZ)
    g.add(rail)
  }

  // Tri-bed Demineralization Train: Cation (amber), Anion (cyan), Mixed Bed (dual layer!)
  const beds = [
    { x: -1.02, mat: mats.cationResin, cap: mats.frpBlue },
    { x: -0.18, mat: mats.anionResin, cap: mats.frpDarkCyan },
    { x: 0.66, mat: mats.mixedResin, cap: mats.stainless },
  ]
  const rDM = 0.3
  const cH = 1.62
  const dH = 0.22
  const cy = deckY + 0.32 + dH + cH * 0.5

  for (const b of beds) {
    // Support legs
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2 + 0.5
      const leg = setShadows(new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.038, 0.42, 10), mats.navySkid))
      leg.position.set(b.x + Math.cos(a) * (rDM * 0.78), deckY + 0.21, -0.05 + Math.sin(a) * (rDM * 0.78))
      g.add(leg)
    }
    // Inner visible ion-exchange resin bed
    const resin = new THREE.Mesh(new THREE.CylinderGeometry(rDM * 0.89, rDM * 0.89, cH * 0.82, radialSegs), b.mat)
    resin.position.set(b.x, cy - cH * 0.07, -0.05)
    g.add(resin)
    // Transparent borosilicate vessel wall
    const wall = new THREE.Mesh(new THREE.CylinderGeometry(rDM, rDM, cH, radialSegs), mats.glassShell)
    wall.position.set(b.x, cy, -0.05)
    wall.renderOrder = 4
    g.add(wall)
    // Top & bottom dished heads
    const domeGeo = new THREE.SphereGeometry(rDM, radialSegs, 14, 0, Math.PI * 2, 0, Math.PI * 0.5)
    const topD = setShadows(new THREE.Mesh(domeGeo, b.cap))
    topD.scale.y = dH / rDM
    topD.position.set(b.x, cy + cH * 0.5, -0.05)
    g.add(topD)
    const botD = setShadows(new THREE.Mesh(domeGeo, b.cap))
    botD.scale.y = -dH / rDM
    botD.position.set(b.x, cy - cH * 0.5, -0.05)
    g.add(botD)
    // Top & bottom bolted collar flanges
    for (const fy of [-cH * 0.5, cH * 0.5]) {
      addBoltedFlange(g, new THREE.Vector3(b.x, cy + fy, -0.05), new THREE.Vector3(0, 1, 0), rDM + 0.025, 0.04, 10, mats, bolts)
    }
    // Overhead interconnection pipe to regeneration header
    addPipeRun(g, [[b.x, cy + cH * 0.5 + dH, -0.05], [b.x, deckY + 2.48, -0.05], [b.x, deckY + 2.48, backZ + 0.14]], 0.038, mats.stainless, 16, 10)
    // Front lower sampling valve
    addBallValve(g, [b.x, deckY + 0.65, 0.34], [0, 0, Math.PI / 2], mats, 0.032, mats.valveBlue)
  }

  // Horizontal upper stainless regeneration header
  addPipeRun(g, [[-1.35, deckY + 2.48, backZ + 0.14], [1.05, deckY + 2.48, backZ + 0.14]], 0.048, mats.stainless, 14, 10, true, mats, bolts)

  // Compact Conductivity Meter & Regeneration Control Cabinet (right flank)
  const hmiTex = createHmiTexture('DM-TRI', '0.05', 'µS/cm', 'Cation / Anion / Mixed', mats.maxAnisotropy)
  addControlCabinet(g, [1.26, deckY + 0.92, -0.1], 0.56, 0.88, 0.3, mats, hmiTex)
  // Chemical regeneration tank below cabinet
  const regenTank = setShadows(new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.68, 0.52), mats.glassShell))
  regenTank.position.set(1.26, deckY + 0.34, -0.06)
  regenTank.renderOrder = 4
  g.add(regenTank)
  const regenLiq = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.44, 0.46), mats.fluidAmber)
  regenLiq.position.set(1.26, deckY + 0.24, -0.06)
  regenLiq.renderOrder = 3
  g.add(regenLiq)

  addPressureGauge(g, [-1.25, deckY + 2.54, backZ + 0.22], 0, mats, 0.1)
  addPressureGauge(g, [0.95, deckY + 2.54, backZ + 0.22], 0, mats, 0.1)

  const plateTex = createNameplateTexture('DM-TRI', 'DEMINERALIZER', '0.05 µS/cm PURE', mats.maxAnisotropy)
  addNameplate(g, [0, deckY - 0.11, 0.77], 0, 0.96, 0.27, plateTex, mats)

  return finalizeMachine(g, { ...EQUIPMENT_CATALOG[5], baseRotY: -0.32 }, bolts, mats.boltMat, 3.7)
}

// ── 7. Industrial Water Pumps, Pipes & Filtration Skid ──────────────────────

function buildPumpPipingSkid(mats, radialSegs) {
  const g = new THREE.Group()
  const bolts = makeBoltCollector()
  const deckY = addSkidFrame(g, 3.05, 1.65, 0.26, mats)

  // Duplex heavy-duty horizontal stainless centrifugal pumps coupled to finned electric motors
  for (const pz of [-0.36, 0.36]) {
    // Sub-baseplate
    const sub = setShadows(new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.1, 0.44), mats.navySkid))
    sub.position.set(0.32, deckY + 0.05, pz)
    g.add(sub)

    // Finned TEFC electric motor
    addElectricMotor(g, [0.76, deckY + 0.34, pz], 0.21, 0.68, mats, 'horizontal')
    // Motor feet
    for (const fx of [0.58, 0.94]) {
      const foot = setShadows(new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.34), mats.navySkid))
      foot.position.set(fx, deckY + 0.15, pz)
      g.add(foot)
    }

    // Coupling guard
    const guard = setShadows(new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.26, 14), mats.brass))
    guard.rotation.z = Math.PI / 2
    guard.position.set(0.3, deckY + 0.34, pz)
    g.add(guard)

    // Centrifugal stainless volute casing + multistage diffuser barrel
    const barrel = setShadows(new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.42, radialSegs), mats.stainless))
    barrel.rotation.z = Math.PI / 2
    barrel.position.set(-0.08, deckY + 0.34, pz)
    g.add(barrel)

    // Flanged suction eye (facing -X)
    addBoltedFlange(g, new THREE.Vector3(-0.32, deckY + 0.34, pz), new THREE.Vector3(1, 0, 0), 0.17, 0.045, 8, mats, bolts)
    // Vertical discharge riser flange
    addPipeRun(g, [[-0.08, deckY + 0.56, pz], [-0.08, deckY + 1.18, pz]], 0.068, mats.stainless, 10, 12, true, mats, bolts)
    addGateWheelValve(g, [-0.08, deckY + 0.88, pz], [0, 0, Math.PI / 2], mats, 0.066, pz > 0 ? mats.valveBlue : mats.valveRed)
  }

  // Twin vertical transparent inline cartridge filter housings (left side)
  for (const fz of [-0.36, 0.36]) {
    const fx = -0.96
    const stand = setShadows(new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.2, 0.12, 18), mats.navySkid))
    stand.position.set(fx, deckY + 0.06, fz)
    g.add(stand)
    const cart = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 1.04, 24), mats.cartridge)
    cart.position.set(fx, deckY + 0.65, fz)
    g.add(cart)
    const housing = new THREE.Mesh(new THREE.CylinderGeometry(0.175, 0.175, 1.14, 24), mats.glassShell)
    housing.position.set(fx, deckY + 0.65, fz)
    housing.renderOrder = 4
    g.add(housing)
    const topCap = setShadows(new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.12, 22), mats.frpBlue))
    topCap.position.set(fx, deckY + 1.24, fz)
    g.add(topCap)
    addBoltedFlange(g, new THREE.Vector3(fx, deckY + 1.18, fz), new THREE.Vector3(0, 1, 0), 0.22, 0.04, 8, mats, bolts)

    // Suction cross pipe to pump eye
    addPipeRun(g, [[fx + 0.17, deckY + 0.34, fz], [-0.32, deckY + 0.34, fz]], 0.068, mats.stainlessDark, 10, 12)
  }

  // Overhead common discharge header tying both pumps + flanged outlet + twin BAR gauges
  addPipeRun(g, [[-0.08, deckY + 1.18, -0.64], [-0.08, deckY + 1.18, 0.64]], 0.086, mats.stainless, 14, 14, true, mats, bolts)
  // Inlet suction header linking both filter housings
  addPipeRun(g, [[-0.96, deckY + 1.32, -0.64], [-0.96, deckY + 1.32, 0.64]], 0.08, mats.frpDarkCyan, 14, 14, true, mats, bolts)
  // Overhead pressure relief cross-bridge with gauge rack
  addPipeRun(g, [[-0.96, deckY + 1.32, 0], [-0.08, deckY + 1.18, 0]], 0.04, mats.copper, 12, 10)
  addPressureGauge(g, [-0.08, deckY + 1.26, 0.36], 0, mats, 0.15)
  addPressureGauge(g, [-0.08, deckY + 1.26, -0.36], 0, mats, 0.15)
  addPressureGauge(g, [-0.96, deckY + 1.38, 0], 0, mats, 0.14)

  const plateTex = createNameplateTexture('HP-DUPLEX', 'PUMP & PIPING', 'MULTISTAGE SKID', mats.maxAnisotropy)
  addNameplate(g, [0, deckY - 0.12, 0.835], 0, 0.96, 0.28, plateTex, mats)

  return finalizeMachine(g, { ...EQUIPMENT_CATALOG[6], baseRotY: -0.52 }, bolts, mats.boltMat, 3.65)
}

// ── Master Builder ──────────────────────────────────────────────────────────

export function buildEquipmentCollection({ maxAnisotropy = 4, isCompact = false } = {}) {
  const radialSegs = isCompact ? 18 : 28
  const mats = createIndustrialMaterials(maxAnisotropy)

  const models = [
    buildROPlant(mats, radialSegs),
    buildFiltrationVessels(mats, radialSegs),
    buildBoilerTreatment(mats, radialSegs),
    buildCoolingSystem(mats, radialSegs),
    buildSoftenerPlant(mats, radialSegs),
    buildDMPlant(mats, radialSegs),
    buildPumpPipingSkid(mats, radialSegs),
  ]

  return { models, materials: mats }
}

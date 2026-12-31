// 10 distinct CAD-grade procedural 3D industrial water treatment assemblies
// mapped 1:1 to Water Bird's services in src/data/services.js.
import * as THREE from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { createBrushedTexture, createContactShadow, createGaugeTexture } from './waterUtils.js'

export const SERVICE_3D_META = {
  'boiler-water-treatment': { code: 'DA-200', tag: 'Thermal Deaerator & Dosing', tint: '#0d4a7a', glow: '#38bdf8', baseRotY: -0.34 },
  'cooling-water-treatment': { code: 'CT-150', tag: 'Induced-Draft Cooling Tower', tint: '#0a4468', glow: '#22d3ee', baseRotY: -0.44 },
  'swimming-pool-treatment': { code: 'SP-400', tag: 'Pool Basin & Sand Filtration', tint: '#08527a', glow: '#38bdf8', baseRotY: -0.48 },
  'drinking-water-treatment': { code: 'DW-800', tag: 'UV Sterilization & Purification', tint: '#0b4b75', glow: '#7dd3fc', baseRotY: -0.36 },
  'waste-water-treatment': { code: 'WWTP-1000', tag: 'Clarifier & Aeration Plant', tint: '#09395a', glow: '#0ea5e9', baseRotY: -0.46 },
  'softening-plant': { code: 'WS-DUPLEX', tag: 'Ion-Exchange Softener Skid', tint: '#0a4673', glow: '#38bdf8', baseRotY: -0.32 },
  'water-proofing': { code: 'WP-SHIELD', tag: 'Multi-Layer Barrier System', tint: '#0e3b5c', glow: '#06b6d4', baseRotY: -0.52 },
  coolants: { code: 'CL-LOOP', tag: 'Heat-Exchanger Coolant Loop', tint: '#094366', glow: '#22d3ee', baseRotY: -0.4 },
  'ro-plant': { code: 'RO-5000', tag: 'High-Pressure Membrane Skid', tint: '#0a4b7d', glow: '#38bdf8', baseRotY: -0.34 },
  'dm-plant': { code: 'DM-TRI', tag: 'Cation, Anion & Mixed-Bed Train', tint: '#083f69', glow: '#7dd3fc', baseRotY: -0.32 },
}

export function createServiceEnvMap(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer)
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
  pmrem.dispose()
  return envTex
}

// ── Procedural Canvas Textures ──────────────────────────────────────────────

function makeCanvasTex(w, h, draw, { isColor = true, anisotropy = 4 } = {}) {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  draw(canvas.getContext('2d'), w, h)
  const tex = new THREE.CanvasTexture(canvas)
  if (isColor) tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = anisotropy
  return tex
}

function createNameplateTex(code, label, spec, anisotropy) {
  return makeCanvasTex(
    512,
    192,
    (ctx, w, h) => {
      const grad = ctx.createLinearGradient(0, 0, w, h)
      grad.addColorStop(0, '#071c32')
      grad.addColorStop(1, '#103558')
      ctx.fillStyle = grad
      ctx.fillRect(0, 0, w, h)
      ctx.strokeStyle = '#38bdf8'
      ctx.lineWidth = 6
      ctx.strokeRect(10, 10, w - 20, h - 20)
      ctx.fillStyle = '#cbd5e1'
      for (const [rx, ry] of [[28, 28], [w - 28, 28], [28, h - 28], [w - 28, h - 28]]) {
        ctx.beginPath()
        ctx.arc(rx, ry, 5.5, 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.fillStyle = '#7dd3fc'
      ctx.font = '700 22px sans-serif'
      ctx.textAlign = 'center'
      ctx.fillText('WATER BIRD ENGINEERING', w / 2, 54)
      ctx.fillStyle = '#ffffff'
      ctx.font = '800 46px sans-serif'
      ctx.fillText(code, w / 2, 114)
      ctx.fillStyle = '#bae6fd'
      ctx.font = '600 19px sans-serif'
      ctx.fillText(`${label}  ·  ${spec}`, w / 2, 154)
    },
    { isColor: true, anisotropy }
  )
}

function createHmiTex(title, value, unit, sub, anisotropy) {
  return makeCanvasTex(
    320,
    220,
    (ctx, w, h) => {
      ctx.fillStyle = '#06182a'
      ctx.fillRect(0, 0, w, h)
      ctx.fillStyle = '#0e365c'
      ctx.fillRect(0, 0, w, 40)
      ctx.fillStyle = '#7dd3fc'
      ctx.font = '700 15px sans-serif'
      ctx.fillText('WATER BIRD PLC', 16, 26)
      ctx.fillStyle = '#e0f2fe'
      ctx.font = '600 14px sans-serif'
      ctx.textAlign = 'right'
      ctx.fillText(title, w - 16, 26)
      ctx.textAlign = 'left'

      ctx.fillStyle = '#0c2944'
      ctx.fillRect(16, 56, w - 32, 86)
      ctx.strokeStyle = '#1e5b8a'
      ctx.lineWidth = 2
      ctx.strokeRect(16, 56, w - 32, 86)
      ctx.fillStyle = '#38bdf8'
      ctx.font = '700 44px monospace'
      ctx.fillText(value, 28, 110)
      ctx.fillStyle = '#bae6fd'
      ctx.font = '600 19px sans-serif'
      ctx.fillText(unit, 192, 110)
      ctx.fillStyle = '#94a3b8'
      ctx.font = '500 13px sans-serif'
      ctx.fillText(sub, 28, 134)

      const bars = [0.55, 0.72, 0.64, 0.85, 0.78, 0.92, 0.75, 0.84, 0.88, 0.8]
      for (let i = 0; i < bars.length; i++) {
        const bx = 20 + i * 28
        const bh = Math.round(bars[i] * 42)
        ctx.fillStyle = i >= 8 ? '#38bdf8' : '#0284c7'
        ctx.fillRect(bx, h - 18 - bh, 18, bh)
      }
    },
    { isColor: true, anisotropy }
  )
}

function createMediaStrataTex(layers, anisotropy) {
  return makeCanvasTex(
    256,
    512,
    (ctx, w, h) => {
      let y = 0
      for (const layer of layers) {
        const lh = Math.round(layer.frac * h)
        ctx.fillStyle = layer.color
        ctx.fillRect(0, y, w, lh)
        const count = Math.round(lh * 4.8)
        for (let i = 0; i < count; i++) {
          const sx = (i * 73 + y * 19) % w
          const sy = y + ((i * 41 + sx * 7) % Math.max(lh, 1))
          const r = 1 + (i % 3) * 0.7
          ctx.fillStyle = i % 2 === 0 ? layer.light : layer.dark
          ctx.fillRect(sx, sy, r, r)
        }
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

function createCartridgeTex(anisotropy) {
  return makeCanvasTex(
    256,
    256,
    (ctx, w, h) => {
      ctx.fillStyle = '#edf3f8'
      ctx.fillRect(0, 0, w, h)
      const pw = w / 30
      for (let i = 0; i < 30; i++) {
        const x = i * pw
        const g = ctx.createLinearGradient(x, 0, x + pw, 0)
        g.addColorStop(0, '#bfd0df')
        g.addColorStop(0.5, '#f8fbff')
        g.addColorStop(1, '#aec2d4')
        ctx.fillStyle = g
        ctx.fillRect(x, 0, pw, h)
      }
      for (const by of [64, 128, 192]) {
        ctx.fillStyle = 'rgba(13, 38, 66, 0.14)'
        ctx.fillRect(0, by, w, 4)
      }
    },
    { isColor: true, anisotropy }
  )
}

function createLouverTex(anisotropy) {
  return makeCanvasTex(
    256,
    256,
    (ctx, w, h) => {
      ctx.fillStyle = '#081e33'
      ctx.fillRect(0, 0, w, h)
      for (let y = 0; y < h; y += 16) {
        ctx.fillStyle = '#153a5d'
        ctx.fillRect(0, y, w, 6)
        ctx.fillStyle = '#051320'
        ctx.fillRect(0, y + 6, w, 10)
      }
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.18)'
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

function createTileTex(anisotropy) {
  return makeCanvasTex(
    256,
    256,
    (ctx, w, h) => {
      ctx.fillStyle = '#0e5880'
      ctx.fillRect(0, 0, w, h)
      const step = 32
      for (let y = 0; y < h; y += step) {
        for (let x = 0; x < w; x += step) {
          const alt = ((x / step) + (y / step)) % 2 === 0
          ctx.fillStyle = alt ? '#116998' : '#187bb0'
          ctx.fillRect(x + 2, y + 2, step - 4, step - 4)
        }
      }
      ctx.strokeStyle = 'rgba(200, 240, 255, 0.35)'
      ctx.lineWidth = 2
      for (let i = 0; i <= w; i += step) {
        ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, h); ctx.stroke()
        ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(w, i); ctx.stroke()
      }
    },
    { isColor: true, anisotropy }
  )
}

function createConcreteTex(anisotropy) {
  return makeCanvasTex(
    256,
    256,
    (ctx, w, h) => {
      ctx.fillStyle = '#738291'
      ctx.fillRect(0, 0, w, h)
      for (let i = 0; i < 2400; i++) {
        const x = (i * 97) % w
        const y = (i * 53 + x * 3) % h
        ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.1)' : 'rgba(15,28,42,0.14)'
        ctx.fillRect(x, y, 2 + (i % 3), 2 + (i % 2))
      }
    },
    { isColor: true, anisotropy }
  )
}

function createRadiatorFinTex(anisotropy) {
  return makeCanvasTex(
    256,
    256,
    (ctx, w, h) => {
      ctx.fillStyle = '#1b3147'
      ctx.fillRect(0, 0, w, h)
      for (let x = 0; x < w; x += 6) {
        ctx.fillStyle = '#a8bac9'
        ctx.fillRect(x, 0, 2, h)
        ctx.fillStyle = '#253c52'
        ctx.fillRect(x + 2, 0, 4, h)
      }
      for (let y = 0; y < h; y += 28) {
        ctx.fillStyle = '#6f8599'
        ctx.fillRect(0, y, w, 4)
      }
    },
    { isColor: true, anisotropy }
  )
}

// ── Shared Material Library ─────────────────────────────────────────────────

function createMaterials(maxAnisotropy) {
  const brushed = createBrushedTexture(maxAnisotropy)
  const gaugeTex = createGaugeTexture(maxAnisotropy)
  const cartridgeTex = createCartridgeTex(maxAnisotropy)
  const louverTex = createLouverTex(maxAnisotropy)
  const tileTex = createTileTex(maxAnisotropy)
  const concreteTex = createConcreteTex(maxAnisotropy)
  const finTex = createRadiatorFinTex(maxAnisotropy)

  const sandCarbonTex = createMediaStrataTex([
    { frac: 0.28, color: '#27313d', light: '#3b4858', dark: '#171f27' },
    { frac: 0.34, color: '#c8b89b', light: '#dfd2b8', dark: '#a69374' },
    { frac: 0.20, color: '#8d99a6', light: '#aab5c0', dark: '#6a7682' },
    { frac: 0.18, color: '#5c6670', light: '#798591', dark: '#3e464e' },
  ], maxAnisotropy)

  const cationTex = createMediaStrataTex([
    { frac: 0.78, color: '#c58a2d', light: '#e4b457', dark: '#936119' },
    { frac: 0.22, color: '#788492', light: '#99a5b3', dark: '#545f6c' },
  ], maxAnisotropy)

  const anionTex = createMediaStrataTex([
    { frac: 0.78, color: '#45a6c7', light: '#7cd0ea', dark: '#297a99' },
    { frac: 0.22, color: '#788492', light: '#99a5b3', dark: '#545f6c' },
  ], maxAnisotropy)

  const mixedTex = createMediaStrataTex([
    { frac: 0.38, color: '#c58a2d', light: '#e4b457', dark: '#936119' },
    { frac: 0.40, color: '#45a6c7', light: '#7cd0ea', dark: '#297a99' },
    { frac: 0.22, color: '#788492', light: '#99a5b3', dark: '#545f6c' },
  ], maxAnisotropy)

  return {
    stainless: new THREE.MeshPhysicalMaterial({
      color: '#dae3ed', metalness: 0.92, roughness: 0.22, bumpMap: brushed, bumpScale: 0.008, clearcoat: 0.3, clearcoatRoughness: 0.28,
    }),
    stainlessDark: new THREE.MeshStandardMaterial({
      color: '#8f9fb0', metalness: 0.88, roughness: 0.35, bumpMap: brushed, bumpScale: 0.006,
    }),
    chrome: new THREE.MeshStandardMaterial({ color: '#eef4fa', metalness: 0.98, roughness: 0.1 }),
    navySkid: new THREE.MeshStandardMaterial({ color: '#102d4c', metalness: 0.56, roughness: 0.42 }),
    slateMotor: new THREE.MeshStandardMaterial({ color: '#1b4166', metalness: 0.62, roughness: 0.36 }),
    cabinetGray: new THREE.MeshStandardMaterial({ color: '#d0dce8', metalness: 0.38, roughness: 0.46 }),
    brass: new THREE.MeshStandardMaterial({ color: '#c8974b', metalness: 0.86, roughness: 0.25 }),
    copper: new THREE.MeshStandardMaterial({ color: '#bd7650', metalness: 0.84, roughness: 0.28 }),
    valveRed: new THREE.MeshStandardMaterial({ color: '#c43b3b', metalness: 0.22, roughness: 0.42 }),
    valveBlue: new THREE.MeshStandardMaterial({ color: '#0284c7', metalness: 0.26, roughness: 0.36 }),
    frpBlue: new THREE.MeshPhysicalMaterial({ color: '#0c77b3', metalness: 0.14, roughness: 0.22, clearcoat: 0.92, clearcoatRoughness: 0.1 }),
    frpLight: new THREE.MeshPhysicalMaterial({ color: '#e6f0f8', metalness: 0.08, roughness: 0.26, clearcoat: 0.72, clearcoatRoughness: 0.18 }),
    frpDarkCyan: new THREE.MeshPhysicalMaterial({ color: '#0b5682', metalness: 0.2, roughness: 0.28, clearcoat: 0.76, clearcoatRoughness: 0.18 }),
    rubber: new THREE.MeshStandardMaterial({ color: '#131d27', metalness: 0.02, roughness: 0.88 }),
    concrete: new THREE.MeshStandardMaterial({ map: concreteTex, roughness: 0.9, metalness: 0.04 }),
    poolTile: new THREE.MeshStandardMaterial({ map: tileTex, roughness: 0.28, metalness: 0.08 }),
    bitumen: new THREE.MeshPhysicalMaterial({ color: '#111922', roughness: 0.36, metalness: 0.08, clearcoat: 0.65, clearcoatRoughness: 0.24 }),
    crystallineBarrier: new THREE.MeshPhysicalMaterial({
      color: '#0891b2', roughness: 0.2, metalness: 0.18, clearcoat: 0.85,
    }),
    radiatorFin: new THREE.MeshStandardMaterial({ map: finTex, metalness: 0.74, roughness: 0.38 }),
    glassShell: new THREE.MeshPhysicalMaterial({
      color: '#d4f2ff', metalness: 0.06, roughness: 0.04, transparent: true, opacity: 0.26, clearcoat: 1.0, clearcoatRoughness: 0.04, depthWrite: false,
    }),
    fluidBlue: new THREE.MeshPhysicalMaterial({
      color: '#1daae0', metalness: 0.02, roughness: 0.12, transparent: true, opacity: 0.66, clearcoat: 0.85, depthWrite: false,
    }),
    fluidCyan: new THREE.MeshPhysicalMaterial({
      color: '#22d3ee', metalness: 0.04, roughness: 0.12, transparent: true, opacity: 0.56, clearcoat: 0.9, depthWrite: false,
    }),
    fluidWastewater: new THREE.MeshPhysicalMaterial({
      color: '#2b6a7a', metalness: 0.04, roughness: 0.22, transparent: true, opacity: 0.76, depthWrite: false,
    }),
    fluidCoolant: new THREE.MeshPhysicalMaterial({
      color: '#06b6d4', metalness: 0.08, roughness: 0.14, transparent: true, opacity: 0.72, clearcoat: 0.85, depthWrite: false,
    }),
    uvGlow: new THREE.MeshStandardMaterial({
      color: '#e0f2fe', emissive: '#38bdf8', emissiveIntensity: 1.6, roughness: 0.12,
    }),
    cartridge: new THREE.MeshStandardMaterial({ map: cartridgeTex, roughness: 0.76, metalness: 0.02 }),
    sandCarbon: new THREE.MeshStandardMaterial({ map: sandCarbonTex, roughness: 0.88, metalness: 0.02 }),
    cationResin: new THREE.MeshStandardMaterial({ map: cationTex, roughness: 0.52, metalness: 0.04 }),
    anionResin: new THREE.MeshStandardMaterial({ map: anionTex, roughness: 0.48, metalness: 0.04 }),
    mixedResin: new THREE.MeshStandardMaterial({ map: mixedTex, roughness: 0.5, metalness: 0.04 }),
    louverBacking: new THREE.MeshStandardMaterial({ map: louverTex, roughness: 0.62, metalness: 0.24 }),
    gaugeFace: new THREE.MeshStandardMaterial({ map: gaugeTex, roughness: 0.28, metalness: 0.04 }),
    membraneWrap: new THREE.MeshPhysicalMaterial({ color: '#eef6fc', roughness: 0.28, metalness: 0.08, clearcoat: 0.5 }),
    membraneCore: new THREE.MeshStandardMaterial({ color: '#0e7490', roughness: 0.35, metalness: 0.2 }),
    boltMat: new THREE.MeshStandardMaterial({ color: '#cdd8e4', metalness: 0.94, roughness: 0.28 }),
    ledCyan: new THREE.MeshStandardMaterial({ color: '#38bdf8', emissive: '#0ea5e9', emissiveIntensity: 0.9, roughness: 0.2 }),
    ledGreen: new THREE.MeshStandardMaterial({ color: '#22c55e', emissive: '#16a34a', emissiveIntensity: 0.7, roughness: 0.2 }),
    maxAnisotropy,
  }
}

// ── Reusable CAD Sub-Assembly Helpers ───────────────────────────────────────

const _tmpMat = new THREE.Matrix4()
const _tmpPos = new THREE.Vector3()
const _tmpScale = new THREE.Vector3(1, 1, 1)
const _upY = new THREE.Vector3(0, 1, 0)

function setShadows(obj) {
  obj.castShadow = true
  obj.receiveShadow = true
  return obj
}

function makeBoltCollector() {
  const list = []
  return {
    add(x, y, z, normalVec, size = 0.03) {
      const q = new THREE.Quaternion().setFromUnitVectors(_upY, normalVec.clone().normalize())
      list.push({ x, y, z, q, size })
    },
    build(parent, mat) {
      if (!list.length) return
      const inst = new THREE.InstancedMesh(new THREE.CylinderGeometry(1, 1, 0.72, 6), mat, list.length)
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
  const q = new THREE.Quaternion().setFromUnitVectors(_upY, axis.clone().normalize())
  const g = new THREE.Group()
  g.position.copy(pos)
  g.quaternion.copy(q)
  g.add(setShadows(new THREE.Mesh(new THREE.CylinderGeometry(outerR, outerR, thickness, 22), mats.stainlessDark)))
  g.add(new THREE.Mesh(new THREE.CylinderGeometry(outerR * 0.88, outerR * 0.88, thickness * 0.35, 22), mats.rubber))
  if (bolts && boltCount > 0) {
    const boltR = outerR * 0.8
    const nWorld = new THREE.Vector3(0, 1, 0).applyQuaternion(q)
    for (let i = 0; i < boltCount; i++) {
      const a = (i / boltCount) * Math.PI * 2
      const pt = new THREE.Vector3(Math.cos(a) * boltR, thickness * 0.52, Math.sin(a) * boltR).applyQuaternion(q).add(pos)
      bolts.add(pt.x, pt.y, pt.z, nWorld, Math.max(0.015, outerR * 0.1))
    }
  }
  parent.add(g)
}

function addPipeRun(parent, pts, radius, mat, tubSegs = 24, radSegs = 12, endFlanges = false, mats = null, bolts = null) {
  const vecs = pts.map((p) => (p instanceof THREE.Vector3 ? p : new THREE.Vector3(p[0], p[1], p[2])))
  const curve = new THREE.CatmullRomCurve3(vecs, false, 'catmullrom', 0.18)
  const mesh = setShadows(new THREE.Mesh(new THREE.TubeGeometry(curve, tubSegs, radius, radSegs, false), mat))
  parent.add(mesh)
  if (endFlanges && mats) {
    addBoltedFlange(parent, vecs[0], curve.getTangent(0), radius * 1.85, radius * 0.72, 6, mats, bolts)
    addBoltedFlange(parent, vecs[vecs.length - 1], curve.getTangent(1), radius * 1.85, radius * 0.72, 6, mats, bolts)
  }
  return mesh
}

function addPressureGauge(parent, pos, rotY, mats, stemLen = 0.14) {
  const g = new THREE.Group()
  g.position.set(pos[0], pos[1], pos[2])
  g.rotation.y = rotY
  const stem = setShadows(new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, stemLen, 10), mats.brass))
  stem.position.y = stemLen * 0.5
  g.add(stem)
  const bodyR = 0.11
  const body = setShadows(new THREE.Mesh(new THREE.CylinderGeometry(bodyR, bodyR, 0.065, 22), mats.chrome))
  body.rotation.x = Math.PI / 2
  body.position.y = stemLen + bodyR * 0.85
  g.add(body)
  const dial = new THREE.Mesh(new THREE.CircleGeometry(bodyR * 0.86, 22), mats.gaugeFace)
  dial.position.set(0, stemLen + bodyR * 0.85, 0.035)
  g.add(dial)
  const glass = new THREE.Mesh(new THREE.CircleGeometry(bodyR * 0.88, 22), mats.glassShell)
  glass.position.set(0, stemLen + bodyR * 0.85, 0.039)
  glass.renderOrder = 5
  g.add(glass)
  parent.add(g)
}

function addBallValve(parent, pos, rot, mats, r = 0.055, handleMat = null) {
  const v = new THREE.Group()
  v.position.set(pos[0], pos[1], pos[2])
  v.rotation.set(rot[0], rot[1], rot[2])
  const body = setShadows(new THREE.Mesh(new THREE.CylinderGeometry(r * 1.45, r * 1.45, r * 2.2, 14), mats.brass))
  body.rotation.z = Math.PI / 2
  v.add(body)
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.35, r * 0.35, r * 1.9, 10), mats.chrome)
  stem.position.y = r * 1.25
  v.add(stem)
  const handle = new THREE.Mesh(new THREE.BoxGeometry(r * 3.1, r * 0.28, r * 0.65), handleMat || mats.valveBlue)
  handle.position.set(r * 0.9, r * 2.2, 0)
  v.add(handle)
  parent.add(v)
}

function addGateWheel(parent, pos, rot, mats, r = 0.068, wheelMat = null) {
  const v = new THREE.Group()
  v.position.set(pos[0], pos[1], pos[2])
  v.rotation.set(rot[0], rot[1], rot[2])
  const body = setShadows(new THREE.Mesh(new THREE.CylinderGeometry(r * 1.7, r * 1.7, r * 1.15, 18), mats.frpDarkCyan))
  body.rotation.z = Math.PI / 2
  v.add(body)
  const bonnet = setShadows(new THREE.Mesh(new THREE.CylinderGeometry(r * 0.92, r * 1.1, r * 1.45, 14), mats.stainlessDark))
  bonnet.position.y = r * 1.25
  v.add(bonnet)
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.26, r * 0.26, r * 1.3, 10), mats.brass)
  stem.position.y = r * 2.1
  v.add(stem)
  const wm = wheelMat || mats.valveRed
  const wheelY = r * 2.75
  const rim = new THREE.Mesh(new THREE.TorusGeometry(r * 1.7, r * 0.2, 8, 20), wm)
  rim.rotation.x = Math.PI / 2
  rim.position.y = wheelY
  v.add(rim)
  for (let i = 0; i < 4; i++) {
    const spoke = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.13, r * 0.13, r * 3.3, 8), wm)
    spoke.rotation.z = Math.PI / 2
    spoke.rotation.y = (i / 4) * Math.PI
    spoke.position.y = wheelY
    v.add(spoke)
  }
  parent.add(v)
}

function addSkidFrame(parent, width, depth, height, mats) {
  const skid = new THREE.Group()
  const footH = 0.08
  const beamH = Math.max(0.11, height - footH)
  const beamW = 0.12
  for (const [px, pz] of [
    [-width / 2 + 0.14, -depth / 2 + 0.14],
    [width / 2 - 0.14, -depth / 2 + 0.14],
    [-width / 2 + 0.14, depth / 2 - 0.14],
    [width / 2 - 0.14, depth / 2 - 0.14],
  ]) {
    const pad = setShadows(new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.1, 0.032, 12), mats.rubber))
    pad.position.set(px, 0.016, pz)
    skid.add(pad)
    const stem = setShadows(new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.052, footH, 10), mats.stainlessDark))
    stem.position.set(px, footH * 0.5, pz)
    skid.add(stem)
  }
  const fb = setShadows(new THREE.Mesh(new THREE.BoxGeometry(width, beamH, beamW), mats.navySkid))
  fb.position.set(0, footH + beamH * 0.5, depth / 2 - beamW * 0.5)
  skid.add(fb)
  const bb = fb.clone()
  bb.position.z = -depth / 2 + beamW * 0.5
  skid.add(bb)
  const lb = setShadows(new THREE.Mesh(new THREE.BoxGeometry(beamW, beamH, depth - beamW * 2), mats.navySkid))
  lb.position.set(-width / 2 + beamW * 0.5, footH + beamH * 0.5, 0)
  skid.add(lb)
  const rb = lb.clone()
  rb.position.x = width / 2 - beamW * 0.5
  skid.add(rb)
  const deckH = 0.036
  const deck = setShadows(new THREE.Mesh(new THREE.BoxGeometry(width - 0.06, deckH, depth - 0.06), mats.stainlessDark))
  deck.position.y = footH + beamH + deckH * 0.5
  skid.add(deck)
  parent.add(skid)
  return footH + beamH + deckH
}

function makeDishedGeo(r, cylH, domeH, segs = 24) {
  const pts = []
  const steps = 9
  for (let i = 0; i <= steps; i++) {
    const t = (i / steps) * (Math.PI * 0.5)
    pts.push(new THREE.Vector2(Math.max(0.004, Math.sin(t) * r), -cylH * 0.5 - Math.cos(t) * domeH))
  }
  for (let i = 0; i <= steps; i++) {
    const t = (i / steps) * (Math.PI * 0.5)
    pts.push(new THREE.Vector2(Math.max(0.004, Math.cos(t) * r), cylH * 0.5 + Math.sin(t) * domeH))
  }
  return new THREE.LatheGeometry(pts, segs)
}

function addElectricMotor(parent, pos, r, len, mats, orient = 'vertical') {
  const m = new THREE.Group()
  m.position.set(pos[0], pos[1], pos[2])
  if (orient === 'horizontal') m.rotation.z = Math.PI / 2
  m.add(setShadows(new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 20), mats.slateMotor)))
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.016, len * 0.72, r * 0.26), mats.navySkid)
    fin.position.set(Math.cos(a) * r * 0.98, 0, Math.sin(a) * r * 0.98)
    fin.rotation.y = -a + Math.PI / 2
    m.add(fin)
  }
  const cowl = setShadows(new THREE.Mesh(new THREE.CylinderGeometry(r * 1.03, r * 1.03, len * 0.26, 18), mats.navySkid))
  cowl.position.y = len * 0.48
  m.add(cowl)
  const term = setShadows(new THREE.Mesh(new THREE.BoxGeometry(r * 0.76, len * 0.34, r * 0.52), mats.navySkid))
  term.position.set(0, -len * 0.05, r * 1.05)
  m.add(term)
  parent.add(m)
}

function addCabinet(parent, pos, w, h, d, mats, hmiTex) {
  const cab = new THREE.Group()
  cab.position.set(pos[0], pos[1], pos[2])
  const body = setShadows(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mats.cabinetGray))
  body.position.y = h * 0.5
  cab.add(body)
  const door = setShadows(new THREE.Mesh(new THREE.BoxGeometry(w * 0.93, h * 0.93, 0.03), mats.frpLight))
  door.position.set(0, h * 0.5, d * 0.5 + 0.012)
  cab.add(door)
  const bw = w * 0.72
  const bh = h * 0.42
  const bezel = new THREE.Mesh(new THREE.BoxGeometry(bw + 0.032, bh + 0.032, 0.022), mats.navySkid)
  bezel.position.set(0, h * 0.64, d * 0.5 + 0.03)
  cab.add(bezel)
  const screen = new THREE.Mesh(
    new THREE.PlaneGeometry(bw, bh),
    new THREE.MeshStandardMaterial({ map: hmiTex, emissive: '#0c4a6e', emissiveMap: hmiTex, emissiveIntensity: 0.35, roughness: 0.16 })
  )
  screen.position.set(0, h * 0.64, d * 0.5 + 0.044)
  cab.add(screen)
  for (let i = 0; i < 3; i++) {
    const lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.024, 10), i === 0 ? mats.ledGreen : i === 1 ? mats.ledCyan : mats.valveRed)
    lamp.rotation.x = Math.PI / 2
    lamp.position.set((i - 1) * (w * 0.22), h * 0.28, d * 0.5 + 0.032)
    cab.add(lamp)
  }
  parent.add(cab)
}

function addPlate(parent, pos, rotY, w, h, tex, mats) {
  const p = new THREE.Group()
  p.position.set(pos[0], pos[1], pos[2])
  p.rotation.y = rotY
  p.add(new THREE.Mesh(new THREE.BoxGeometry(w + 0.02, h + 0.02, 0.02), mats.stainlessDark))
  const face = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.3, metalness: 0.25 }))
  face.position.z = 0.012
  p.add(face)
  parent.add(p)
}

function finalize(group, slug, bolts, boltMat, targetSize = 3.7, animatedParts = []) {
  bolts.build(group, boltMat)
  group.updateMatrixWorld(true)
  const box = new THREE.Box3().setFromObject(group)
  const size = new THREE.Vector3()
  const center = new THREE.Vector3()
  box.getSize(size)
  box.getCenter(center)
  const maxDim = Math.max(size.x * 0.88, size.y, size.z * 0.88, 0.001)
  const scale = targetSize / maxDim
  const wrapper = new THREE.Group()
  wrapper.name = `svc-${slug}`
  group.position.set(-center.x * scale, -box.min.y * scale, -center.z * scale)
  group.scale.setScalar(scale)
  wrapper.add(group)
  wrapper.userData = { slug, ...SERVICE_3D_META[slug], animatedParts }
  return wrapper
}

// ── 1. Boiler Water Treatment ───────────────────────────────────────────────

function buildBoiler(mats, segs) {
  const g = new THREE.Group()
  const bolts = makeBoltCollector()
  const deckY = addSkidFrame(g, 2.85, 1.6, 0.24, mats)
  const vx = -0.58; const vz = -0.1; const rV = 0.56; const cylH = 1.9; const domeH = 0.32
  const vY = deckY + 0.42 + domeH + cylH * 0.5

  const skirt = setShadows(new THREE.Mesh(new THREE.CylinderGeometry(rV * 0.88, rV * 0.96, 0.72, segs), mats.navySkid))
  skirt.position.set(vx, deckY + 0.36, vz)
  g.add(skirt)
  const vessel = setShadows(new THREE.Mesh(makeDishedGeo(rV, cylH, domeH, segs), mats.stainless))
  vessel.position.set(vx, vY, vz)
  g.add(vessel)
  for (const by of [-0.7, 0.7]) {
    const b = new THREE.Mesh(new THREE.CylinderGeometry(rV + 0.012, rV + 0.012, 0.12, segs), mats.navySkid)
    b.position.set(vx, vY + by, vz)
    g.add(b)
  }
  const topY = vY + cylH * 0.5 + domeH
  const neck = setShadows(new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.26, 0.24, 20), mats.stainlessDark))
  neck.position.set(vx, topY + 0.1, vz)
  g.add(neck)
  addBoltedFlange(g, new THREE.Vector3(vx, topY + 0.22, vz), new THREE.Vector3(0, 1, 0), 0.34, 0.055, 10, mats, bolts)
  const srv = setShadows(new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.088, 0.32, 14), mats.brass))
  srv.position.set(vx + 0.12, topY + 0.4, vz)
  g.add(srv)
  const srvCap = new THREE.Mesh(new THREE.ConeGeometry(0.082, 0.12, 14), mats.valveRed)
  srvCap.position.set(vx + 0.12, topY + 0.6, vz)
  g.add(srvCap)

  // Sight-glass level gauge
  const sgX = vx + rV + 0.12
  for (const oy of [-0.52, 0.52]) {
    addPipeRun(g, [[vx + rV * 0.9, vY + oy, vz + 0.18], [sgX, vY + oy, vz + 0.18]], 0.036, mats.brass, 8, 8)
  }
  const sgGlass = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.044, 1.04, 14), mats.glassShell)
  sgGlass.position.set(sgX, vY, vz + 0.18); sgGlass.renderOrder = 4; g.add(sgGlass)
  const sgFluid = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.034, 0.68, 12), mats.fluidBlue)
  sgFluid.position.set(sgX, vY - 0.16, vz + 0.18); sgFluid.renderOrder = 3; g.add(sgFluid)

  // Chemical dosing tank + agitator + feed pump
  const tx = 0.78; const tz = -0.18
  const tStand = setShadows(new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.37, 0.22, 18), mats.navySkid))
  tStand.position.set(tx, deckY + 0.11, tz); g.add(tStand)
  const tFluid = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.72, 20), mats.fluidCyan)
  tFluid.position.set(tx, deckY + 0.58, tz); tFluid.renderOrder = 3; g.add(tFluid)
  const tShell = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 1.04, 22), mats.glassShell)
  tShell.position.set(tx, deckY + 0.74, tz); tShell.renderOrder = 4; g.add(tShell)
  const tLid = setShadows(new THREE.Mesh(new THREE.CylinderGeometry(0.37, 0.37, 0.06, 22), mats.frpBlue))
  tLid.position.set(tx, deckY + 1.29, tz); g.add(tLid)
  addElectricMotor(g, [tx, deckY + 1.54, tz], 0.12, 0.32, mats, 'vertical')

  addElectricMotor(g, [0.9, deckY + 0.28, 0.44], 0.16, 0.46, mats, 'horizontal')
  const volute = setShadows(new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.22, 18), mats.stainlessDark))
  volute.rotation.z = Math.PI / 2; volute.position.set(0.5, deckY + 0.28, 0.44); g.add(volute)
  addPipeRun(g, [[vx + rV * 0.85, deckY + 0.9, vz + 0.18], [0.24, deckY + 0.9, 0.44], [0.5, deckY + 0.46, 0.44]], 0.052, mats.stainless, 20, 10)
  addPipeRun(g, [[tx, deckY + 0.32, tz + 0.34], [0.78, deckY + 0.32, 0.22], [0.42, deckY + 0.9, 0.22]], 0.025, mats.copper, 16, 8)
  addGateWheel(g, [0.24, deckY + 0.9, 0.44], [0, 0, 0], mats, 0.052, mats.valveRed)
  addPressureGauge(g, [vx, topY + 0.32, vz + 0.24], 0, mats, 0.12)
  addPlate(g, [0, deckY - 0.11, 0.81], 0, 0.96, 0.28, createNameplateTex('DA-200', 'BOILER TREATMENT', 'DEAERATOR SKID', mats.maxAnisotropy), mats)
  return finalize(g, 'boiler-water-treatment', bolts, mats.boltMat)
}

// ── 2. Cooling Water Treatment ──────────────────────────────────────────────

function buildCooling(mats, segs) {
  const g = new THREE.Group()
  const bolts = makeBoltCollector()
  const anim = []
  const bw = 2.4; const bd = 2.0; const bh = 0.48
  const basin = setShadows(new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bd), mats.navySkid))
  basin.position.y = bh * 0.5; g.add(basin)
  const water = new THREE.Mesh(new THREE.PlaneGeometry(bw - 0.2, bd - 0.2), mats.fluidCyan)
  water.rotation.x = -Math.PI / 2; water.position.y = bh - 0.03; g.add(water)

  const tw = 2.0; const td = 1.6; const th = 1.5
  const core = setShadows(new THREE.Mesh(new THREE.BoxGeometry(tw - 0.1, th - 0.08, td - 0.1), mats.louverBacking))
  core.position.y = bh + th * 0.5; g.add(core)
  for (const sx of [-tw / 2, tw / 2]) for (const sz of [-td / 2, td / 2]) {
    const col = setShadows(new THREE.Mesh(new THREE.BoxGeometry(0.14, th + 0.08, 0.14), mats.stainlessDark))
    col.position.set(sx, bh + th * 0.5, sz); g.add(col)
  }
  for (const fz of [-td / 2, td / 2]) for (let i = 0; i < 7; i++) {
    const slat = setShadows(new THREE.Mesh(new THREE.BoxGeometry(tw - 0.14, 0.038, 0.12), mats.frpLight))
    slat.position.set(0, bh + 0.18 + (i / 6) * (th - 0.5), fz)
    slat.rotation.x = fz > 0 ? 0.55 : -0.55
    g.add(slat)
  }
  const fascia = setShadows(new THREE.Mesh(new THREE.BoxGeometry(tw + 0.12, 0.34, td + 0.12), mats.frpBlue))
  fascia.position.y = bh + th + 0.08; g.add(fascia)
  const deckY = bh + th + 0.28
  const deck = setShadows(new THREE.Mesh(new THREE.BoxGeometry(tw + 0.18, 0.08, td + 0.18), mats.stainlessDark))
  deck.position.y = deckY; g.add(deck)

  const shroud = setShadows(new THREE.Mesh(new THREE.LatheGeometry([
    new THREE.Vector2(0.54, 0), new THREE.Vector2(0.6, 0.08), new THREE.Vector2(0.56, 0.34),
    new THREE.Vector2(0.65, 0.55), new THREE.Vector2(0.57, 0.55), new THREE.Vector2(0.51, 0.34), new THREE.Vector2(0.5, 0.02),
  ], segs), mats.frpLight))
  shroud.position.y = deckY + 0.04; g.add(shroud)

  const fan = new THREE.Group()
  fan.position.y = deckY + 0.3
  fan.add(new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.11, 0.12, 14), mats.navySkid))
  for (let i = 0; i < 6; i++) {
    const h = new THREE.Group(); h.rotation.y = (i / 6) * Math.PI * 2
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.018, 0.11), mats.stainless)
    blade.position.x = 0.28; blade.rotation.x = 0.36; h.add(blade); fan.add(h)
  }
  g.add(fan)
  anim.push({ type: 'spinY', obj: fan, speed: 3.4 })

  addPipeRun(g, [[tw / 2 + 0.3, bh * 0.65, 0.32], [tw / 2 + 0.3, deckY - 0.1, 0.32], [tw / 2, deckY - 0.1, 0.32]], 0.074, mats.stainless, 20, 10, true, mats, bolts)
  addGateWheel(g, [tw / 2 + 0.3, bh + 0.55, 0.32], [0, 0, Math.PI / 2], mats, 0.068, mats.valveBlue)
  addCabinet(g, [-tw / 2 - 0.3, bh + 0.14, 0], 0.34, 0.62, 0.52, mats, createHmiTex('CT-150', '840', 'µS/cm', 'Blowdown Auto', mats.maxAnisotropy))
  addPlate(g, [0, bh + th + 0.08, td / 2 + 0.07], 0, 1.0, 0.26, createNameplateTex('CT-150', 'COOLING SYSTEM', 'INDUCED DRAFT', mats.maxAnisotropy), mats)
  return finalize(g, 'cooling-water-treatment', bolts, mats.boltMat, 3.65, anim)
}

// ── 3. Swimming Pool Treatment (Cutaway Pool Basin + Sand Filter System) ────

function buildPool(mats, segs) {
  const g = new THREE.Group()
  const bolts = makeBoltCollector()
  const anim = []
  const deckY = addSkidFrame(g, 3.1, 1.95, 0.22, mats)

  // Architectural cutaway swimming pool basin (left 65%)
  const pw = 1.9; const pd = 1.5; const ph = 0.78; const px = -0.45
  const tileFloor = setShadows(new THREE.Mesh(new THREE.BoxGeometry(pw, 0.1, pd), mats.poolTile))
  tileFloor.position.set(px, deckY + 0.05, 0); g.add(tileFloor)
  // Rear & left tiled pool walls
  const backWall = setShadows(new THREE.Mesh(new THREE.BoxGeometry(pw, ph, 0.1), mats.poolTile))
  backWall.position.set(px, deckY + ph * 0.5, -pd / 2 + 0.05); g.add(backWall)
  const leftWall = setShadows(new THREE.Mesh(new THREE.BoxGeometry(0.1, ph, pd), mats.poolTile))
  leftWall.position.set(px - pw / 2 + 0.05, deckY + ph * 0.5, 0); g.add(leftWall)
  const rightWall = setShadows(new THREE.Mesh(new THREE.BoxGeometry(0.1, ph, pd), mats.poolTile))
  rightWall.position.set(px + pw / 2 - 0.05, deckY + ph * 0.5, 0); g.add(rightWall)
  // Front transparent glass cutaway wall showing glowing pool water depth!
  const frontGlass = new THREE.Mesh(new THREE.PlaneGeometry(pw - 0.12, ph - 0.08), mats.glassShell)
  frontGlass.position.set(px, deckY + ph * 0.5, pd / 2 - 0.02); frontGlass.renderOrder = 4; g.add(frontGlass)

  // Underwater corner steps
  for (let i = 0; i < 3; i++) {
    const step = setShadows(new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.15 * (3 - i), 0.18), mats.frpLight))
    step.position.set(px - pw / 2 + 0.34, deckY + 0.075 * (3 - i), -pd / 2 + 0.19 + i * 0.18)
    g.add(step)
  }

  // Stainless coping rim & chrome pool handrail ladder
  const rimF = setShadows(new THREE.Mesh(new THREE.BoxGeometry(pw + 0.08, 0.06, 0.12), mats.frpLight))
  rimF.position.set(px, deckY + ph + 0.03, -pd / 2 + 0.06); g.add(rimF)
  for (const lz of [-0.14, 0.14]) {
    addPipeRun(g, [[px - pw / 2 + 0.18, deckY + 0.25, lz], [px - pw / 2 + 0.18, deckY + ph + 0.42, lz], [px - pw / 2 - 0.14, deckY + ph + 0.42, lz]], 0.024, mats.chrome, 16, 8)
  }

  // Clear glowing translucent water volume + floating surface shimmer plane
  const waterVol = new THREE.Mesh(new THREE.BoxGeometry(pw - 0.18, ph - 0.18, pd - 0.14), mats.fluidCyan)
  waterVol.position.set(px, deckY + (ph - 0.1) * 0.5, 0.02); waterVol.renderOrder = 3; g.add(waterVol)
  const rippleRing = new THREE.Mesh(new THREE.RingGeometry(0.28, 0.34, 28), new THREE.MeshBasicMaterial({ color: '#bae6fd', transparent: true, opacity: 0.45, side: THREE.DoubleSide }))
  rippleRing.rotation.x = -Math.PI / 2; rippleRing.position.set(px + 0.15, deckY + ph - 0.09, 0.05); g.add(rippleRing)
  anim.push({ type: 'pulseRing', obj: rippleRing, speed: 1.4 })

  // Side high-rate sand filter tank (cutaway media!) + pump + chlorinator (right side)
  const fx = 1.02; const fz = -0.25
  const fStand = setShadows(new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, 0.18, segs), mats.rubber))
  fStand.position.set(fx, deckY + 0.09, fz); g.add(fStand)
  const sandBed = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.62, segs), mats.sandCarbon)
  sandBed.position.set(fx, deckY + 0.52, fz); g.add(sandBed)
  const fShell = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.88, segs), mats.glassShell)
  fShell.position.set(fx, deckY + 0.62, fz); fShell.renderOrder = 4; g.add(fShell)
  const fTop = setShadows(new THREE.Mesh(new THREE.SphereGeometry(0.36, segs, 12, 0, Math.PI * 2, 0, Math.PI * 0.5), mats.frpBlue))
  fTop.scale.y = 0.65; fTop.position.set(fx, deckY + 1.06, fz); g.add(fTop)
  const multiport = setShadows(new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.22, 16), mats.navySkid))
  multiport.position.set(fx, deckY + 1.38, fz); g.add(multiport)

  addElectricMotor(g, [1.02, deckY + 0.26, 0.52], 0.14, 0.38, mats, 'horizontal')
  addPipeRun(g, [[px + pw / 2 - 0.05, deckY + 0.28, 0.52], [0.85, deckY + 0.28, 0.52]], 0.05, mats.stainless, 10, 10, true, mats, bolts)
  addPipeRun(g, [[1.02, deckY + 0.42, 0.52], [1.02, deckY + 1.38, 0.22], [fx, deckY + 1.38, fz]], 0.048, mats.stainless, 18, 10)
  addPipeRun(g, [[fx - 0.18, deckY + 1.38, fz], [px + pw / 2 - 0.08, deckY + 0.62, -0.25]], 0.046, mats.frpBlue, 18, 10)
  addPressureGauge(g, [fx, deckY + 1.48, fz + 0.12], 0, mats, 0.12)
  addBallValve(g, [0.68, deckY + 0.28, 0.52], [0, 0, 0], mats, 0.045, mats.valveBlue)
  addPlate(g, [0, deckY - 0.1, 0.985], 0, 0.94, 0.24, createNameplateTex('SP-400', 'SWIMMING POOL', 'FILTRATION SKID', mats.maxAnisotropy), mats)
  return finalize(g, 'swimming-pool-treatment', bolts, mats.boltMat, 3.65, anim)
}

// ── 4. Drinking Water Treatment (UV Sterilizer + Dual Cartridges + Holding Tank) ──

function buildDrinking(mats, segs) {
  const g = new THREE.Group()
  const bolts = makeBoltCollector()
  const deckY = addSkidFrame(g, 2.95, 1.48, 0.24, mats)

  // Pressurized stainless drinking water storage tank (left)
  const tx = -0.92; const rT = 0.42; const cH = 1.55; const dH = 0.24
  const tY = deckY + 0.3 + dH + cH * 0.5
  const tank = setShadows(new THREE.Mesh(makeDishedGeo(rT, cH, dH, segs), mats.stainless))
  tank.position.set(tx, tY, -0.1); g.add(tank)
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + 0.4
    const leg = setShadows(new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.036, 0.46, 10), mats.navySkid))
    leg.position.set(tx + Math.cos(a) * 0.3, deckY + 0.23, -0.1 + Math.sin(a) * 0.3); g.add(leg)
  }

  // Dual clear cartridge pre-filters (sediment & activated carbon block)
  for (const [fx, matInner] of [[-0.08, mats.cartridge], [0.42, mats.sandCarbon]]) {
    const head = setShadows(new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.19, 0.12, 20), mats.frpBlue))
    head.position.set(fx, deckY + 1.16, 0.18); g.add(head)
    const inner = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.115, 0.9, 22), matInner)
    inner.position.set(fx, deckY + 0.66, 0.18); g.add(inner)
    const shell = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.98, 22), mats.glassShell)
    shell.position.set(fx, deckY + 0.66, 0.18); shell.renderOrder = 4; g.add(shell)
    const boot = setShadows(new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.18, 0.1, 18), mats.navySkid))
    boot.position.set(fx, deckY + 0.14, 0.18); g.add(boot)
  }

  // Horizontal stainless UV sterilizer chamber with glowing quartz UV lamp visible inside!
  const uvY = deckY + 1.66; const uvLen = 1.65
  const uvGlowTube = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, uvLen - 0.16, 16), mats.uvGlow)
  uvGlowTube.rotation.z = Math.PI / 2; uvGlowTube.position.set(0.26, uvY, -0.18); g.add(uvGlowTube)
  const uvShell = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, uvLen, 22), mats.glassShell)
  uvShell.rotation.z = Math.PI / 2; uvShell.position.set(0.26, uvY, -0.18); uvShell.renderOrder = 4; g.add(uvShell)
  for (const sx of [-uvLen / 2, uvLen / 2]) {
    const cap = setShadows(new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.14, 20), mats.stainlessDark))
    cap.rotation.z = Math.PI / 2; cap.position.set(0.26 + sx, uvY, -0.18); g.add(cap)
    const post = setShadows(new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.42, 0.06), mats.navySkid))
    post.position.set(0.26 + sx * 0.72, deckY + 1.38, -0.18); g.add(post)
  }

  // Quality monitoring HMI cabinet (right)
  addCabinet(g, [1.06, deckY + 0.16, 0.12], 0.64, 0.96, 0.34, mats, createHmiTex('DW-800', '99.9', '%', 'UV Active · TDS 42 ppm', mats.maxAnisotropy))
  addPipeRun(g, [[tx + 0.4, deckY + 1.16, -0.1], [-0.08, deckY + 1.16, 0.18], [0.42, deckY + 1.16, 0.18]], 0.044, mats.stainless, 18, 10)
  addPipeRun(g, [[0.42, deckY + 1.22, 0.18], [0.42, uvY - 0.1, -0.18]], 0.04, mats.stainless, 12, 10)
  addPipeRun(g, [[0.26 - uvLen / 2, uvY, -0.18], [-0.92, uvY, -0.1], [-0.92, tY + cH * 0.5 + dH, -0.1]], 0.042, mats.chrome, 20, 10)
  addPressureGauge(g, [-0.08, deckY + 1.24, 0.18], 0, mats, 0.12)
  addBallValve(g, [-0.46, deckY + 1.16, 0.06], [0, 0, 0], mats, 0.042, mats.valveBlue)
  addPlate(g, [0, deckY - 0.11, 0.75], 0, 0.92, 0.25, createNameplateTex('DW-800', 'DRINKING WATER', 'UV + FILTRATION', mats.maxAnisotropy), mats)
  return finalize(g, 'drinking-water-treatment', bolts, mats.boltMat)
}

// ── 5. Waste Water Treatment (Clarifier + Rotating Scraper + Aeration Basin) ──

function buildWasteWater(mats, segs) {
  const g = new THREE.Group()
  const bolts = makeBoltCollector()
  const anim = []
  const deckY = addSkidFrame(g, 3.25, 1.8, 0.24, mats)

  // Left: Cylindrical clarifier settling tank with conical hopper & rotating scraper bridge!
  const cx = -0.86; const rC = 0.62
  const cone = setShadows(new THREE.Mesh(new THREE.CylinderGeometry(rC, 0.18, 0.48, segs), mats.navySkid))
  cone.position.set(cx, deckY + 0.28, 0); g.add(cone)
  const doubleGlass = mats.glassShell.clone()
  doubleGlass.side = THREE.DoubleSide
  const wall = new THREE.Mesh(new THREE.CylinderGeometry(rC, rC, 0.78, segs, 1, true), doubleGlass)
  wall.position.set(cx, deckY + 0.9, 0); wall.renderOrder = 4; g.add(wall)
  const liquid = new THREE.Mesh(new THREE.CylinderGeometry(rC * 0.94, rC * 0.94, 0.66, segs), mats.fluidWastewater)
  liquid.position.set(cx, deckY + 0.84, 0); liquid.renderOrder = 3; g.add(liquid)
  const rim = setShadows(new THREE.Mesh(new THREE.TorusGeometry(rC + 0.015, 0.035, 10, segs), mats.stainlessDark))
  rim.rotation.x = Math.PI / 2; rim.position.set(cx, deckY + 1.29, 0); g.add(rim)

  // Animated rotating clarifier scraper bridge & skimmer arm
  const bridge = new THREE.Group()
  bridge.position.set(cx, deckY + 1.32, 0)
  const span = setShadows(new THREE.Mesh(new THREE.BoxGeometry(rC * 2.08, 0.09, 0.2), mats.stainless))
  bridge.add(span)
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.82, 10), mats.stainlessDark)
  shaft.position.y = -0.4; bridge.add(shaft)
  const rake = new THREE.Mesh(new THREE.BoxGeometry(rC * 1.55, 0.08, 0.05), mats.navySkid)
  rake.position.y = -0.78; bridge.add(rake)
  const drive = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.24, 14), mats.slateMotor)
  drive.position.y = 0.16; bridge.add(drive)
  g.add(bridge)
  anim.push({ type: 'spinY', obj: bridge, speed: 0.7 })

  // Right: Rectangular aeration biological basin with pulsing diffuser aeration rings
  const ax = 0.52; const aw = 1.15; const ad = 1.18; const ah = 0.96
  const basinWall = setShadows(new THREE.Mesh(new THREE.BoxGeometry(aw, ah * 0.45, ad), mats.navySkid))
  basinWall.position.set(ax, deckY + ah * 0.225, 0); g.add(basinWall)
  const aerationWater = new THREE.Mesh(new THREE.BoxGeometry(aw - 0.1, ah * 0.78, ad - 0.1), mats.fluidBlue)
  aerationWater.position.set(ax, deckY + ah * 0.52, 0); aerationWater.renderOrder = 3; g.add(aerationWater)
  const aerationGlass = new THREE.Mesh(new THREE.BoxGeometry(aw, ah * 0.65, ad), mats.glassShell)
  aerationGlass.position.set(ax, deckY + ah * 0.68, 0); aerationGlass.renderOrder = 4; g.add(aerationGlass)
  for (const [rx, rz] of [[-0.25, -0.25], [0.25, 0.22]]) {
    const r = new THREE.Mesh(new THREE.RingGeometry(0.12, 0.16, 20), new THREE.MeshBasicMaterial({ color: '#bae6fd', transparent: true, opacity: 0.55, side: THREE.DoubleSide }))
    r.rotation.x = -Math.PI / 2; r.position.set(ax + rx, deckY + ah - 0.04, rz); g.add(r)
    anim.push({ type: 'pulseRing', obj: r, speed: 2.0 })
  }

  // Side air blower + sludge pump + PLC cabinet
  addElectricMotor(g, [1.3, deckY + 0.26, -0.35], 0.15, 0.42, mats, 'vertical')
  addCabinet(g, [1.3, deckY + 0.78, 0.24], 0.48, 0.72, 0.28, mats, createHmiTex('WWTP', 'pH 7.1', 'OK', 'DO 2.8 mg/L · Bio-Active', mats.maxAnisotropy))
  addPipeRun(g, [[cx + rC, deckY + 0.92, -0.2], [ax - aw / 2, deckY + 0.92, -0.2]], 0.056, mats.stainless, 12, 10, true, mats, bolts)
  addPipeRun(g, [[1.3, deckY + 0.46, -0.35], [1.3, deckY + 1.15, -0.35], [ax, deckY + 1.15, -0.35], [ax, deckY + 0.55, 0]], 0.036, mats.frpBlue, 22, 8)
  addPlate(g, [0, deckY - 0.11, 0.91], 0, 1.0, 0.26, createNameplateTex('WWTP-1000', 'WASTE WATER', 'CLARIFIER & AERATION', mats.maxAnisotropy), mats)
  return finalize(g, 'waste-water-treatment', bolts, mats.boltMat, 3.7, anim)
}

// ── 6. Softening Plant ──────────────────────────────────────────────────────

function buildSoftener(mats, segs) {
  const g = new THREE.Group()
  const bolts = makeBoltCollector()
  const deckY = addSkidFrame(g, 2.95, 1.48, 0.24, mats)
  const rS = 0.36; const cylH = 1.66; const domeH = 0.26
  const vY = deckY + 0.04 + domeH + cylH * 0.5

  for (const [idx, vx] of [-0.92, -0.02].entries()) {
    const ring = setShadows(new THREE.Mesh(new THREE.CylinderGeometry(rS * 0.94, rS * 1.04, 0.15, segs), mats.rubber))
    ring.position.set(vx, deckY + 0.075, -0.1); g.add(ring)
    if (idx === 1) {
      const resin = new THREE.Mesh(new THREE.CylinderGeometry(rS * 0.89, rS * 0.89, cylH * 0.72, segs), mats.cationResin)
      resin.position.set(vx, vY - cylH * 0.12, -0.1); g.add(resin)
      const shell = new THREE.Mesh(new THREE.CylinderGeometry(rS, rS, cylH, segs), mats.glassShell)
      shell.position.set(vx, vY, -0.1); shell.renderOrder = 4; g.add(shell)
      const td = setShadows(new THREE.Mesh(new THREE.SphereGeometry(rS, segs, 12, 0, Math.PI * 2, 0, Math.PI * 0.5), mats.frpBlue))
      td.scale.y = domeH / rS; td.position.set(vx, vY + cylH * 0.5, -0.1); g.add(td)
      const bd = td.clone(); bd.scale.y = -domeH / rS; bd.position.y = vY - cylH * 0.5; g.add(bd)
      for (const fy of [-cylH * 0.5, cylH * 0.5]) addBoltedFlange(g, new THREE.Vector3(vx, vY + fy, -0.1), new THREE.Vector3(0, 1, 0), rS + 0.024, 0.04, 10, mats, bolts)
    } else {
      const vessel = setShadows(new THREE.Mesh(makeDishedGeo(rS, cylH, domeH, segs), mats.frpBlue))
      vessel.position.set(vx, vY, -0.1); g.add(vessel)
      for (const by of [-cylH * 0.3, cylH * 0.3]) {
        const band = new THREE.Mesh(new THREE.TorusGeometry(rS + 0.008, 0.014, 8, segs), mats.chrome)
        band.rotation.x = Math.PI / 2; band.position.set(vx, vY + by, -0.1); g.add(band)
      }
    }
    const hY = vY + cylH * 0.5 + domeH + 0.14
    const head = setShadows(new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.24, 0.3), mats.slateMotor))
    head.position.set(vx, hY + 0.08, -0.05); g.add(head)
    const lcd = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.08), mats.ledCyan)
    lcd.position.set(vx, hY + 0.12, 0.105); g.add(lcd)
  }

  const bx = 0.94; const bH = 1.24
  const brine = setShadows(new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.4, bH, segs), mats.frpLight))
  brine.position.set(bx, deckY + bH * 0.5, -0.06); g.add(brine)
  const lid = setShadows(new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.07, segs), mats.navySkid))
  lid.position.set(bx, deckY + bH + 0.03, -0.06); g.add(lid)
  addPipeRun(g, [[-1.3, deckY + 1.0, 0.46], [0.46, deckY + 1.0, 0.46]], 0.05, mats.stainless, 14, 10, true, mats, bolts)
  addPipeRun(g, [[-1.3, deckY + 1.5, 0.46], [0.46, deckY + 1.5, 0.46]], 0.048, mats.copper, 14, 10, true, mats, bolts)
  addPipeRun(g, [[bx - 0.1, deckY + bH + 0.05, -0.06], [bx - 0.1, deckY + 1.9, -0.06], [0.16, deckY + 1.9, -0.05]], 0.024, mats.copper, 18, 8)
  addBallValve(g, [-0.52, deckY + 1.0, 0.46], [0, 0, 0], mats, 0.046, mats.valveBlue)
  addBallValve(g, [-0.52, deckY + 1.5, 0.46], [0, 0, 0], mats, 0.046, mats.valveRed)
  addPressureGauge(g, [0.34, deckY + 1.55, 0.46], 0, mats, 0.12)
  addPlate(g, [0, deckY - 0.11, 0.75], 0, 0.94, 0.26, createNameplateTex('WS-DUPLEX', 'WATER SOFTENER', 'ION EXCHANGE', mats.maxAnisotropy), mats)
  return finalize(g, 'softening-plant', bolts, mats.boltMat)
}

// ── 7. Water Proofing (3D Multi-Layer Structural Barrier Cutaway + Sprayer) ─

function buildWaterProofing(mats) {
  const g = new THREE.Group()
  const bolts = makeBoltCollector()
  const anim = []
  const deckY = addSkidFrame(g, 2.95, 1.85, 0.2, mats)

  // Architectural stepped cutaway block displaying every engineered waterproofing layer
  const sx = -0.35; const sw = 1.95; const sd = 1.38
  // Layer 1: Reinforced structural concrete foundation slab
  const slab = setShadows(new THREE.Mesh(new THREE.BoxGeometry(sw, 0.56, sd), mats.concrete))
  slab.position.set(sx, deckY + 0.28, 0); g.add(slab)
  // Layer 2: Elastomeric bitumen / primer waterproof membrane (stepped slightly back to show layer!)
  const mem = setShadows(new THREE.Mesh(new THREE.BoxGeometry(sw - 0.18, 0.14, sd - 0.12), mats.bitumen))
  mem.position.set(sx - 0.09, deckY + 0.63, -0.06); g.add(mem)
  // Layer 3: Crystalline cyan water-barrier protective coating
  const coat = setShadows(new THREE.Mesh(new THREE.BoxGeometry(sw - 0.36, 0.1, sd - 0.24), mats.crystallineBarrier))
  coat.position.set(sx - 0.18, deckY + 0.75, -0.12); g.add(coat)
  // Layer 4: Protective screed / top deck tile finish
  const screed = setShadows(new THREE.Mesh(new THREE.BoxGeometry(sw - 0.56, 0.18, sd - 0.36), mats.frpLight))
  screed.position.set(sx - 0.28, deckY + 0.89, -0.18); g.add(screed)
  // Back vertical basement wall cutaway with protective coating stripe
  const wall = setShadows(new THREE.Mesh(new THREE.BoxGeometry(sw - 0.56, 0.92, 0.24), mats.concrete))
  wall.position.set(sx - 0.28, deckY + 1.44, -0.74 + 0.18); g.add(wall)
  const wallCoat = setShadows(new THREE.Mesh(new THREE.BoxGeometry(sw - 0.52, 0.72, 0.06), mats.crystallineBarrier))
  wallCoat.position.set(sx - 0.28, deckY + 1.34, -0.42); g.add(wallCoat)

  // Translucent beaded water-test pool sitting cleanly on top of barrier without penetrating!
  const waterSheet = new THREE.Mesh(new THREE.BoxGeometry(sw - 0.76, 0.08, sd - 0.58), mats.fluidCyan)
  waterSheet.position.set(sx - 0.28, deckY + 1.02, -0.12); waterSheet.renderOrder = 3; g.add(waterSheet)
  const beadRing = new THREE.Mesh(new THREE.RingGeometry(0.2, 0.25, 24), new THREE.MeshBasicMaterial({ color: '#e0f2fe', transparent: true, opacity: 0.55, side: THREE.DoubleSide }))
  beadRing.rotation.x = -Math.PI / 2; beadRing.position.set(sx - 0.28, deckY + 1.07, -0.12); g.add(beadRing)
  anim.push({ type: 'pulseRing', obj: beadRing, speed: 1.5 })

  // Side industrial coating drum + pressure pump + hose & applicator lance
  const dx = 1.05
  const drum = setShadows(new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.86, 22), mats.frpBlue))
  drum.position.set(dx, deckY + 0.43, -0.18); g.add(drum)
  const drumLid = setShadows(new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.06, 22), mats.navySkid))
  drumLid.position.set(dx, deckY + 0.88, -0.18); g.add(drumLid)
  addElectricMotor(g, [dx, deckY + 1.12, -0.18], 0.12, 0.34, mats, 'vertical')
  addPipeRun(g, [[dx, deckY + 0.7, 0.14], [0.85, deckY + 0.52, 0.52], [0.35, deckY + 0.82, 0.52], [0.02, deckY + 1.08, 0.15]], 0.028, mats.rubber, 24, 8)
  // Applicator chrome lance wand
  const wand = setShadows(new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 0.62, 10), mats.chrome))
  wand.rotation.z = 0.8; wand.position.set(-0.14, deckY + 1.24, 0.06); g.add(wand)
  addPressureGauge(g, [dx, deckY + 0.96, 0.1], 0, mats, 0.12)
  addPlate(g, [0, deckY - 0.09, 0.94], 0, 0.96, 0.24, createNameplateTex('WP-SHIELD', 'WATER PROOFING', 'BARRIER SYSTEM', mats.maxAnisotropy), mats)
  return finalize(g, 'water-proofing', bolts, mats.boltMat, 3.65, anim)
}

// ── 8. Industrial Coolants (Heat-Exchanger + Dual Spinning Fans + Reservoir) ─

function buildCoolants(mats, segs) {
  const g = new THREE.Group()
  const bolts = makeBoltCollector()
  const anim = []
  const deckY = addSkidFrame(g, 2.95, 1.56, 0.24, mats)

  // Left: Translucent coolant reservoir tank with bright cyan heat-transfer fluid
  const tx = -0.82; const tw = 0.96; const th = 1.16; const td = 1.04
  const liq = new THREE.Mesh(new THREE.BoxGeometry(tw - 0.1, th * 0.72, td - 0.1), mats.fluidCoolant)
  liq.position.set(tx, deckY + th * 0.38, -0.05); liq.renderOrder = 3; g.add(liq)
  const shell = new THREE.Mesh(new THREE.BoxGeometry(tw, th, td), mats.glassShell)
  shell.position.set(tx, deckY + th * 0.5, -0.05); shell.renderOrder = 4; g.add(shell)
  const cap = setShadows(new THREE.Mesh(new THREE.BoxGeometry(tw + 0.06, 0.08, td + 0.06), mats.navySkid))
  cap.position.set(tx, deckY + th + 0.04, -0.05); g.add(cap)
  // Corner framing posts
  for (const sx of [-tw / 2, tw / 2]) for (const sz of [-td / 2, td / 2]) {
    const p = new THREE.Mesh(new THREE.BoxGeometry(0.06, th + 0.06, 0.06), mats.stainlessDark)
    p.position.set(tx + sx, deckY + th * 0.5, -0.05 + sz); g.add(p)
  }

  // Right: Vertical finned heat-exchanger radiator bank with dual live spinning fans!
  const rx = 0.68
  const radFrame = setShadows(new THREE.Mesh(new THREE.BoxGeometry(1.18, 1.38, 0.34), mats.navySkid))
  radFrame.position.set(rx, deckY + 0.98, -0.28); g.add(radFrame)
  const radCore = new THREE.Mesh(new THREE.BoxGeometry(1.02, 1.22, 0.38), mats.radiatorFin)
  radCore.position.set(rx, deckY + 0.98, -0.28); g.add(radCore)

  for (const fx of [rx - 0.28, rx + 0.28]) {
    const shroud = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.028, 10, 22), mats.stainless)
    shroud.position.set(fx, deckY + 0.98, -0.06); g.add(shroud)
    const rotor = new THREE.Group()
    rotor.position.set(fx, deckY + 0.98, -0.05)
    rotor.add(new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.06, 12), mats.navySkid))
    for (let i = 0; i < 5; i++) {
      const h = new THREE.Group(); h.rotation.z = (i / 5) * Math.PI * 2
      const b = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.058, 0.014), mats.frpBlue)
      b.position.x = 0.12; b.rotation.x = 0.38; h.add(b); rotor.add(h)
    }
    g.add(rotor)
    anim.push({ type: 'spinZ', obj: rotor, speed: fx < rx ? 4.2 : -4.2 })
  }

  // Circulation pump + copper/stainless supply-return loop + HMI panel
  addElectricMotor(g, [0.42, deckY + 0.24, 0.42], 0.14, 0.4, mats, 'horizontal')
  addPipeRun(g, [[tx + tw / 2, deckY + 0.32, 0.36], [0.22, deckY + 0.32, 0.42]], 0.05, mats.copper, 12, 10, true, mats, bolts)
  addPipeRun(g, [[0.62, deckY + 0.24, 0.42], [1.18, deckY + 0.24, 0.42], [1.18, deckY + 1.48, -0.28]], 0.048, mats.stainless, 20, 10)
  addPipeRun(g, [[rx - 0.56, deckY + 1.56, -0.28], [tx, deckY + 1.56, -0.05], [tx, deckY + th + 0.06, -0.05]], 0.048, mats.frpBlue, 18, 10)
  addCabinet(g, [-0.82, deckY + th + 0.1, -0.05], 0.58, 0.42, 0.26, mats, createHmiTex('CL-LOOP', '18.4', '°C', 'Flow 42 L/min · Stable', mats.maxAnisotropy))
  addPressureGauge(g, [1.18, deckY + 1.52, -0.28], 0, mats, 0.12)
  addPlate(g, [0, deckY - 0.11, 0.79], 0, 0.94, 0.25, createNameplateTex('CL-LOOP', 'COOLANTS', 'CIRCULATION SKID', mats.maxAnisotropy), mats)
  return finalize(g, 'coolants', bolts, mats.boltMat, 3.65, anim)
}

// ── 9. Reverse Osmosis (R.O) Plant ──────────────────────────────────────────

function buildRO(mats, segs) {
  const g = new THREE.Group()
  const bolts = makeBoltCollector()
  const deckY = addSkidFrame(g, 3.1, 1.55, 0.24, mats)
  for (const x of [-1.05, 0, 1.05]) {
    const legF = setShadows(new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.15, 0.08), mats.navySkid))
    legF.position.set(x, deckY + 1.075, -0.05); g.add(legF)
    const legB = legF.clone(); legB.position.z = -0.52; g.add(legB)
  }
  const vYs = [deckY + 0.92, deckY + 1.46, deckY + 2.0]
  vYs.forEach((vy, idx) => {
    const vLen = 2.55; const vR = 0.2; const vz = -0.285
    if (idx === 2) {
      const core = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, vLen + 0.12, 14), mats.membraneCore)
      core.rotation.z = Math.PI / 2; core.position.set(0, vy, vz); g.add(core)
      for (const sx of [-0.56, 0.56]) {
        const el = setShadows(new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 1.05, segs), mats.membraneWrap))
        el.rotation.z = Math.PI / 2; el.position.set(sx, vy, vz); g.add(el)
      }
      const shell = new THREE.Mesh(new THREE.CylinderGeometry(vR, vR, vLen, segs), mats.glassShell)
      shell.rotation.z = Math.PI / 2; shell.position.set(0, vy, vz); shell.renderOrder = 4; g.add(shell)
    } else {
      const shell = setShadows(new THREE.Mesh(new THREE.CylinderGeometry(vR, vR, vLen, segs), idx === 1 ? mats.frpBlue : mats.stainless))
      shell.rotation.z = Math.PI / 2; shell.position.set(0, vy, vz); g.add(shell)
    }
    for (const sx of [-vLen / 2, vLen / 2]) {
      const cap = setShadows(new THREE.Mesh(new THREE.CylinderGeometry(vR * 1.04, vR * 1.04, 0.14, 20), mats.stainlessDark))
      cap.rotation.z = Math.PI / 2; cap.position.set(sx, vy, vz); g.add(cap)
      addBoltedFlange(g, new THREE.Vector3(sx + Math.sign(sx) * 0.08, vy, vz), new THREE.Vector3(1, 0, 0), vR * 0.9, 0.04, 6, mats, bolts)
    }
  })

  // Vertical multistage pump + pre-filter + PLC cabinet
  const pStack = setShadows(new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.9, 20), mats.stainless))
  pStack.position.set(-1.08, deckY + 0.58, 0.36); g.add(pStack)
  addElectricMotor(g, [-1.08, deckY + 1.38, 0.36], 0.17, 0.5, mats, 'vertical')
  const fCart = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.115, 0.9, 22), mats.cartridge)
  fCart.position.set(-0.32, deckY + 0.64, 0.42); g.add(fCart)
  const fGlass = new THREE.Mesh(new THREE.CylinderGeometry(0.165, 0.165, 0.98, 22), mats.glassShell)
  fGlass.position.set(-0.32, deckY + 0.64, 0.42); fGlass.renderOrder = 4; g.add(fGlass)
  const fHead = setShadows(new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.2, 0.14, 20), mats.frpBlue))
  fHead.position.set(-0.32, deckY + 1.15, 0.42); g.add(fHead)
  addCabinet(g, [0.88, deckY + 0.12, 0.42], 0.86, 1.05, 0.36, mats, createHmiTex('RO-5000', '4.82', 'm³/h', 'TDS 14 ppm · Recovery 75%', mats.maxAnisotropy))

  addPipeRun(g, [[-1.38, vYs[0], -0.285], [-1.38, vYs[2], -0.285]], 0.052, mats.stainless, 12, 10)
  addPipeRun(g, [[1.38, vYs[0], -0.285], [1.38, vYs[2], -0.285]], 0.052, mats.stainlessDark, 12, 10)
  addPipeRun(g, [[-0.92, deckY + 0.34, 0.36], [-0.48, deckY + 0.34, 0.42]], 0.054, mats.stainless, 10, 10, true, mats, bolts)
  addPressureGauge(g, [-0.32, deckY + 1.22, 0.42], 0, mats, 0.12)
  addPlate(g, [0, deckY - 0.11, 0.785], 0, 0.94, 0.28, createNameplateTex('RO-5000', 'REVERSE OSMOSIS', '5,000 LPH', mats.maxAnisotropy), mats)
  return finalize(g, 'ro-plant', bolts, mats.boltMat)
}

// ── 10. Demineralization (D.M) Plant ────────────────────────────────────────

function buildDM(mats, segs) {
  const g = new THREE.Group()
  const bolts = makeBoltCollector()
  const deckY = addSkidFrame(g, 3.25, 1.52, 0.24, mats)
  const backZ = -0.56
  for (const fx of [-1.45, -0.48, 0.48, 1.45]) {
    const p = setShadows(new THREE.Mesh(new THREE.BoxGeometry(0.075, 2.4, 0.075), mats.navySkid))
    p.position.set(fx, deckY + 1.2, backZ); g.add(p)
  }
  const rail = setShadows(new THREE.Mesh(new THREE.BoxGeometry(2.98, 0.075, 0.075), mats.navySkid))
  rail.position.set(0, deckY + 2.36, backZ); g.add(rail)

  const beds = [
    { x: -1.02, mat: mats.cationResin, cap: mats.frpBlue },
    { x: -0.18, mat: mats.anionResin, cap: mats.frpDarkCyan },
    { x: 0.66, mat: mats.mixedResin, cap: mats.stainless },
  ]
  const rDM = 0.3; const cH = 1.6; const dH = 0.22; const cy = deckY + 0.32 + dH + cH * 0.5
  for (const b of beds) {
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2 + 0.5
      const leg = setShadows(new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.038, 0.42, 8), mats.navySkid))
      leg.position.set(b.x + Math.cos(a) * 0.23, deckY + 0.21, -0.05 + Math.sin(a) * 0.23); g.add(leg)
    }
    const resin = new THREE.Mesh(new THREE.CylinderGeometry(rDM * 0.89, rDM * 0.89, cH * 0.82, segs), b.mat)
    resin.position.set(b.x, cy - cH * 0.07, -0.05); g.add(resin)
    const wall = new THREE.Mesh(new THREE.CylinderGeometry(rDM, rDM, cH, segs), mats.glassShell)
    wall.position.set(b.x, cy, -0.05); wall.renderOrder = 4; g.add(wall)
    const td = setShadows(new THREE.Mesh(new THREE.SphereGeometry(rDM, segs, 12, 0, Math.PI * 2, 0, Math.PI * 0.5), b.cap))
    td.scale.y = dH / rDM; td.position.set(b.x, cy + cH * 0.5, -0.05); g.add(td)
    const bd = td.clone(); bd.scale.y = -dH / rDM; bd.position.y = cy - cH * 0.5; g.add(bd)
    for (const fy of [-cH * 0.5, cH * 0.5]) addBoltedFlange(g, new THREE.Vector3(b.x, cy + fy, -0.05), new THREE.Vector3(0, 1, 0), rDM + 0.024, 0.04, 8, mats, bolts)
    addPipeRun(g, [[b.x, cy + cH * 0.5 + dH, -0.05], [b.x, deckY + 2.46, -0.05], [b.x, deckY + 2.46, backZ + 0.14]], 0.036, mats.stainless, 14, 8)
    addBallValve(g, [b.x, deckY + 0.64, 0.34], [0, 0, Math.PI / 2], mats, 0.032, mats.valveBlue)
  }
  addPipeRun(g, [[-1.32, deckY + 2.46, backZ + 0.14], [1.02, deckY + 2.46, backZ + 0.14]], 0.046, mats.stainless, 12, 10, true, mats, bolts)
  addCabinet(g, [1.26, deckY + 0.9, -0.1], 0.56, 0.88, 0.3, mats, createHmiTex('DM-TRI', '0.05', 'µS/cm', 'Ultra-Pure Output', mats.maxAnisotropy))
  const regenTank = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.66, 0.5), mats.glassShell)
  regenTank.position.set(1.26, deckY + 0.33, -0.06); regenTank.renderOrder = 4; g.add(regenTank)
  const regenLiq = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.42, 0.44), mats.fluidCyan)
  regenLiq.position.set(1.26, deckY + 0.23, -0.06); regenLiq.renderOrder = 3; g.add(regenLiq)
  addPressureGauge(g, [0.95, deckY + 2.52, backZ + 0.22], 0, mats, 0.1)
  addPlate(g, [0, deckY - 0.11, 0.77], 0, 0.96, 0.26, createNameplateTex('DM-TRI', 'DEMINERALIZER', '0.05 µS/cm PURE', mats.maxAnisotropy), mats)
  return finalize(g, 'dm-plant', bolts, mats.boltMat)
}

// ── Scene Builder ───────────────────────────────────────────────────────────

const BUILDERS = {
  'boiler-water-treatment': buildBoiler,
  'cooling-water-treatment': buildCooling,
  'swimming-pool-treatment': buildPool,
  'drinking-water-treatment': buildDrinking,
  'waste-water-treatment': buildWasteWater,
  'softening-plant': buildSoftener,
  'water-proofing': buildWaterProofing,
  coolants: buildCoolants,
  'ro-plant': buildRO,
  'dm-plant': buildDM,
}

function createStudioRing() {
  const size = 512
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')
  const cx = size / 2; const cy = size / 2
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.22)'
  ctx.lineWidth = 2
  ctx.beginPath(); ctx.arc(cx, cy, size * 0.44, 0, Math.PI * 2); ctx.stroke()
  ctx.strokeStyle = 'rgba(125, 211, 252, 0.12)'
  ctx.lineWidth = 1.5
  ctx.beginPath(); ctx.arc(cx, cy, size * 0.34, 0, Math.PI * 2); ctx.stroke()
  for (let i = 0; i < 72; i++) {
    const a = (i / 72) * Math.PI * 2
    const maj = i % 6 === 0
    ctx.strokeStyle = maj ? 'rgba(125, 211, 252, 0.38)' : 'rgba(125, 211, 252, 0.14)'
    ctx.lineWidth = maj ? 2 : 1
    ctx.beginPath()
    ctx.moveTo(cx + Math.cos(a) * (maj ? size * 0.41 : size * 0.43), cy + Math.sin(a) * (maj ? size * 0.41 : size * 0.43))
    ctx.lineTo(cx + Math.cos(a) * size * 0.455, cy + Math.sin(a) * size * 0.455)
    ctx.stroke()
  }
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(5.6, 5.6),
    new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 })
  )
  mesh.rotation.x = -Math.PI / 2
  mesh.position.y = -0.02
  return mesh
}

export function buildServiceShowcaseScene({ slugs, isSoftwareGl = false, isCompact = false, maxAnisotropy = 4 } = {}) {
  const segs = isCompact ? 16 : 24
  const mats = createMaterials(isSoftwareGl ? 1 : maxAnisotropy)
  const sceneRoot = new THREE.Group()
  const stageGroup = new THREE.Group()
  sceneRoot.add(stageGroup)

  const ring = createStudioRing()
  stageGroup.add(ring)

  const shadow = createContactShadow(2.15, 0.48)
  shadow.position.y = 0.005
  stageGroup.add(shadow)

  const slots = slugs.map((slug, index) => {
    const builder = BUILDERS[slug] || buildRO
    const model = builder(mats, segs)
    const slot = new THREE.Group()
    slot.name = `service-slot-${slug}`
    slot.add(model)
    slot.visible = index === 0
    stageGroup.add(slot)
    return {
      index,
      slug,
      slot,
      model,
      baseRotY: model.userData.baseRotY ?? -0.35,
      tint: new THREE.Color(model.userData.tint ?? '#0a4b7d'),
      glow: new THREE.Color(model.userData.glow ?? '#38bdf8'),
    }
  })

  return { sceneRoot, stageGroup, ring, shadow, slots }
}

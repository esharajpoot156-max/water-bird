import * as THREE from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'

// Cached software-WebGL detection based on the GPU renderer string (never UA)
let cachedSoftwareGl = null

export function detectSoftwareGl() {
  if (cachedSoftwareGl !== null) return cachedSoftwareGl
  if (typeof document === 'undefined') {
    cachedSoftwareGl = false
    return false
  }
  try {
    const gl = document.createElement('canvas').getContext('webgl2')
    if (!gl) {
      cachedSoftwareGl = true
      return true
    }
    const ext = gl.getExtension('WEBGL_debug_renderer_info')
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER
    const gpu = String(gl.getParameter(param) || '')
    gl.getExtension('WEBGL_lose_context')?.loseContext()
    cachedSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu)
  } catch {
    cachedSoftwareGl = true
  }
  return cachedSoftwareGl
}

export function createStudioRenderer(container, { alpha = false, antialias = true } = {}) {
  const isSoftwareGl = detectSoftwareGl()
  const renderer = new THREE.WebGLRenderer({
    antialias: antialias && !isSoftwareGl,
    alpha,
    powerPreference: 'high-performance',
  })
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.15
  renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2))
  renderer.shadowMap.enabled = !isSoftwareGl
  renderer.shadowMap.type = THREE.PCFSoftShadowMap
  container.appendChild(renderer.domElement)
  return { renderer, isSoftwareGl }
}

export function applyRoomEnvironment(renderer, scene) {
  const pmrem = new THREE.PMREMGenerator(renderer)
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
  scene.environment = envTex
  pmrem.dispose()
  return envTex
}

// Wait for GPU/CPU draw completion before scheduling next software-WebGL tick
export function afterDraw(renderer, cb, registerTimer) {
  const gl = renderer.getContext()
  if (!gl || typeof gl.fenceSync !== 'function') {
    registerTimer(window.setTimeout(cb, 80))
    return
  }
  const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0)
  gl.flush()
  const poll = () => {
    const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS)
    if (state === gl.UNSIGNALED) {
      registerTimer(window.setTimeout(poll, 5))
    } else {
      if (sync) gl.deleteSync(sync)
      registerTimer(window.setTimeout(cb, 80))
    }
  }
  registerTimer(window.setTimeout(poll, 5))
}

// Procedural circular pressure gauge dial texture
export function createGaugeTexture(maxAnisotropy = 1) {
  const size = 256
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')

  ctx.fillStyle = '#edf4fa'
  ctx.beginPath()
  ctx.arc(size / 2, size / 2, size / 2 - 4, 0, Math.PI * 2)
  ctx.fill()

  ctx.strokeStyle = '#0b2a4a'
  ctx.lineWidth = 8
  ctx.stroke()

  // Pressure zones (green / amber / red)
  const drawArc = (start, end, color) => {
    ctx.beginPath()
    ctx.strokeStyle = color
    ctx.lineWidth = 10
    ctx.arc(size / 2, size / 2, 86, start, end)
    ctx.stroke()
  }
  drawArc(Math.PI * 0.75, Math.PI * 1.6, '#2e9e5b')
  drawArc(Math.PI * 1.6, Math.PI * 1.95, '#e89d23')
  drawArc(Math.PI * 1.95, Math.PI * 2.25, '#d64545')

  // Ticks
  for (let i = 0; i <= 12; i++) {
    const a = Math.PI * 0.75 + (i / 12) * Math.PI * 1.5
    const inner = i % 3 === 0 ? 64 : 74
    ctx.beginPath()
    ctx.strokeStyle = '#0b2a4a'
    ctx.lineWidth = i % 3 === 0 ? 4 : 2
    ctx.moveTo(size / 2 + Math.cos(a) * inner, size / 2 + Math.sin(a) * inner)
    ctx.lineTo(size / 2 + Math.cos(a) * 96, size / 2 + Math.sin(a) * 96)
    ctx.stroke()
  }

  // Label
  ctx.fillStyle = '#0b2a4a'
  ctx.font = 'bold 20px sans-serif'
  ctx.textAlign = 'center'
  ctx.fillText('BAR', size / 2, 168)

  // Needle
  ctx.save()
  ctx.translate(size / 2, size / 2)
  ctx.rotate(Math.PI * 1.38)
  ctx.fillStyle = '#d64545'
  ctx.beginPath()
  ctx.moveTo(-6, 14)
  ctx.lineTo(0, -72)
  ctx.lineTo(6, 14)
  ctx.closePath()
  ctx.fill()
  ctx.restore()

  ctx.fillStyle = '#0b2a4a'
  ctx.beginPath()
  ctx.arc(size / 2, size / 2, 12, 0, Math.PI * 2)
  ctx.fill()

  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = Math.min(8, maxAnisotropy)
  return tex
}

// Procedural subtle brushed metal bump/roughness map
export function createBrushedTexture(maxAnisotropy = 1) {
  const size = 256
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = '#808080'
  ctx.fillRect(0, 0, size, size)
  for (let y = 0; y < size; y++) {
    const v = 108 + Math.floor(Math.sin(y * 1.7) * 14 + ((y * 73) % 31) - 15)
    ctx.fillStyle = `rgb(${v},${v},${v})`
    ctx.fillRect(0, y, size, 1)
  }
  const tex = new THREE.CanvasTexture(canvas)
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.RepeatWrapping
  tex.repeat.set(2, 2)
  tex.anisotropy = Math.min(4, maxAnisotropy)
  return tex
}

// Soft radial contact shadow plane placed flush under a hero 3D assembly
export function createContactShadow(radius = 2.8, opacity = 0.48) {
  const size = 256
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')
  const grad = ctx.createRadialGradient(size / 2, size / 2, size * 0.06, size / 2, size / 2, size * 0.5)
  grad.addColorStop(0, `rgba(2, 8, 18, ${opacity})`)
  grad.addColorStop(0.55, `rgba(2, 8, 18, ${opacity * 0.35})`)
  grad.addColorStop(1, 'rgba(2, 8, 18, 0)')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, size, size)

  const tex = new THREE.CanvasTexture(canvas)
  const mat = new THREE.MeshBasicMaterial({
    map: tex,
    transparent: true,
    depthWrite: false,
  })
  const geo = new THREE.PlaneGeometry(radius * 2, radius * 2)
  const mesh = new THREE.Mesh(geo, mat)
  mesh.rotation.x = -Math.PI / 2
  mesh.position.y = 0.008
  return mesh
}

// Dispose all geometries, materials, and textures under an Object3D tree
export function disposeSceneTree(root) {
  const disposed = new Set()
  root.traverse((obj) => {
    if (obj.geometry) {
      obj.geometry.dispose()
    }
    if (obj.material) {
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material]
      for (const m of mats) {
        if (disposed.has(m)) continue
        disposed.add(m)
        for (const key of ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'bumpMap', 'emissiveMap']) {
          if (m[key] && typeof m[key].dispose === 'function') {
            m[key].dispose()
          }
        }
        m.dispose()
      }
    }
  })
}

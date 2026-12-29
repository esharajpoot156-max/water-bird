// 3D hero that plays by itself: clouds, snowy mountains and water
import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { ImprovedNoise } from 'three/addons/math/ImprovedNoise.js'
import './Hero3D.css'

const DURATION = 10000 // length of one camera flight in milliseconds

const lines = [
  'Every drop begins somewhere.',
  'Water quality shapes every process.',
  'Boiler and cooling water need careful treatment.',
  'From swimming pools to drinking water.',
  'Wastewater treatment supports responsible water management.',
  'Softening, RO and DM plants serve different water requirements.',
  'Waterproofing helps protect buildings and structures.',
  'Industrial coolants help manage heat.',
  'Every water requirement is different.',
  'Water Bird: Water Treatment & Engineering since 2007.',
]

// Turns a list of [x, y, z] points into a smooth camera path
const path = (points) =>
  new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)))

// Snowy mountains with a low valley in the middle for the water
function createMountains() {
  const geometry = new THREE.PlaneGeometry(500, 500, 180, 180)
  geometry.rotateX(-Math.PI / 2)
  const noise = new ImprovedNoise()
  const position = geometry.attributes.position
  const colors = []
  const rock = new THREE.Color('#3f6076')
  const snow = new THREE.Color('#ffffff')

  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i)
    const z = position.getZ(i)
    const rough = noise.noise(x / 30, z / 30, 0) + noise.noise(x / 10, z / 10, 1) * 0.35
    const sides = THREE.MathUtils.smoothstep(Math.abs(x), 25, 90)
    const peak = 75 * Math.exp(-(x * x + (z + 160) ** 2) / 2200) // main summit
    const height = -3 + sides * (16 + rough * 22) + peak * (1 + rough * 0.25)
    position.setY(i, height)

    const color = rock.clone().lerp(snow, THREE.MathUtils.smoothstep(height, 18, 34))
    colors.push(color.r, color.g, color.b)
  }

  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
  geometry.computeVertexNormals()
  return new THREE.Mesh(geometry, new THREE.MeshLambertMaterial({ vertexColors: true }))
}

// Water surface with moving waves, drawn by a small GPU shader
function createWater() {
  const material = new THREE.ShaderMaterial({
    uniforms: { time: { value: 0 } },
    vertexShader: `
      uniform float time;
      varying float wave;
      varying float dist;
      void main() {
        vec3 p = position;
        wave = sin(p.x * 0.25 + time) * 0.5 + sin(p.y * 0.4 + time * 1.4) * 0.3;
        p.z += wave;
        vec4 view = modelViewMatrix * vec4(p, 1.0);
        dist = -view.z;
        gl_Position = projectionMatrix * view;
      }`,
    fragmentShader: `
      varying float wave;
      varying float dist;
      void main() {
        vec3 deep = vec3(0.047, 0.40, 0.61);
        vec3 light = vec3(0.55, 0.80, 0.93);
        vec3 color = mix(deep, light, smoothstep(-0.3, 0.8, wave));
        float fog = smoothstep(90.0, 330.0, dist);
        gl_FragColor = vec4(mix(color, vec3(0.918, 0.965, 0.988), fog), 1.0);
      }`,
  })
  const water = new THREE.Mesh(new THREE.PlaneGeometry(500, 500, 200, 200), material)
  water.rotation.x = -Math.PI / 2
  return water
}

// Soft clouds made from one round gradient texture
function createClouds(count) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 128
  const context = canvas.getContext('2d')
  const gradient = context.createRadialGradient(64, 64, 0, 64, 64, 64)
  gradient.addColorStop(0, 'rgba(255,255,255,0.9)')
  gradient.addColorStop(1, 'rgba(255,255,255,0)')
  context.fillStyle = gradient
  context.fillRect(0, 0, 128, 128)

  const material = new THREE.SpriteMaterial({
    map: new THREE.CanvasTexture(canvas),
    transparent: true,
    depthWrite: false,
  })
  const clouds = new THREE.Group()
  for (let i = 0; i < count; i++) {
    const cloud = new THREE.Sprite(material)
    cloud.position.set((Math.random() - 0.5) * 260, 46 + Math.random() * 14, (Math.random() - 0.5) * 300)
    const size = 25 + Math.random() * 35
    cloud.scale.set(size, size * 0.5, 1)
    clouds.add(cloud)
  }
  return clouds
}

function Hero3D() {
  const sectionRef = useRef(null)
  const stageRef = useRef(null)
  const [line, setLine] = useState(0)

  useEffect(() => {
    const section = sectionRef.current
    const stage = stageRef.current
    const phone = window.innerWidth < 700
    let renderer

    try {
      renderer = new THREE.WebGLRenderer({ antialias: !phone })
    } catch {
      section.classList.add('no-webgl') // CSS shows a plain background
      return
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, phone ? 1.75 : 2))
    stage.prepend(renderer.domElement)

    const scene = new THREE.Scene()
    scene.background = new THREE.Color('#eaf6fc')
    scene.fog = new THREE.Fog('#eaf6fc', 90, 330)
    scene.add(new THREE.HemisphereLight('#ffffff', '#0b2a4a', 2))
    const sun = new THREE.DirectionalLight('#ffffff', 1.5)
    sun.position.set(60, 80, 40)

    const water = createWater()
    scene.add(sun, createMountains(), water, createClouds(phone ? 50 : 100))

    const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 800)
    // Where the camera travels, and what it looks at
    const route = path([[0, 95, 190], [0, 70, 120], [8, 28, 75], [-10, 10, 25], [6, 12, -30], [0, 22, -70]])
    const focus = path([[0, 60, -160], [0, 35, -60], [0, 5, -10], [4, 3, -60], [0, 15, -120], [0, 55, -160]])

    const resize = () => {
      const width = stage.clientWidth
      const height = stage.clientHeight
      renderer.setSize(width, height, false)
      camera.aspect = width / height
      camera.fov = camera.aspect < 1 ? 72 : 55 // wider view on phones
      camera.updateProjectionMatrix()
    }
    resize()
    window.addEventListener('resize', resize)

    // ?p=0..1 freezes the flight for screenshots.
    // Users who prefer less motion also get a still picture
    const param = new URLSearchParams(window.location.search).get('p')
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let frozen = null
    if (still) frozen = 0.4
    if (param !== null) frozen = THREE.MathUtils.clamp(Number(param) || 0, 0, 1)

    let frame
    let last = null
    let elapsed = 0
    const render = (time) => {
      // Counts only visible time, so hidden tabs don't skip the story
      elapsed += last === null ? 0 : Math.min(time - last, 100)
      last = time
      const progress = frozen ?? (elapsed % DURATION) / DURATION

      camera.position.copy(route.getPoint(progress))
      camera.lookAt(focus.getPoint(progress))
      water.material.uniforms.time.value = still ? 0 : time / 1000
      setLine(Math.min(Math.floor(progress * lines.length), lines.length - 1))

      // Soft fade where the flight restarts
      renderer.domElement.style.opacity =
        frozen === null ? Math.min(1, progress * 25, (1 - progress) * 25) : 1

      // No drawing once the hero is scrolled out of view
      if (stage.getBoundingClientRect().bottom > 0) renderer.render(scene, camera)
      frame = requestAnimationFrame(render)
    }
    frame = requestAnimationFrame(render)

    // Stops drawing while the browser tab is hidden
    const visibility = () => {
      cancelAnimationFrame(frame)
      if (!document.hidden) frame = requestAnimationFrame(render)
    }
    document.addEventListener('visibilitychange', visibility)

    // Cleanup when leaving the Home page
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('resize', resize)
      document.removeEventListener('visibilitychange', visibility)
      scene.traverse((object) => {
        object.geometry?.dispose()
        object.material?.map?.dispose()
        object.material?.dispose()
      })
      renderer.dispose()
      renderer.forceContextLoss()
      renderer.domElement.remove()
    }
  }, [])

  return (
    // height: auto replaces the long scrolling height from the CSS
    <section ref={sectionRef} className="story" style={{ height: 'auto' }}>
      <div ref={stageRef} className="story-stage">
        <div className="story-text">
          <p className="story-brand">WATER BIRD</p>
          {/* key restarts the text animation for every new line */}
          <h1 key={line}>{lines[line]}</h1>
        </div>
      </div>
    </section>
  )
}

export default Hero3D
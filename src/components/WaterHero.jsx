// 3D hero: particles that morph between a drop, a wave and a ring
import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import * as THREE from 'three'
import './WaterHero.css'

const COUNT = 9000 // number of particles

// Builds one shape: calls "make" for every particle
const shape = (make) => {
  const data = new Float32Array(COUNT * 3)
  for (let i = 0; i < COUNT; i++) data.set(make(Math.random(), Math.random()), i * 3)
  return new THREE.BufferAttribute(data, 3)
}

// Water drop: pointed top, round bottom
const drop = shape((a, b) => {
  const u = a * Math.PI
  const r = 2 * Math.sin(u) * Math.sin(u / 2)
  return [r * Math.cos(b * 6.283), 2.4 * Math.cos(u), r * Math.sin(b * 6.283)]
})
// Flat sheet that the shader turns into waves
const wave = shape((a, b) => [(a - 0.5) * 9, -0.5, (b - 0.5) * 5])
// Ring
const ring = shape((a, b) => {
  const r = 2.2 + 0.45 * Math.cos(b * 6.283)
  return [r * Math.cos(a * 6.283), r * Math.sin(a * 6.283), 0.45 * Math.sin(b * 6.283)]
})

const vertexShader = `
  uniform float time;
  uniform float stage;
  uniform vec2 mouse;
  attribute vec3 wavePos;
  attribute vec3 ringPos;
  void main() {
    // How much of each shape to show (stage goes from 0 to 3)
    float toWave = smoothstep(0.6, 1.0, stage) - smoothstep(1.6, 2.0, stage);
    float toRing = smoothstep(1.6, 2.0, stage) - smoothstep(2.6, 3.0, stage);
    vec3 p = position * (1.0 - toWave - toRing) + wavePos * toWave + ringPos * toRing;
    p.y += toWave * sin(p.x * 1.5 + time * 2.0) * cos(p.z * 1.8 + time) * 0.7;
    p += 0.04 * sin(time * 2.0 + position.yzx * 8.0);
    vec4 view = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * view;
    // Pushes particles away from the mouse
    vec2 away = gl_Position.xy / gl_Position.w - mouse;
    float push = smoothstep(0.35, 0.0, length(away));
    gl_Position.xy += normalize(away + 0.0001) * push * 0.15 * gl_Position.w;
    gl_PointSize = 22.0 / -view.z;
  }`

const fragmentShader = `
  void main() {
    float d = length(gl_PointCoord - 0.5); // makes each point round
    if (d > 0.5) discard;
    gl_FragColor = vec4(0.45, 0.82, 1.0, 1.0 - d * 2.0);
  }`

function WaterHero() {
  const stageRef = useRef(null)

  useEffect(() => {
    const box = stageRef.current
    let renderer
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true })
    } catch {
      return // background and text still show
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75))
    box.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100)
    camera.position.set(0, 0.5, 8)

    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute('position', drop)
    geometry.setAttribute('wavePos', wave)
    geometry.setAttribute('ringPos', ring)
    const material = new THREE.ShaderMaterial({
      uniforms: {
        time: { value: 0 },
        stage: { value: 0 },
        mouse: { value: new THREE.Vector2(9, 9) },
      },
      vertexShader,
      fragmentShader,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
    const points = new THREE.Points(geometry, material)
    points.frustumCulled = false
    scene.add(points)

    const move = (e) => {
      const area = box.getBoundingClientRect()
      material.uniforms.mouse.value.set(
        ((e.clientX - area.left) / area.width) * 2 - 1,
        1 - ((e.clientY - area.top) / area.height) * 2,
      )
    }
    const resize = () => {
      const { clientWidth: w, clientHeight: h } = box
      renderer.setSize(w, h, false)
      camera.aspect = w / h
      camera.updateProjectionMatrix()
      // Right side on desktop, upper area on phones
      points.position.set(w > 800 ? 2.2 : 0, w > 800 ? 0 : 1.4, 0)
      points.scale.setScalar(w > 800 ? 1 : 0.55)
    }
    resize()
    window.addEventListener('resize', resize)
    window.addEventListener('pointermove', move)

    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let frame
    const render = (ms) => {
      const time = still ? 0 : ms / 1000
      material.uniforms.time.value = time
      material.uniforms.stage.value = (time / 5) % 3 // new shape every 5 seconds
      points.rotation.y = Math.sin(time * 0.3) * 0.5
      if (window.scrollY < window.innerHeight) renderer.render(scene, camera)
      frame = requestAnimationFrame(render)
    }
    frame = requestAnimationFrame(render)

    // Cleanup when leaving the Home page
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', move)
      geometry.dispose()
      material.dispose()
      renderer.dispose()
      renderer.domElement.remove()
    }
  }, [])

  return (
    <section className="wd">
      <div ref={stageRef} className="wd-stage" aria-hidden="true" />
      <div className="container wd-text">
        <p>Water Treatment &amp; Engineering · Since 2007</p>
        <h1>Every drop,<br />perfected.</h1>
        <Link to="/contact-us" className="btn btn-primary">Start a Project →</Link>
      </div>
    </section>
  )
}

export default WaterHero
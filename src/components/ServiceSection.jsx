// Service explorer: a list on the left and a matching 3D object on the right
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import * as THREE from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import services from '../data/services.js'
import './ServiceSection.css'

// Which object each service shows
const shapeFor = {
  'boiler-water-treatment': 'tank', 'cooling-water-treatment': 'ring',
  'swimming-pool-treatment': 'drop', 'drinking-water-treatment': 'drop',
  'waste-water-treatment': 'ring', 'softening-plant': 'tank',
  'water-proofing': 'drop', coolants: 'ring',
  'ro-plant': 'tubes', 'dm-plant': 'tubes',
}

// Builds the four 3D objects
function createObjects() {
  const steel = new THREE.MeshStandardMaterial({ color: '#c9d6e2', metalness: 1, roughness: 0.25 })
  const blue = new THREE.MeshStandardMaterial({ color: '#1282c4', metalness: 0.6, roughness: 0.2 })
  const part = (group, geometry, material, x = 0, y = 0) => {
    const mesh = new THREE.Mesh(geometry, material)
    mesh.position.set(x, y, 0)
    group.add(mesh)
    return mesh
  }

  const tank = new THREE.Group()
  part(tank, new THREE.CapsuleGeometry(1, 1.6, 12, 48), blue)
  for (const y of [-0.8, 0, 0.8]) part(tank, new THREE.TorusGeometry(1.03, 0.07, 16, 64), steel, 0, y).rotation.x = Math.PI / 2

  const tubes = new THREE.Group()
  for (const y of [-1, 0, 1]) {
    part(tubes, new THREE.CylinderGeometry(0.35, 0.35, 3, 32), blue, 0, y).rotation.z = Math.PI / 2
    for (const x of [-1.6, 1.6]) part(tubes, new THREE.CylinderGeometry(0.42, 0.42, 0.25, 32), steel, x, y).rotation.z = Math.PI / 2
  }

  const drop = new THREE.Group()
  const outline = Array.from({ length: 40 }, (_, i) => {
    const u = (i / 39) * Math.PI
    return new THREE.Vector2(1.6 * Math.sin(u) * Math.sin(u / 2), -1.8 * Math.cos(u))
  }).map((p) => new THREE.Vector2(p.x, -p.y))
  part(drop, new THREE.LatheGeometry(outline.reverse(), 64), blue)

  const ring = new THREE.Group()
  part(ring, new THREE.TorusKnotGeometry(1.1, 0.3, 180, 24), blue)
  part(ring, new THREE.TorusGeometry(2, 0.08, 16, 96), steel)

  return { tank, tubes, drop, ring }
}

function ServiceSection() {
  const stageRef = useRef(null)
  const shapeRef = useRef('tank') // read by the animation loop
  const [active, setActive] = useState(0)
  const service = services[active]

  // Tells the 3D scene which object to show
  useEffect(() => {
    shapeRef.current = shapeFor[service.slug]
  }, [service])

  useEffect(() => {
    const stage = stageRef.current
    let renderer
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    } catch {
      return // the list still works without 3D
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75))
    stage.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    const pmrem = new THREE.PMREMGenerator(renderer)
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 50)
    camera.position.z = 8

    const objects = createObjects()
    for (const object of Object.values(objects)) {
      object.scale.setScalar(0)
      scene.add(object)
    }

    let turn = 0
    const move = (e) => { turn = (e.offsetX / stage.clientWidth - 0.5) * 3 }
    stage.addEventListener('pointermove', move)

    let frame
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const render = (ms) => {
      const time = still ? 0 : ms / 1000
      const { clientWidth: w, clientHeight: h } = stage
      renderer.setSize(w, h, false)
      camera.aspect = w / h
      camera.updateProjectionMatrix()
      // The chosen object grows while the others shrink away
      for (const [name, object] of Object.entries(objects)) {
        const size = name === shapeRef.current ? 1 : 0
        object.scale.setScalar(object.scale.x + (size - object.scale.x) * 0.1)
        object.visible = object.scale.x > 0.02
        object.rotation.set(0.25, time * 0.5 + turn, 0)
      }
      const box = stage.getBoundingClientRect()
      if (box.bottom > 0 && box.top < window.innerHeight) renderer.render(scene, camera)
      frame = requestAnimationFrame(render)
    }
    frame = requestAnimationFrame(render)

    return () => {
      cancelAnimationFrame(frame)
      stage.removeEventListener('pointermove', move)
      scene.traverse((object) => object.geometry?.dispose())
      scene.environment.dispose()
      pmrem.dispose()
      renderer.dispose()
      renderer.domElement.remove()
    }
  }, [])

  return (
    <section id="services" className="show">
      <div className="container show-grid">
        <div>
          <h2>Explore our solutions</h2>
          {services.map((item, index) => (
            <button
              key={item.slug}
              type="button"
              className={index === active ? 'active' : ''}
              onMouseEnter={() => setActive(index)}
              onClick={() => setActive(index)}
            >
              {item.title}
            </button>
          ))}
        </div>
        <div className="show-panel">
          <div ref={stageRef} className="show-3d" aria-hidden="true" />
          <h3>{service.title}</h3>
          <p>{service.short}</p>
          <Link to={`/services/${service.slug}`} className="btn btn-primary">View Service →</Link>
        </div>
      </div>
    </section>
  )
}

export default ServiceSection
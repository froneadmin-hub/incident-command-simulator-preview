import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { useSimulationStore } from '../state/simulationStore'

const mat = (color: string, roughness = 0.86) =>
  new THREE.MeshStandardMaterial({ color, roughness })

function addBox(
  parent: THREE.Group,
  size: [number, number, number],
  position: [number, number, number],
  material: THREE.Material,
  castShadow = true,
) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(...size), material)
  mesh.position.set(...position)
  mesh.castShadow = castShadow
  mesh.receiveShadow = true
  parent.add(mesh)
  return mesh
}

function addHouse(parent: THREE.Group, x: number, colour: string, doorColour: string) {
  const house = new THREE.Group()
  house.position.x = x
  const wall = mat(colour)
  const roof = mat('#454a4d')
  const trim = mat('#e6e1d5')
  const glass = new THREE.MeshStandardMaterial({ color: '#304554', roughness: 0.28, metalness: 0.15 })

  addBox(house, [6.8, 4.5, 5.2], [0, 2.45, -6.1], wall)
  const roofMesh = new THREE.Mesh(new THREE.ConeGeometry(4.85, 2.4, 4), roof)
  roofMesh.rotation.y = Math.PI / 4
  roofMesh.position.set(0, 5.9, -6.1)
  roofMesh.scale.z = 0.74
  roofMesh.castShadow = true
  house.add(roofMesh)

  for (const wx of [-2.05, 2.05]) {
    addBox(house, [1.32, 1.22, 0.08], [wx, 3.2, -3.47], glass, false)
    addBox(house, [1.48, 0.09, 0.12], [wx, 3.82, -3.4], trim, false)
    addBox(house, [0.09, 1.32, 0.12], [wx, 3.2, -3.4], trim, false)
  }
  for (const wx of [-2.05, 2.05]) {
    addBox(house, [1.25, 1.05, 0.08], [wx, 1.15, -3.47], glass, false)
    addBox(house, [1.42, 0.08, 0.12], [wx, 1.7, -3.4], trim, false)
    addBox(house, [0.08, 1.14, 0.12], [wx, 1.15, -3.4], trim, false)
  }
  addBox(house, [0.95, 2.15, 0.14], [0, 1.08, -3.42], mat(doorColour), false)
  addBox(house, [1.18, 0.12, 0.2], [0, 2.22, -3.35], trim, false)
  addBox(house, [7.2, 0.32, 0.62], [0, 0.3, -3.28], trim)

  parent.add(house)
  return house
}

function addTree(parent: THREE.Group, x: number, z: number, size = 1) {
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.13 * size, 0.2 * size, 1.6 * size, 7), mat('#574738'))
  trunk.position.set(x, 0.8 * size, z)
  trunk.castShadow = true
  parent.add(trunk)
  const leaves = new THREE.Mesh(new THREE.IcosahedronGeometry(0.95 * size, 1), mat('#586e50'))
  leaves.position.set(x, 2.05 * size, z)
  leaves.castShadow = true
  parent.add(leaves)
}

function addAppliance(parent: THREE.Group, x: number, bodyColour: string, isPrimary: boolean) {
  const vehicle = new THREE.Group()
  vehicle.position.set(x, 0, 4.15)
  const body = mat(bodyColour, 0.48)
  const dark = mat('#20292d', 0.65)
  const glass = new THREE.MeshStandardMaterial({ color: '#405764', roughness: 0.24, metalness: 0.22 })
  addBox(vehicle, [2.05, 1.48, 4.45], [0, 1.06, 0], body)
  addBox(vehicle, [1.92, 0.78, 1.72], [0, 2.18, -1.04], body)
  addBox(vehicle, [1.55, 0.58, 0.08], [0, 2.18, -0.15], glass, false)
  addBox(vehicle, [0.08, 0.62, 1.02], [0.98, 1.08, -0.75], dark)
  addBox(vehicle, [0.08, 0.62, 1.02], [-0.98, 1.08, -0.75], dark)
  addBox(vehicle, [2.08, 0.18, 4.5], [0, 1.48, 0], mat('#f3eee2'))
  addBox(vehicle, [1.72, 0.16, 0.22], [0, 2.66, -1.06], mat('#dce5df'))
  const blueLight = new THREE.MeshStandardMaterial({
    color: '#2d79c7',
    emissive: '#154b8b',
    emissiveIntensity: 2.2,
  })
  addBox(vehicle, [0.36, 0.16, 0.19], [-0.55, 2.65, -1.06], blueLight, false)
  addBox(vehicle, [0.36, 0.16, 0.19], [0.55, 2.65, -1.06], blueLight, false)
  const wheelMat = mat('#171b1d', 0.92)
  for (const z of [-1.4, 1.42]) {
    for (const wheelX of [-1.04, 1.04]) {
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.24, 16), wheelMat)
      wheel.rotation.z = Math.PI / 2
      wheel.position.set(wheelX, 0.52, z)
      wheel.castShadow = true
      vehicle.add(wheel)
    }
  }
  if (isPrimary) {
    const stripe = addBox(vehicle, [2.08, 0.3, 0.11], [0, 1.12, -2.25], mat('#f1d54b'), false)
    stripe.position.z = -2.2
  }
  parent.add(vehicle)
}

function createScene(canvas: HTMLCanvasElement) {
  const scene = new THREE.Scene()
  scene.background = new THREE.Color('#aeb9bd')
  scene.fog = new THREE.Fog('#aeb9bd', 34, 86)
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 120)
  const target = new THREE.Vector3(0, 1.1, -0.5)
  let radius = 23
  let theta = 0.47
  let phi = 1.03

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFShadowMap
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.1

  scene.add(new THREE.HemisphereLight('#e5edf1', '#5a605b', 2.05))
  const sun = new THREE.DirectionalLight('#fff0d4', 3.15)
  sun.position.set(-12, 20, 7)
  sun.castShadow = true
  sun.shadow.mapSize.set(2048, 2048)
  sun.shadow.camera.left = -26
  sun.shadow.camera.right = 26
  sun.shadow.camera.top = 24
  sun.shadow.camera.bottom = -24
  scene.add(sun)

  const world = new THREE.Group()
  scene.add(world)
  const road = mat('#393e3d')
  const kerb = mat('#c4c0b4')
  const pavement = mat('#a6a397')
  const grass = mat('#66765c')
  const whiteLine = mat('#e2e0d4')
  const ground = addBox(world, [72, 0.24, 50], [0, -0.16, -4], grass, false)
  ground.receiveShadow = true
  addBox(world, [72, 0.12, 17], [0, 0, 3], road, false)
  addBox(world, [72, 0.2, 2.2], [0, 0.04, -6.9], kerb, false)
  addBox(world, [72, 0.2, 2.2], [0, 0.04, 12.9], kerb, false)
  addBox(world, [72, 0.12, 3.4], [0, 0.02, -9.55], pavement, false)
  addBox(world, [72, 0.12, 3.4], [0, 0.02, 15.55], pavement, false)
  for (let x = -31; x <= 31; x += 8) addBox(world, [3.2, 0.012, 0.12], [x, 0.068, 3], whiteLine, false)

  addHouse(world, -10.6, '#c7bca9', '#54645f')
  addHouse(world, -3.6, '#d7c6ae', '#5e5147')
  addHouse(world, 3.4, '#c4c0b2', '#4d5a58')
  addHouse(world, 10.4, '#d2bca8', '#55564f')
  addBox(world, [1.5, 0.7, 0.1], [-7.1, 1.25, -2.68], mat('#916e51'))
  addBox(world, [1.5, 0.7, 0.1], [6.9, 1.25, -2.68], mat('#916e51'))

  for (const x of [-14.1, -0.1, 13.9]) {
    addBox(world, [0.12, 0.15, 9.2], [x, 0.12, -0.05], mat('#ded4bd'), false)
    for (const z of [-2.8, 2.7]) addBox(world, [0.16, 0.72, 0.16], [x, 0.5, z], mat('#e0d6c1'))
  }
  for (const [x, z] of [[-17, -11], [-0.5, -12], [17, -10], [-19, 17], [18, 17]] as const) {
    addTree(world, x, z, 0.9 + (Math.abs(x) % 3) * 0.1)
  }
  for (const x of [-22, 22]) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.09, 6.7, 8), mat('#5c625e'))
    pole.position.set(x, 3.35, 7)
    pole.castShadow = true
    world.add(pole)
    addBox(world, [0.72, 0.12, 0.2], [x, 6.6, 6.9], mat('#ded5c1'))
  }

  addAppliance(world, -5.3, '#bd3029', true)
  addAppliance(world, -1.9, '#b72c25', false)

  const fireGroup = new THREE.Group()
  fireGroup.position.set(-3.6, 2.7, -3.25)
  const flameMaterial = new THREE.MeshBasicMaterial({ color: '#ff7b32', transparent: true, opacity: 0.86 })
  const flameCoreMaterial = new THREE.MeshBasicMaterial({ color: '#ffcb5c', transparent: true, opacity: 0.9 })
  const flames: THREE.Mesh[] = []
  for (let i = 0; i < 7; i += 1) {
    const flame = new THREE.Mesh(new THREE.ConeGeometry(0.22 + (i % 3) * 0.06, 0.85 + (i % 2) * 0.4, 7), i % 2 ? flameMaterial : flameCoreMaterial)
    flame.position.set((i - 3) * 0.28, 0.32 + (i % 3) * 0.08, (i % 2) * 0.14)
    flame.rotation.z = (i % 3 - 1) * 0.2
    flames.push(flame)
    fireGroup.add(flame)
  }
  scene.add(fireGroup)
  const fireLight = new THREE.PointLight('#ff6d2e', 8, 11)
  fireLight.position.copy(fireGroup.position).add(new THREE.Vector3(0, 1.2, 0))
  scene.add(fireLight)

  const smokeMaterial = new THREE.MeshStandardMaterial({ color: '#525657', transparent: true, opacity: 0.37, roughness: 1 })
  const smokePuffs: THREE.Mesh[] = []
  for (let index = 0; index < 8; index += 1) {
    const puff = new THREE.Mesh(new THREE.SphereGeometry(0.34 + (index % 3) * 0.1, 10, 8), smokeMaterial)
    puff.position.set(-3.7 + Math.sin(index * 2.2) * 0.38, 4 + index * 0.53, -3.2 + Math.cos(index * 1.7) * 0.24)
    puff.scale.set(1.25, 0.95, 0.9)
    smokePuffs.push(puff)
    scene.add(puff)
  }

  const people: THREE.Group[] = []
  const crewMaterial = mat('#222a29')
  const helmetMaterial = mat('#d4ad3f')
  for (let index = 0; index < 2; index += 1) {
    const person = new THREE.Group()
    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.17, 0.52, 4, 7), crewMaterial)
    torso.position.y = 0.68
    torso.castShadow = true
    person.add(torso)
    const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.19, 10, 8), helmetMaterial)
    helmet.position.y = 1.18
    helmet.castShadow = true
    person.add(helmet)
    const reflective = addBox(person, [0.33, 0.07, 0.2], [0, 0.72, 0], mat('#d6bd50'), false)
    reflective.castShadow = false
    person.position.set(-3.1 + index * 0.75, 0, 3.8)
    people.push(person)
    scene.add(person)
  }

  const pointer = { down: false, x: 0, y: 0, pan: false }
  const onPointerDown = (event: PointerEvent) => {
    pointer.down = true
    pointer.x = event.clientX
    pointer.y = event.clientY
    pointer.pan = event.button === 2 || event.shiftKey
    canvas.setPointerCapture(event.pointerId)
  }
  const onPointerMove = (event: PointerEvent) => {
    if (!pointer.down) return
    const dx = event.clientX - pointer.x
    const dy = event.clientY - pointer.y
    pointer.x = event.clientX
    pointer.y = event.clientY
    if (pointer.pan) {
      const panScale = radius * 0.0015
      target.x -= dx * panScale
      target.z += dy * panScale
    } else {
      theta -= dx * 0.006
      phi = THREE.MathUtils.clamp(phi + dy * 0.0045, 0.25, 1.48)
    }
  }
  const onPointerUp = () => { pointer.down = false }
  const onWheel = (event: WheelEvent) => {
    event.preventDefault()
    radius = THREE.MathUtils.clamp(radius * (1 + event.deltaY * 0.001), 12, 42)
  }
  const preventContext = (event: MouseEvent) => event.preventDefault()
  canvas.addEventListener('pointerdown', onPointerDown)
  canvas.addEventListener('pointermove', onPointerMove)
  canvas.addEventListener('pointerup', onPointerUp)
  canvas.addEventListener('pointercancel', onPointerUp)
  canvas.addEventListener('wheel', onWheel, { passive: false })
  canvas.addEventListener('contextmenu', preventContext)

  const startedAt = performance.now()
  let frame = 0
  let disposed = false
  const resizeObserver = new ResizeObserver(() => {
    const { width, height } = canvas.getBoundingClientRect()
    if (!width || !height) return
    renderer.setSize(width, height, false)
    camera.aspect = width / height
    camera.updateProjectionMatrix()
  })
  resizeObserver.observe(canvas)

  const render = () => {
    if (disposed) return
    frame = window.requestAnimationFrame(render)
    const elapsed = (performance.now() - startedAt) / 1000
    const { snapshot } = useSimulationStore.getState()
    const intensity = snapshot.fireIntensity
    const orbitRadius = Math.max(0.1, radius)
    camera.position.set(
      target.x + orbitRadius * Math.sin(theta) * Math.sin(phi),
      target.y + orbitRadius * Math.cos(phi),
      target.z + orbitRadius * Math.cos(theta) * Math.sin(phi),
    )
    camera.lookAt(target)
    for (let index = 0; index < flames.length; index += 1) {
      const flame = flames[index]
      flame.visible = intensity > 0.015
      const flicker = 0.82 + Math.sin(elapsed * (6 + index * 0.4) + index) * 0.18
      flame.scale.set(flicker, flicker * Math.max(0.05, intensity), flicker)
      flame.position.y = 0.32 + (index % 3) * 0.08 + Math.sin(elapsed * 4 + index) * 0.08
    }
    fireGroup.scale.setScalar(Math.max(0.05, intensity))
    fireLight.intensity = intensity * (7.2 + Math.sin(elapsed * 8) * 0.8)
    for (let index = 0; index < smokePuffs.length; index += 1) {
      const puff = smokePuffs[index]
      puff.visible = intensity > 0.02
      puff.position.y = 4 + ((elapsed * 0.32 + index * 0.7) % 5.4)
      puff.position.x = -3.7 + Math.sin(elapsed * 0.55 + index * 2.2) * (0.35 + index * 0.025)
      puff.material = smokeMaterial
      smokeMaterial.opacity = 0.11 + intensity * 0.34
      const scale = 0.75 + intensity * (0.75 + (index % 3) * 0.2)
      puff.scale.set(scale * 1.25, scale, scale * 0.9)
    }
    snapshot.crew.forEach((member, index) => {
      people[index].position.set(member.x, 0, member.z)
      if (member.destination) people[index].rotation.y = Math.atan2(member.destination.x - member.x, member.destination.z - member.z)
    })
    renderer.render(scene, camera)
  }
  render()

  return () => {
    disposed = true
    window.cancelAnimationFrame(frame)
    resizeObserver.disconnect()
    canvas.removeEventListener('pointerdown', onPointerDown)
    canvas.removeEventListener('pointermove', onPointerMove)
    canvas.removeEventListener('pointerup', onPointerUp)
    canvas.removeEventListener('pointercancel', onPointerUp)
    canvas.removeEventListener('wheel', onWheel)
    canvas.removeEventListener('contextmenu', preventContext)
    renderer.dispose()
    scene.traverse((object) => {
      if (object instanceof THREE.Mesh) {
        object.geometry.dispose()
        if (Array.isArray(object.material)) object.material.forEach((material) => material.dispose())
        else object.material.dispose()
      }
    })
  }
}

export function IncidentScene() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    if (!canvasRef.current) return
    return createScene(canvasRef.current)
  }, [])

  return (
    <canvas
      ref={canvasRef}
      className="incident-canvas"
      aria-label="Interactive three-dimensional residential incident scene. Drag to orbit and scroll to zoom."
      onContextMenu={(event) => event.preventDefault()}
    />
  )
}

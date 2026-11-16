import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { COLORS, setShadows, standard } from './palette'

export type CargoMode = 'none' | 'backpack' | 'groceries'
export type RobotRig = {
  group: THREE.Group
  wheels: THREE.Group[]
  cargo: Record<CargoMode, THREE.Group>
  anchors: Record<'sensing' | 'carrying' | 'base', THREE.Object3D>
}

function box(width: number, height: number, depth: number, radius: number, material: THREE.Material) {
  return new THREE.Mesh(new RoundedBoxGeometry(width, height, depth, 5, radius), material)
}

function makeBackpack(materials: { navy: THREE.Material; ice: THREE.Material }) {
  const group = new THREE.Group()
  const bag = box(0.32, 0.34, 0.28, 0.07, materials.navy)
  bag.position.y = 0.17
  group.add(bag)
  const pocket = box(0.05, 0.17, 0.2, 0.025, materials.ice)
  pocket.position.set(0.17, 0.14, 0)
  group.add(pocket)
  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.014, 8, 20, Math.PI), materials.navy)
  handle.rotation.set(Math.PI / 2, 0, Math.PI / 2)
  handle.position.y = 0.36
  group.add(handle)
  return group
}

function makeGroceries() {
  const group = new THREE.Group()
  const paper = standard('#b99a73', 0.95)
  const paperLight = standard('#d5bd95', 0.95)
  const greens = standard('#708260', 0.9)
  const bagA = box(0.23, 0.34, 0.23, 0.025, paper)
  bagA.position.set(-0.1, 0.17, 0.09)
  const bagB = box(0.22, 0.28, 0.2, 0.025, paperLight)
  bagB.position.set(0.12, 0.14, -0.1)
  group.add(bagA, bagB)
  for (let index = 0; index < 3; index += 1) {
    const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 8), greens)
    leaf.scale.set(0.7, 1.35, 0.8)
    leaf.position.set(-0.15 + index * 0.07, 0.39 + (index % 2) * 0.04, 0.08 - index * 0.05)
    group.add(leaf)
  }
  return group
}

export function createRobot(initialCargo: CargoMode = 'none'): RobotRig {
  const group = new THREE.Group()
  group.name = 'ARIEL_CONCEPT'

  const materials = {
    shell: standard(COLORS.shell, 0.48),
    navy: standard(COLORS.deepNavy, 0.5),
    graphite: standard(COLORS.graphite, 0.58, 0.12),
    rubber: standard(COLORS.rubber, 0.92),
    ice: new THREE.MeshStandardMaterial({ color: COLORS.iceBlue, roughness: 0.4, emissive: COLORS.iceBlue, emissiveIntensity: 0.22 }),
    lens: standard('#162536', 0.24, 0.28),
  }

  const chassis = box(0.88, 0.2, 0.68, 0.09, materials.graphite)
  chassis.position.y = 0.27
  group.add(chassis)

  const body = box(0.78, 0.58, 0.6, 0.16, materials.shell)
  body.position.set(0.015, 0.62, 0)
  group.add(body)

  const lowerBand = box(0.8, 0.09, 0.615, 0.035, materials.navy)
  lowerBand.position.set(0.01, 0.4, 0)
  group.add(lowerBand)

  const trayBase = box(0.58, 0.065, 0.46, 0.035, materials.graphite)
  trayBase.position.set(-0.08, 0.925, 0)
  group.add(trayBase)
  const trayBack = box(0.06, 0.16, 0.48, 0.025, materials.shell)
  trayBack.position.set(-0.37, 0.99, 0)
  const traySideA = box(0.52, 0.11, 0.035, 0.015, materials.shell)
  traySideA.position.set(-0.1, 0.97, 0.235)
  const traySideB = traySideA.clone()
  traySideB.position.z = -0.235
  group.add(trayBack, traySideA, traySideB)

  const sensorHousing = box(0.065, 0.2, 0.43, 0.03, materials.navy)
  sensorHousing.position.set(0.415, 0.7, 0)
  group.add(sensorHousing)
  const lightStrip = box(0.018, 0.025, 0.31, 0.01, materials.ice)
  lightStrip.position.set(0.455, 0.765, 0)
  group.add(lightStrip)
  for (const z of [-0.11, 0, 0.11]) {
    const lens = new THREE.Mesh(new THREE.CylinderGeometry(z === 0 ? 0.035 : 0.026, z === 0 ? 0.035 : 0.026, 0.022, 24), materials.lens)
    lens.rotation.z = Math.PI / 2
    lens.position.set(0.458, 0.69, z)
    group.add(lens)
  }

  const sideBadge = box(0.26, 0.025, 0.018, 0.008, materials.ice)
  sideBadge.position.set(0.06, 0.58, 0.307)
  group.add(sideBadge)

  const wheels: THREE.Group[] = []
  for (const x of [-0.28, 0.28]) {
    for (const z of [-0.39, 0.39]) {
      const wheel = new THREE.Group()
      wheel.position.set(x, 0.225, z)
      const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.13, 32), materials.rubber)
      tire.rotation.x = Math.PI / 2
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.125, 0.139, 32), materials.graphite)
      hub.rotation.x = Math.PI / 2
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.145, 24), materials.ice)
      cap.rotation.x = Math.PI / 2
      wheel.add(tire, hub, cap)
      group.add(wheel)
      wheels.push(wheel)
    }
  }

  const cargo = {
    none: new THREE.Group(),
    backpack: makeBackpack(materials),
    groceries: makeGroceries(),
  }
  Object.values(cargo).forEach((item) => {
    item.position.set(-0.08, 0.96, 0)
    item.visible = false
    group.add(item)
  })
  cargo[initialCargo].visible = true

  const anchors = {
    sensing: new THREE.Object3D(),
    carrying: new THREE.Object3D(),
    base: new THREE.Object3D(),
  }
  anchors.sensing.position.set(0.49, 0.72, 0)
  anchors.carrying.position.set(-0.1, 1.18, 0)
  anchors.base.position.set(0.1, 0.25, 0.42)
  group.add(anchors.sensing, anchors.carrying, anchors.base)

  const contact = new THREE.Mesh(
    new THREE.CircleGeometry(0.68, 40),
    new THREE.MeshBasicMaterial({ color: '#17202a', transparent: true, opacity: 0.13, depthWrite: false }),
  )
  contact.rotation.x = -Math.PI / 2
  contact.scale.set(1, 0.68, 1)
  contact.position.y = 0.008
  group.add(contact)

  setShadows(group)
  contact.castShadow = false
  return { group, wheels, cargo, anchors }
}

export function setCargo(robot: RobotRig, mode: CargoMode) {
  ;(Object.keys(robot.cargo) as CargoMode[]).forEach((key) => {
    robot.cargo[key].visible = key === mode
  })
}

export function animateRobot(robot: RobotRig, distance: number) {
  robot.wheels.forEach((wheel) => {
    wheel.rotation.z = -distance / 0.22
  })
}

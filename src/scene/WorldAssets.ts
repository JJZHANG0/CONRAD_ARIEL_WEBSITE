import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { COLORS, standard } from './palette'

function meshBox(width: number, height: number, depth: number, material: THREE.Material, radius = 0) {
  return new THREE.Mesh(
    radius > 0 ? new RoundedBoxGeometry(width, height, depth, 3, radius) : new THREE.BoxGeometry(width, height, depth),
    material,
  )
}

export function createTree(random: () => number, scale = 1) {
  const tree = new THREE.Group()
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.11 * scale, 0.17 * scale, 2.1 * scale, 12), standard(COLORS.wood, 0.96))
  trunk.position.y = 1.05 * scale
  tree.add(trunk)
  const leafMaterials = [standard(COLORS.leaf, 0.94), standard(COLORS.leafLight, 0.94), standard('#71866f', 0.94)]
  const crownCount = 7
  for (let index = 0; index < crownCount; index += 1) {
    const angle = (index / crownCount) * Math.PI * 2
    const crown = new THREE.Mesh(new THREE.IcosahedronGeometry((0.48 + random() * 0.15) * scale, 2), leafMaterials[index % leafMaterials.length])
    crown.position.set(Math.cos(angle) * 0.38 * scale, (2.1 + random() * 0.55) * scale, Math.sin(angle) * 0.38 * scale)
    crown.scale.y = 1.15
    tree.add(crown)
  }
  const top = new THREE.Mesh(new THREE.IcosahedronGeometry(0.56 * scale, 2), leafMaterials[1])
  top.position.y = 2.72 * scale
  tree.add(top)
  return tree
}

export function createHome(width: number, height: number, color: string) {
  const home = new THREE.Group()
  const wall = meshBox(width, height, 2.1, standard(color, 0.9), 0.04)
  wall.position.y = height / 2
  home.add(wall)
  const roof = new THREE.Mesh(new THREE.ConeGeometry(width * 0.78, 0.75, 4), standard('#656968', 0.9))
  roof.rotation.y = Math.PI / 4
  roof.scale.z = 1.25
  roof.position.y = height + 0.35
  home.add(roof)
  const door = meshBox(0.48, 0.95, 0.06, standard('#415064', 0.78), 0.025)
  door.position.set(0, 0.48, 1.08)
  home.add(door)
  const windowMaterial = standard('#adc4c5', 0.42)
  for (const side of [-1, 1]) {
    const window = meshBox(0.52, 0.55, 0.055, windowMaterial, 0.02)
    window.position.set(side * width * 0.28, height * 0.58, 1.085)
    home.add(window)
  }
  return home
}

export function createLamp(glow: THREE.MeshStandardMaterial) {
  const lamp = new THREE.Group()
  const metal = standard(COLORS.graphite, 0.5, 0.25)
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.05, 2.7, 12), metal)
  pole.position.y = 1.35
  lamp.add(pole)
  const head = meshBox(0.34, 0.1, 0.18, metal, 0.04)
  head.position.set(0.12, 2.7, 0)
  lamp.add(head)
  const light = meshBox(0.24, 0.025, 0.13, glow, 0.01)
  light.position.set(0.12, 2.64, 0)
  lamp.add(light)
  return lamp
}

export function createBench() {
  const bench = new THREE.Group()
  const wood = standard('#8a6c50', 0.86)
  const metal = standard(COLORS.graphite, 0.6, 0.2)
  for (let index = 0; index < 4; index += 1) {
    const slat = meshBox(1.55, 0.075, 0.12, wood, 0.02)
    slat.position.set(0, 0.48, -0.2 + index * 0.13)
    bench.add(slat)
  }
  for (let index = 0; index < 3; index += 1) {
    const slat = meshBox(1.55, 0.1, 0.075, wood, 0.02)
    slat.position.set(0, 0.72 + index * 0.14, -0.3)
    bench.add(slat)
  }
  for (const x of [-0.58, 0.58]) {
    const leg = meshBox(0.07, 0.48, 0.48, metal, 0.02)
    leg.position.set(x, 0.24, 0)
    bench.add(leg)
  }
  return bench
}

export function createBus() {
  const bus = new THREE.Group()
  const bodyMaterial = standard('#d9d4c8', 0.55)
  const body = meshBox(3.1, 1.5, 1.15, bodyMaterial, 0.18)
  body.position.y = 1.02
  bus.add(body)
  const band = meshBox(3.12, 0.19, 1.17, standard(COLORS.deepNavy, 0.58), 0.03)
  band.position.y = 0.68
  bus.add(band)
  const glass = standard('#20364a', 0.25, 0.15)
  for (let index = 0; index < 5; index += 1) {
    const window = meshBox(0.43, 0.52, 0.035, glass, 0.04)
    window.position.set(-1.02 + index * 0.51, 1.25, 0.59)
    bus.add(window)
  }
  const tire = standard(COLORS.rubber, 0.95)
  for (const x of [-0.95, 0.95]) {
    for (const z of [-0.54, 0.54]) {
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.27, 0.12, 24), tire)
      wheel.rotation.x = Math.PI / 2
      wheel.position.set(x, 0.3, z)
      bus.add(wheel)
    }
  }
  return bus
}


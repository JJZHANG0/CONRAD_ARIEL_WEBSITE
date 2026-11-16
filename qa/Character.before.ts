import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { COLORS, setShadows, standard } from '../src/scene/palette'

export type Age = 'child' | 'adolescent' | 'young' | 'midlife' | 'older' | 'adult'

export type CharacterRig = {
  group: THREE.Group
  leftLeg: THREE.Group
  rightLeg: THREE.Group
  leftKnee: THREE.Group
  rightKnee: THREE.Group
  leftArm: THREE.Group
  rightArm: THREE.Group
  torso: THREE.Group
  head: THREE.Group
  baseY: number
}

const heights: Record<Age, number> = {
  child: 1.16,
  adolescent: 1.48,
  young: 1.72,
  midlife: 1.68,
  older: 1.6,
  adult: 1.75,
}

function limb(radius: number, length: number, material: THREE.Material) {
  const mesh = new THREE.Mesh(new THREE.CapsuleGeometry(radius, length, 6, 12), material)
  mesh.position.y = -(length / 2 + radius * 0.35)
  return mesh
}

export function createCharacter(age: Age, companion = false): CharacterRig {
  const group = new THREE.Group()
  const scale = heights[age] / 1.8
  group.scale.setScalar(scale)

  const skin = standard(companion ? '#9c6f57' : COLORS.skin, 0.82)
  const hair = standard(age === 'older' ? COLORS.silverHair : companion ? '#3d3430' : COLORS.hair, 0.92)
  const coat = standard(companion ? '#6f7b70' : age === 'child' ? '#29415a' : COLORS.deepNavy, 0.82)
  const trousers = standard(companion ? '#474c4c' : COLORS.graphite, 0.9)
  const shoes = standard('#242a30', 0.88)
  const ice = standard(COLORS.iceBlue, 0.82)

  const torso = new THREE.Group()
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.2, 0.39, 8, 18), coat)
  body.scale.set(0.88, 1, 0.72)
  body.position.y = 1.16
  torso.add(body)
  const pelvis = new THREE.Mesh(new THREE.SphereGeometry(0.19, 20, 14), trousers)
  pelvis.scale.set(0.86, 0.66, 0.75)
  pelvis.position.y = 0.87
  torso.add(pelvis)
  group.add(torso)

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.07, 0.13, 16), skin)
  neck.position.y = 1.51
  group.add(neck)

  const head = new THREE.Group()
  head.position.y = 1.64
  const face = new THREE.Mesh(new THREE.SphereGeometry(0.145, 24, 18), skin)
  face.scale.set(0.9, 1.08, 0.94)
  head.add(face)
  const hairCap = new THREE.Mesh(new THREE.SphereGeometry(0.153, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.58), hair)
  hairCap.position.y = 0.015
  hairCap.scale.set(0.94, 1.08, 0.98)
  head.add(hairCap)
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.025, 12, 8), skin)
  nose.position.set(0.135, -0.01, 0)
  head.add(nose)
  if (age === 'young' || age === 'midlife' || age === 'adolescent') {
    const ponytail = new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 0.16, 5, 10), hair)
    ponytail.rotation.z = -0.25
    ponytail.position.set(-0.13, -0.08, 0)
    head.add(ponytail)
  }
  group.add(head)

  const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.105, 0.022, 8, 24), ice)
  scarf.rotation.x = Math.PI / 2
  scarf.position.y = 1.47
  group.add(scarf)

  const makeArm = (side: number) => {
    const shoulder = new THREE.Group()
    shoulder.position.set(0, 1.39, side * 0.205)
    const upper = limb(0.06, 0.24, coat)
    shoulder.add(upper)
    const elbow = new THREE.Group()
    elbow.position.y = -0.32
    elbow.add(limb(0.05, 0.22, coat))
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.055, 14, 10), skin)
    hand.position.y = -0.31
    elbow.add(hand)
    shoulder.add(elbow)
    group.add(shoulder)
    return shoulder
  }

  const makeLeg = (side: number) => {
    const hip = new THREE.Group()
    hip.position.set(0, 0.88, side * 0.105)
    hip.add(limb(0.075, 0.26, trousers))
    const knee = new THREE.Group()
    knee.position.y = -0.4
    knee.add(limb(0.065, 0.26, trousers))
    const shoe = new THREE.Mesh(new RoundedBoxGeometry(0.19, 0.1, 0.12, 3, 0.04), shoes)
    shoe.position.set(0.055, -0.38, 0)
    knee.add(shoe)
    hip.add(knee)
    group.add(hip)
    return { hip, knee }
  }

  const leftArm = makeArm(1)
  const rightArm = makeArm(-1)
  const left = makeLeg(1)
  const right = makeLeg(-1)

  if (age === 'adolescent') {
    const backpack = new THREE.Mesh(new RoundedBoxGeometry(0.19, 0.4, 0.32, 4, 0.06), ice)
    backpack.position.set(-0.19, 1.19, 0)
    group.add(backpack)
  }

  const contact = new THREE.Mesh(
    new THREE.CircleGeometry(0.24, 28),
    new THREE.MeshBasicMaterial({ color: '#17202a', transparent: true, opacity: 0.12, depthWrite: false }),
  )
  contact.rotation.x = -Math.PI / 2
  contact.position.y = 0.006
  contact.scale.set(1.25, 0.65, 1)
  group.add(contact)

  setShadows(group)
  contact.castShadow = false
  return { group, leftLeg: left.hip, rightLeg: right.hip, leftKnee: left.knee, rightKnee: right.knee, leftArm, rightArm, torso, head, baseY: 0 }
}

export function animateCharacter(rig: CharacterRig, phase: number, speed: number, time: number, reduced = false) {
  const amount = Math.min(1, speed * 2.5)
  const swing = Math.sin(phase) * 0.5 * amount
  rig.leftLeg.rotation.z = swing
  rig.rightLeg.rotation.z = -swing
  rig.leftKnee.rotation.z = Math.max(0, -Math.sin(phase)) * 0.55 * amount
  rig.rightKnee.rotation.z = Math.max(0, Math.sin(phase)) * 0.55 * amount
  rig.leftArm.rotation.z = -swing * 0.65
  rig.rightArm.rotation.z = swing * 0.65
  rig.group.position.y = rig.baseY + Math.abs(Math.sin(phase * 2)) * 0.018 * amount + (reduced ? 0 : Math.sin(time * 1.4) * 0.003)
  rig.torso.rotation.x = reduced ? 0 : Math.sin(time * 1.1) * 0.008
  rig.head.rotation.y = reduced ? 0 : Math.sin(time * 0.55) * 0.055
}

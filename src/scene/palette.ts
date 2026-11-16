import * as THREE from 'three'

export const COLORS = {
  warmWhite: '#F4F1EA',
  deepNavy: '#101C30',
  graphite: '#30343B',
  iceBlue: '#9ECBDD',
  shell: '#eeeae0',
  rubber: '#20252b',
  skin: '#c98f70',
  hair: '#292b30',
  silverHair: '#d7d7d1',
  leaf: '#637d69',
  leafLight: '#8fa086',
  path: '#c9c2b5',
  soil: '#a8ad96',
  wood: '#7a5d48',
}

export function standard(color: string, roughness = 0.72, metalness = 0.02) {
  return new THREE.MeshStandardMaterial({ color, roughness, metalness })
}

export function setShadows(object: THREE.Object3D, cast = true, receive = true) {
  object.traverse((child) => {
    if (child instanceof THREE.Mesh) {
      child.castShadow = cast
      child.receiveShadow = receive
    }
  })
}

export function mulberry32(seed: number) {
  return () => {
    let t = seed += 0x6D2B79F5
    t = Math.imul(t ^ t >>> 15, t | 1)
    t ^= t + Math.imul(t ^ t >>> 7, t | 61)
    return ((t ^ t >>> 14) >>> 0) / 4294967296
  }
}

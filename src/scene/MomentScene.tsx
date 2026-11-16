import { useTranslation } from '../i18n/useTranslation'
import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { createCharacter } from './Character'
import { createRobot } from './Robot'
import { COLORS, standard } from './palette'

export default function MomentScene({ variant }: { variant: 'about' | 'contact' }) {
  const { t } = useTranslation()
  const mountRef = useRef<HTMLDivElement>(null)
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading')

  useEffect(() => {
    const mount = mountRef.current
    if (!mount) return
    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' })
    } catch {
      queueMicrotask(() => setStatus('error'))
      return
    }
    const mobile = window.matchMedia('(max-width: 767px)').matches
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, mobile ? 1 : 1.35))
    renderer.setSize(mount.clientWidth, mount.clientHeight)
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = THREE.PCFSoftShadowMap
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.domElement.setAttribute('role', 'img')
    mount.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    scene.background = new THREE.Color(variant === 'about' ? '#c6d4cd' : '#e0e4dc')
    scene.fog = new THREE.Fog(scene.background, 8, 24)
    const camera = new THREE.PerspectiveCamera(38, mount.clientWidth / mount.clientHeight, 0.1, 60)
    camera.position.set(variant === 'about' ? 3.4 : 2.8, 2.15, 4.8)
    camera.lookAt(0, 0.85, 0)

    scene.add(new THREE.HemisphereLight('#eff0e5', '#697064', 2.2))
    const key = new THREE.DirectionalLight('#ffe3b4', 3.2)
    key.position.set(-3, 7, 4)
    key.castShadow = true
    key.shadow.mapSize.set(1024, 1024)
    key.shadow.camera.left = -5
    key.shadow.camera.right = 5
    key.shadow.camera.top = 5
    key.shadow.camera.bottom = -5
    key.shadow.normalBias = 0.025
    scene.add(key)
    const fill = new THREE.DirectionalLight(COLORS.iceBlue, 0.8)
    fill.position.set(3, 3, -4)
    scene.add(fill)

    const ground = new THREE.Mesh(new THREE.PlaneGeometry(50, 35), standard('#9fa994', 0.98))
    ground.rotation.x = -Math.PI / 2
    ground.position.y = -0.04
    ground.receiveShadow = true
    scene.add(ground)
    const path = new THREE.Mesh(new THREE.BoxGeometry(18, 0.07, 2.3), standard(COLORS.path, 0.96))
    path.receiveShadow = true
    scene.add(path)

    const robot = createRobot('none')
    robot.group.position.set(variant === 'about' ? -0.75 : 0, 0, 0)
    scene.add(robot.group)
    if (variant === 'about') {
      const person = createCharacter('young')
      person.group.position.set(0.25, 0, 0.35)
      person.group.rotation.y = -0.08
      scene.add(person.group)
    } else {
      const dock = new THREE.Mesh(new THREE.RingGeometry(0.78, 0.82, 64), new THREE.MeshBasicMaterial({ color: COLORS.iceBlue, transparent: true, opacity: 0.6, side: THREE.DoubleSide }))
      dock.rotation.x = -Math.PI / 2
      dock.position.y = 0.045
      scene.add(dock)
    }

    const trunkMaterial = standard(COLORS.wood, 0.95)
    const leafMaterial = standard(COLORS.leaf, 0.95)
    for (const side of [-1, 1]) {
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.15, 2.3, 12), trunkMaterial)
      trunk.position.set(side * 3.3, 1.15, -2.2)
      const crown = new THREE.Mesh(new THREE.IcosahedronGeometry(0.95, 2), leafMaterial)
      crown.position.set(side * 3.3, 2.65, -2.2)
      scene.add(trunk, crown)
    }
    scene.traverse((object) => {
      if (object instanceof THREE.Mesh && object !== ground && object !== path) object.castShadow = true
    })

    let disposed = false
    const render = () => {
      if (!disposed) renderer.render(scene, camera)
    }
    const resize = () => {
      if (!mount.clientWidth || !mount.clientHeight) return
      camera.aspect = mount.clientWidth / mount.clientHeight
      camera.updateProjectionMatrix()
      renderer.setSize(mount.clientWidth, mount.clientHeight)
      render()
    }
    const observer = new ResizeObserver(resize)
    observer.observe(mount)
    render()
    queueMicrotask(() => setStatus('ready'))
    return () => {
      disposed = true
      observer.disconnect()
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh) {
          object.geometry.dispose()
          const materials = Array.isArray(object.material) ? object.material : [object.material]
          materials.forEach((material) => material.dispose())
        }
      })
      renderer.dispose()
      renderer.domElement.remove()
    }
  }, [variant])

  useEffect(() => {
    mountRef.current?.querySelector('canvas')?.setAttribute('aria-label', variant === 'about' ? t('Concept scene of a person and companion on a quiet path') : t('Concept scene of the companion paused at the end of a path'))
  }, [t, status, variant])

  return (
    <div className={`moment-scene moment-scene--${status}`}>
      <div className="scene-fallback" aria-hidden="true"><span className="fallback-sun" /><span className="fallback-path" /><span className="fallback-robot" /></div>
      <div ref={mountRef} className="canvas-mount" />
      <span className="moment-label">{t("Concept Visualization")}</span>
      {status === 'loading' && <div className="scene-loading" role="status"><span className="loading-mark" />{t("Loading scene…")}</div>}
      {status === 'error' && <div className="scene-error" role="status">{t("A static concept composition is shown because 3D is unavailable.")}</div>}
    </div>
  )
}

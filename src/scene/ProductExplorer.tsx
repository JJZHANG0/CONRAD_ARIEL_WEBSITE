import { useTranslation } from '../i18n/useTranslation'
import { useEffect, useRef, useState } from 'react'
import { Box, ScanLine, ShoppingBag } from 'lucide-react'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { createArielProductModel } from './ArielProductModel'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { COLORS, standard } from './palette'

const hotspots = [
  { id: 'sensing', title: 'Following & Sensing', body: 'The forward sensor area represents the proposed sensing used to understand following relationships and potential events. Hardware selection and real-world performance remain development priorities.', icon: ScanLine },
  { id: 'carrying', title: 'Carrying Space', body: 'A silver lid follows the concept silhouette. The storage layout and opening mechanism are still being developed.', icon: ShoppingBag },
  { id: 'base', title: 'Mobile Base', body: 'A compact four-wheel base expresses the intended scale of the companion. Stability, maneuverability, and endurance must be evaluated before specifications are confirmed.', icon: Box },
] as const

export default function ProductExplorer() {
  const { t } = useTranslation()
  const mountRef = useRef<HTMLDivElement>(null)
  const buttonRefs = useRef<(HTMLButtonElement | null)[]>([])
  const [active, setActive] = useState(0)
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
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, mobile ? 1.1 : 1.5))
    renderer.setSize(mount.clientWidth, mount.clientHeight)
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = THREE.PCFShadowMap
    renderer.shadowMap.autoUpdate = false
    Object.assign(window, { __SCENE_STATS__: null })
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.05
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.domElement.setAttribute('role', 'img')
    mount.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    scene.background = new THREE.Color('#101113')
    scene.fog = new THREE.Fog('#101113', 6, 14)
    const pmrem = new THREE.PMREMGenerator(renderer)
    const studio = new RoomEnvironment()
    const environment = pmrem.fromScene(studio, .04)
    scene.environment = environment.texture
    scene.environmentIntensity = .9
    studio.dispose()
    pmrem.dispose()
    const camera = new THREE.PerspectiveCamera(36, mount.clientWidth / mount.clientHeight, 0.1, 40)
    camera.position.set(2.65, 1.65, 3.15)
    const controls = new OrbitControls(camera, renderer.domElement)
    controls.target.set(0, 0.65, 0)
    controls.enableDamping = true
    controls.enablePan = false
    controls.minDistance = 2.1
    controls.maxDistance = 4.6
    controls.minPolarAngle = 0.72
    controls.maxPolarAngle = 1.42
    controls.rotateSpeed = 0.65
    controls.update()

    scene.add(new THREE.HemisphereLight('#f5f3eb', '#73766c', 2.2))
    const key = new THREE.DirectionalLight('#ffe5bb', 3.5)
    key.position.set(-3, 6, 4)
    key.castShadow = true
    key.shadow.mapSize.set(1024, 1024)
    key.shadow.camera.left = -3
    key.shadow.camera.right = 3
    key.shadow.camera.top = 3
    key.shadow.camera.bottom = -3
    key.shadow.normalBias = 0.025
    scene.add(key)
    const fill = new THREE.DirectionalLight(COLORS.iceBlue, 1.1)
    fill.position.set(4, 3, -3)
    scene.add(fill)

    const ground = new THREE.Mesh(new THREE.CircleGeometry(5, 80), standard('#181a1e', 0.56))
    ground.rotation.x = -Math.PI / 2
    ground.position.y = -0.015
    ground.receiveShadow = true
    scene.add(ground)
    const ring = new THREE.Mesh(new THREE.RingGeometry(1.05, 1.065, 80), new THREE.MeshBasicMaterial({ color: '#454851', transparent: true, opacity: 0.35, side: THREE.DoubleSide }))
    ring.rotation.x = -Math.PI / 2
    ring.position.y = 0.003
    scene.add(ring)

    const robot = createArielProductModel()
    robot.group.rotation.y = -0.10
    scene.add(robot.group)
    const projected = new THREE.Vector3()
    const worldPosition = new THREE.Vector3()
    let frame = 0
    let tick = 0
    let disposed = false
    let announced = false
    let needsRender = true

    const resize = () => {
      if (!mount.clientWidth || !mount.clientHeight) return
      camera.aspect = mount.clientWidth / mount.clientHeight
      camera.updateProjectionMatrix()
      renderer.setSize(mount.clientWidth, mount.clientHeight)
      needsRender = true
    }
    const observer = new ResizeObserver(resize)
    observer.observe(mount)

    const render = () => {
      if (disposed) return
      frame = requestAnimationFrame(render)
      tick += 1
      const controlsChanged = controls.update()
      if (!needsRender && !controlsChanged && tick > 3) return
      robot.group.updateMatrixWorld()
      const anchorList = [robot.anchors.sensing, robot.anchors.carrying, robot.anchors.base]
      anchorList.forEach((anchor, index) => {
        anchor.getWorldPosition(worldPosition)
        projected.copy(worldPosition).project(camera)
        const button = buttonRefs.current[index]
        if (!button) return
        const x = (projected.x * 0.5 + 0.5) * mount.clientWidth
        const y = (-projected.y * 0.5 + 0.5) * mount.clientHeight
        button.style.transform = `translate3d(${x}px, ${y}px, 0)`
        button.dataset.labelSide = x > mount.clientWidth * .5 ? 'left' : 'right'
        button.style.visibility = projected.z > 1 ? 'hidden' : 'visible'
      })
      renderer.shadowMap.needsUpdate = tick < 4 || (controlsChanged && tick % 2 === 0)
      renderer.render(scene, camera)
      needsRender = false
      if (tick === 3) Object.assign(window, { __SCENE_STATS__: { drawCalls: renderer.info.render.calls, triangles: renderer.info.render.triangles, geometries: renderer.info.memory.geometries } })
      if (!announced && tick > 2) {
        announced = true
        setStatus('ready')
        Object.assign(window, { __SCENE_READY__: true })
      }
    }
    render()

    return () => {
      disposed = true
      cancelAnimationFrame(frame)
      observer.disconnect()
      controls.dispose()
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh) {
          object.geometry.dispose()
          const materials = Array.isArray(object.material) ? object.material : [object.material]
          materials.forEach((material) => material.dispose())
        }
      })
      environment.dispose()
      renderer.dispose()
      renderer.domElement.remove()
    }
  }, [])

  const current = hotspots[active]
  const CurrentIcon = current.icon

  useEffect(() => {
    mountRef.current?.querySelector('canvas')?.setAttribute('aria-label', t('Rotatable 3D concept model of the ARIEL wheeled robot'))
  }, [t, status])

  return (
    <div className="product-explorer">
      <div className={`product-viewport product-viewport--${status}`}>
        <img className="product-reference-fallback" src="./media/robothero.webp" alt={t("ARIEL product concept reference")} />
        <div ref={mountRef} className="canvas-mount" />
        <div className="hotspot-layer">
          {hotspots.map((hotspot, index) => (
            <button
              key={hotspot.id}
              ref={(element) => { buttonRefs.current[index] = element }}
              type="button"
              className={`model-hotspot ${active === index ? 'is-active' : ''}`}
              onClick={() => setActive(index)}
              aria-pressed={active === index}
            >
              <span>{index + 1}</span><b>{t(hotspot.title)}</b>
            </button>
          ))}
        </div>
        <div className="viewer-topline"><span>{t("Concept Visualization")}</span><span>{t("FORM STUDY / 01")}</span></div>
        <div className="viewer-hint">{t("Drag to explore")}<span aria-hidden="true">↔</span></div>
        {status === 'loading' && <div className="scene-loading" role="status"><span className="loading-mark" />{t("Loading concept model…")}</div>}
        {status === 'error' && <div className="scene-error" role="status">{t("Interactive 3D is unavailable. Use the numbered feature explanations below.")}</div>}
      </div>
      <p className="model-study-note">{t("3D study based on the App concept images. Some hidden surfaces are interpreted.")}</p>
      <div className="hotspot-detail" aria-live="polite">
        <CurrentIcon size={24} strokeWidth={1.4} aria-hidden="true" />
        <div><p>0{active + 1}{t("/ Product system")}</p><h3>{t(current.title)}</h3><p>{t(current.body)}</p></div>
      </div>
      <div className="hotspot-alternatives" aria-label={t("Model feature explanations")}>
        {hotspots.map((hotspot, index) => <button type="button" key={hotspot.id} className={active === index ? 'is-active' : ''} onClick={() => setActive(index)}>0{index + 1} {t(hotspot.title)}</button>)}
      </div>
    </div>
  )
}

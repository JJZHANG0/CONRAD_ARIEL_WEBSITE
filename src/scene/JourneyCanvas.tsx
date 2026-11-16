import { useTranslation } from '../i18n/useTranslation'
import { useEffect, useRef, useState } from 'react'
import type { MutableRefObject } from 'react'
import * as THREE from 'three'
import { animateJourneyCharacter, createCharacterResources, createJourneyCharacter, journeyGaitPhase, poseJourneyGesture, poseSlidePassenger, poseStudyBook } from './JourneyCharacter'
import type { JourneyAge } from './JourneyCharacter'
import { animateRobot, createRobot, setCargo } from './Robot'
import type { JourneyWorld } from './Environment'
import { createJourneyWorld } from './Environment'
import { COLORS } from './palette'
import { supportPlaygroundFeet, createJourneyVisibilityTrim } from './JourneyActions'
import { createJourneyStory, sampleJourneyStory, FOLLOW_GAP } from './JourneyStory'

const ages: JourneyAge[] = ['child', 'adolescent', 'young', 'midlife', 'older']
const backgroundStops = [
  { at: 0, color: new THREE.Color('#cad8d1') },
  { at: 0.38, color: new THREE.Color('#c6c6bd') },
  { at: 0.54, color: new THREE.Color('#26374a') },
  { at: 0.68, color: new THREE.Color('#17253a') },
  { at: 0.82, color: new THREE.Color('#819797') },
  { at: 1, color: new THREE.Color('#c7d7ce') },
]

function colorAt(progress: number, target: THREE.Color) {
  const nextIndex = backgroundStops.findIndex((stop) => stop.at >= progress)
  if (nextIndex <= 0) return target.copy(backgroundStops[0].color)
  const next = backgroundStops[nextIndex]
  const previous = backgroundStops[nextIndex - 1]
  const amount = (progress - previous.at) / (next.at - previous.at)
  return target.copy(previous.color).lerp(next.color, amount)
}

export default function JourneyCanvas({ progressRef }: { progressRef: MutableRefObject<number> }) {
  const { t } = useTranslation()
  const worldRef = useRef<JourneyWorld | null>(null)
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
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let pixelRatio = Math.min(window.devicePixelRatio, mobile ? 1.1 : 1.5)
    renderer.setPixelRatio(pixelRatio)
    renderer.setSize(mount.clientWidth, mount.clientHeight)
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = THREE.PCFShadowMap
    renderer.shadowMap.autoUpdate = false
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.06
    renderer.outputColorSpace = THREE.SRGBColorSpace
    Object.assign(window, { __SCENE_STATS__: null })
    renderer.domElement.setAttribute('role', 'img')
    mount.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    const background = new THREE.Color('#cad8d1')
    scene.background = background
    scene.fog = new THREE.Fog(background, 16, 54)
    const camera = new THREE.PerspectiveCamera(mobile ? 48 : 41, mount.clientWidth / mount.clientHeight, 0.1, 160)

    const hemisphere = new THREE.HemisphereLight('#e8eee7', '#5b6355', 2.1)
    scene.add(hemisphere)
    const key = new THREE.DirectionalLight('#ffe3b5', 3.4)
    key.position.set(-4, 8, 5)
    key.castShadow = true
    key.shadow.mapSize.set(1024, 1024)
    key.shadow.camera.left = -8
    key.shadow.camera.right = 8
    key.shadow.camera.top = 8
    key.shadow.camera.bottom = -8
    key.shadow.camera.near = 0.5
    key.shadow.camera.far = 28
    key.shadow.normalBias = 0.025
    scene.add(key)
    const fill = new THREE.DirectionalLight(COLORS.iceBlue, 0.85)
    fill.position.set(3, 4, -5)
    scene.add(fill)

    const world = createJourneyWorld(mobile ? 'low' : 'high')
    worldRef.current = world
    scene.add(world.group)
    const robot = createRobot('backpack')
    scene.add(robot.group)
    const visibilityTrim=createJourneyVisibilityTrim(robot.group)
    const characterResources = createCharacterResources(mobile)
    const characters = ages.map((age) => createJourneyCharacter(age, characterResources, age==='older', true))
    characters.forEach((character) => scene.add(character.group))
    const companion = createJourneyCharacter('midlife',characterResources)
    companion.group.traverse(object=>{
      if(object instanceof THREE.Mesh && object.material instanceof THREE.MeshStandardMaterial && object.material.color.getHexString()==='283d50')object.material=characterResources.material('#7c8979',.96)
    })
    companion.group.scale.multiplyScalar(0.94)
    scene.add(companion.group)

    // Short-range portrait fill follows the protagonist; the world lighting is unchanged.
    const portraitFill = new THREE.PointLight('#f5e2d1', .9, 2.2, 2)
    scene.add(portraitFill)

    const dayKey = new THREE.Color('#ffe3b5')
    const nightKey = new THREE.Color('#b7cada')
    const clock = new THREE.Timer()
    clock.connect(document)
    const target = new THREE.Vector3()
    const desiredCamera = new THREE.Vector3()
    const closeCamera = new THREE.Vector3()
    const closeTarget = new THREE.Vector3()
    const keyTarget = new THREE.Object3D()
    scene.add(keyTarget)
    key.target = keyTarget
    let current = progressRef.current
    const story=sampleJourneyStory(current,createJourneyStory())
    let previousX = story.x, previousZ=story.z
    let frame = 0
    let disposed = false
    let slowFrames = 0
    let announced = false
    let tick = 0
    let previousStage = -1

    const resize = () => {
      if (!mount.clientWidth || !mount.clientHeight) return
      camera.aspect = mount.clientWidth / mount.clientHeight
      camera.fov = window.innerWidth < 768 ? 48 : 41
      camera.updateProjectionMatrix()
      renderer.setSize(mount.clientWidth, mount.clientHeight)
    }
    const observer = new ResizeObserver(resize)
    observer.observe(mount)

    const onContextLost = (event: Event) => {
      event.preventDefault()
      setStatus('error')
    }
    renderer.domElement.addEventListener('webglcontextlost', onContextLost)

    const render = () => {
      if (disposed) return
      frame = requestAnimationFrame(render)
      tick += 1
      clock.update()
      const dt = Math.min(clock.getDelta(), 0.05)
      const time = clock.getElapsed()
      const smoothing = reduced ? 1 : 1 - Math.exp(-dt * 7)
      current = THREE.MathUtils.lerp(current, progressRef.current, smoothing)
      if (Math.abs(current - progressRef.current) < 0.00005) current = progressRef.current
      sampleJourneyStory(current,story)
      const {x,z,stage}=story
      const speed = Math.min(3, Math.hypot(x-previousX,z-previousZ) / Math.max(dt, 0.001))
      previousX = x;previousZ=z

      characters.forEach((character, index) => {
        character.group.visible = index === stage
        character.group.position.x = x
        character.group.position.z = z
        character.group.rotation.y = story.yaw
      })
      const activeCharacter = characters[stage]
      if (previousStage >= 0 && previousStage !== stage) activeCharacter.motion = characters[previousStage].motion
      animateJourneyCharacter(activeCharacter, journeyGaitPhase(story.gaitX, stage), story.activity==='rest' ? 0 : speed, time, reduced, dt, story.run)

      activeCharacter.legs.forEach(leg=>{leg.contact.visible=true})
      if(stage===0) {
        supportPlaygroundFeet(activeCharacter,x,z,story.yaw,Math.max(0,story.elevation))
        activeCharacter.group.position.y+=story.elevation
        if(story.seated>0)poseSlidePassenger(activeCharacter,story.seated)
        activeCharacter.head.rotation.y+=story.gesture*.36
      }
      if(stage===4)activeCharacter.group.position.y+=THREE.MathUtils.smoothstep(x,34.65,34.8)*(1-THREE.MathUtils.smoothstep(x,37.3,37.5))*.007
      if(stage===1)poseStudyBook(activeCharacter)
      visibilityTrim.emissiveIntensity=.12+(stage===2?story.run*1.5:0)
      if(!reduced) {
        if(stage===0)poseJourneyGesture(activeCharacter,'wave',story.gesture,current*90)
        if(stage===2)poseJourneyGesture(activeCharacter,'watch',story.gesture,current*50)
        if(stage===3)poseJourneyGesture(activeCharacter,'breathe',story.gesture,current*60)
        if(stage===4)poseJourneyGesture(activeCharacter,'chat',story.gesture,current*110)
      }
      robot.group.position.set(story.robotX, 0, story.robotZ)
      animateRobot(robot, robot.group.position.x)
      setCargo(robot, stage <= 1 ? 'backpack' : story.groceries ? 'groceries' : 'none')

      companion.group.visible = current < 0.18
      companion.group.position.set(Math.min(x,2.9) - 2.1, 0, -1.3)
      animateJourneyCharacter(companion,Math.min(x,2.9)*Math.PI/companion.profile.step,current<.06?speed:0,time,reduced,dt)

      world.update(current, time, reduced, stage)
      world.lampGlow.emissiveIntensity = THREE.MathUtils.lerp(0.15, 2.1, THREE.MathUtils.clamp((current - 0.4) / 0.18, 0, 1) * (1 - THREE.MathUtils.clamp((current - 0.72) / 0.18, 0, 1)))

      colorAt(current, background)
      ;(scene.fog as THREE.Fog).color.copy(background)
      const night = THREE.MathUtils.clamp((current - 0.4) / 0.18, 0, 1) * (1 - THREE.MathUtils.clamp((current - 0.7) / 0.18, 0, 1))
      key.intensity = THREE.MathUtils.lerp(3.4, 0.65, night)
      key.color.copy(dayKey).lerp(nightKey, night)
      hemisphere.intensity = THREE.MathUtils.lerp(2.1, 0.75, night)
      fill.intensity = THREE.MathUtils.lerp(0.85, 1.45, night)
      portraitFill.intensity = THREE.MathUtils.lerp(.9, 3.0, night)
      portraitFill.position.set(x + .7, 1.7, z+1.0)
      renderer.toneMappingExposure = THREE.MathUtils.lerp(1.06, 0.9, night)

      const isMobileNow = window.innerWidth < 768
      const sideOffset = isMobileNow ? 0 : -1.75
      const childView = 1 - THREE.MathUtils.smoothstep(current, 0, .19)
      const playView=THREE.MathUtils.smoothstep(current,.076,.10)*(1-THREE.MathUtils.smoothstep(current,.183,.2))
      const cameraX=THREE.MathUtils.lerp(x,2.75,playView)
      target.set(cameraX + sideOffset, isMobileNow ? .12 : .9 - childView * .12, -.1+z*.35)
      desiredCamera.set(cameraX + (isMobileNow ? 4.6 : 3.7), isMobileNow ? 2.35 - childView * .22 : 2.5 - childView * .35, isMobileNow ? 7.1 : 5.7)

      if(isMobileNow && playView>0) {
        // A frontal two-subject composition keeps the child on the ramp and the
        // waiting robot inside the narrow viewport, above the copy area.
        closeTarget.set(3.9,.12,-2.8);closeCamera.set(4.7,2.9,7.9)
        target.lerp(closeTarget,playView);desiredCamera.lerp(closeCamera,playView)
      }

      // Open the river view while retaining the continuous side-follow camera.
      const riverView = THREE.MathUtils.smoothstep(current, .60, .67) * (1 - THREE.MathUtils.smoothstep(current, .75, .79))
      if (!isMobileNow) {
        desiredCamera.x -= riverView * 1.25
        desiredCamera.y += riverView * .28
        desiredCamera.z += riverView * .35
      }

      const robotClose = Math.max(0, 1 - Math.abs(current - 0.8) / 0.027)
      if (robotClose > 0) {
        closeCamera.set(x - FOLLOW_GAP, 1.15, 1.35)
        closeTarget.set(x - FOLLOW_GAP, 0.65, -.65)
        desiredCamera.lerp(closeCamera, robotClose)
        target.lerp(closeTarget, robotClose)
      }
      const finale = THREE.MathUtils.clamp((current - 0.992) / 0.008, 0, 1)
      if (finale > 0) {
        desiredCamera.x += finale * 1.4
        desiredCamera.y += finale * 1.2
        desiredCamera.z += finale * 2.1
        target.z -= finale * 0.4
      }
      camera.position.copy(desiredCamera)
      camera.lookAt(target)
      key.position.set(x - 4, 8, 5)
      keyTarget.position.set(x, 0, 0)

      renderer.shadowMap.needsUpdate = tick < 4 || previousStage !== stage || (tick % 2 === 0 && (speed > 0.01 || activeCharacter.motion > .001 || Math.abs(current-progressRef.current)>.00005))
      previousStage = stage
      renderer.render(scene, camera)
      if (import.meta.env.DEV && tick % 15 === 0) {
        const bounds = new THREE.Box3().setFromObject(activeCharacter.group)
        const top = new THREE.Vector3(x, bounds.max.y, z).project(camera)
        const bottom = new THREE.Vector3(x, .035, z).project(camera)
        Object.assign(window, { __JOURNEY_REVIEW__: {
          progress: current, age: ages[stage], visible: characters.filter(c => c.group.visible).length,
          x,z,elevation:story.elevation,robotX:story.robotX,robotZ:story.robotZ,signal:story.green?'green':'red',seated:story.seated,activity:story.activity,run:story.run,yaw:story.yaw,followGap:FOLLOW_GAP,phase: journeyGaitPhase(story.gaitX, stage), motion: activeCharacter.motion, reduced,
          screenHeightPx: Math.round((top.y - bottom.y) * mount.clientHeight / 2),
          groundY: activeCharacter.group.position.y,
          feetY: activeCharacter.legs.map(l => l.ankle.localToWorld(new THREE.Vector3(0, -.065, 0)).y),
          zones: world.zones.filter(z => z.visible).map(z => z.name),
          cargo: stage <= 1 ? 'backpack' : story.groceries ? 'groceries' : 'none',
          backgroundMotion: !reduced,
          drawCalls: renderer.info.render.calls, triangles: renderer.info.render.triangles,
          geometries: renderer.info.memory.geometries, textures: renderer.info.memory.textures,
        } })
      }
      if (tick === 10) Object.assign(window, { __SCENE_STATS__: { drawCalls: renderer.info.render.calls, triangles: renderer.info.render.triangles, geometries: renderer.info.memory.geometries, pixelRatio } })
      if (!announced && tick > 2) {
        announced = true
        setStatus('ready')
      }
      if (tick === 3) {
        Object.assign(window, {
          __SCENE_READY__: true,
          __seek: (value: number) => { current = THREE.MathUtils.clamp(value, 0, 1) },
        })
      }

      if (dt > 0.029) slowFrames += 1
      else slowFrames = Math.max(0, slowFrames - 1)
      if (slowFrames > 70 && pixelRatio > 0.9) {
        pixelRatio = Math.max(0.9, pixelRatio - 0.2)
        renderer.setPixelRatio(pixelRatio)
        renderer.setSize(mount.clientWidth, mount.clientHeight)
        slowFrames = 0
      }
    }

    render()
    return () => {
      disposed = true
      cancelAnimationFrame(frame)
      clock.dispose()
      observer.disconnect()
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost)
      const disposedGeometries = new Set<THREE.BufferGeometry>()
      const disposedMaterials = new Set<THREE.Material>()
      characters.forEach(c => scene.remove(c.group))
      characters.forEach(c => c.group.traverse(o => { if (o instanceof THREE.Mesh && o.userData.contact) o.material.dispose() }))
      characterResources.dispose()
      world.dispose()
      worldRef.current = null
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh) {
          if (!disposedGeometries.has(object.geometry)) { object.geometry.dispose(); disposedGeometries.add(object.geometry) }
          const materials = Array.isArray(object.material) ? object.material : [object.material]
          materials.forEach((material) => { if (!disposedMaterials.has(material)) { material.dispose(); disposedMaterials.add(material) } })
        }
      })
      renderer.dispose()
      renderer.domElement.remove()
    }
  }, [progressRef])

  useEffect(() => {
    worldRef.current?.translateLabels(t)
    mountRef.current?.querySelector('canvas')?.setAttribute('aria-label', t('Interactive 3D concept journey showing one person growing through five life stages with a mobile companion'))
  }, [t, status])

  return (
    <div className={`journey-canvas journey-canvas--${status}`}>
      <div className="scene-fallback" aria-hidden="true">
        <span className="fallback-sun" /><span className="fallback-path" /><span className="fallback-person" /><span className="fallback-robot" />
      </div>
      <div ref={mountRef} className="canvas-mount" />
      {status === 'loading' && <div className="scene-loading" role="status"><span className="loading-mark" />{t("Preparing the 3D journey…")}</div>}
      {status === 'error' && <div className="scene-error" role="status">{t("3D view unavailable. The complete journey remains readable below.")}</div>}
    </div>
  )
}

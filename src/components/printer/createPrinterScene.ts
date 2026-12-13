/**
 * Three.js scene for the archive printer. Loaded on demand (see PrinterStage),
 * so three.js stays out of the main bundle.
 */
import * as THREE from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import { createPaperTexture } from './paperTexture'

const MODEL_URL = '/models/printer_animation.glb'

/** Window into the 932 x 1172 reference frame the hero camera was solved for. */
export const VIEW = { fullWidth: 932, fullHeight: 1172, x: 60, y: -30, width: 980, height: 1202 }

export interface PrinterScene {
  /** 0 = lid shut and no paper, 1 = lid open and the ribbon fully out. */
  setProgress: (value: number) => void
  /** Stop rendering while the canvas is off screen. */
  setActive: (active: boolean) => void
  /** Current frame as a transparent WebP, used to regenerate the poster image. */
  snapshot: () => string
  dispose: () => void
}

export async function createPrinterScene(
  host: HTMLElement,
  onContextLost: () => void,
): Promise<PrinterScene> {
  // Throws when WebGL is unavailable; the caller keeps the poster.
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFShadowMap
  renderer.toneMapping = THREE.NeutralToneMapping

  const scene = new THREE.Scene()
  const room = new RoomEnvironment()
  const pmrem = new THREE.PMREMGenerator(renderer)
  const environment = pmrem.fromScene(room, 0.04)
  scene.environment = environment.texture
  scene.environmentIntensity = 0.45
  room.dispose()
  pmrem.dispose()

  const camera = new THREE.PerspectiveCamera(25.16, VIEW.fullWidth / VIEW.fullHeight, 0.1, 50)
  camera.position.set(1.672, 2.685, 3.617)
  camera.lookAt(1.2712, 2.0713, 2.9368)
  camera.setViewOffset(VIEW.fullWidth, VIEW.fullHeight, VIEW.x, VIEW.y, VIEW.width, VIEW.height)

  const sun = new THREE.DirectionalLight(0xfff3e6, 2.4)
  sun.position.set(-1.64, 1.76, 0.72)
  sun.castShadow = true
  sun.shadow.mapSize.set(1024, 1024)
  Object.assign(sun.shadow.camera, { left: -2.4, right: 2.4, top: 2.4, bottom: -2.4 })
  sun.shadow.normalBias = 0.006
  scene.add(sun)

  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(12, 12),
    new THREE.ShadowMaterial({ opacity: 0.28 }),
  )
  floor.rotation.x = -Math.PI / 2
  floor.receiveShadow = true
  scene.add(floor)

  const release = () => {
    scene.traverse((object) => {
      if (!(object instanceof THREE.Mesh)) return
      object.geometry.dispose()
      for (const material of [object.material].flat()) {
        for (const value of Object.values(material)) {
          if (value instanceof THREE.Texture) value.dispose()
        }
        material.dispose()
      }
      if (object instanceof THREE.SkinnedMesh) object.skeleton.dispose()
    })
    environment.dispose()
    sun.shadow.map?.dispose()
    renderer.dispose()
    renderer.forceContextLoss()
    renderer.domElement.remove()
  }

  let model: THREE.Group
  let clips: THREE.AnimationClip[]
  let paper: THREE.CanvasTexture
  try {
    const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
    const [gltf, texture] = await Promise.all([loader.loadAsync(MODEL_URL), createPaperTexture()])
    model = gltf.scene
    clips = gltf.animations
    paper = texture
  } catch (error) {
    release()
    throw error
  }

  model.traverse((object) => {
    if (!(object instanceof THREE.Mesh)) return
    const material = object.material as THREE.MeshStandardMaterial
    object.castShadow = material.name !== 'Scan_Glass'
    object.receiveShadow = true
    // The paper travels far from its initial bounds.
    if (object instanceof THREE.SkinnedMesh) object.frustumCulled = false
    if (material.name === 'Paper_Print') {
      material.map?.dispose()
      material.map = paper
    }
  })
  scene.add(model)

  const mixer = new THREE.AnimationMixer(model)
  const action = (name: string) => {
    const clip = THREE.AnimationClip.findByName(clips, name)
    if (!clip) throw new Error(`Missing animation ${name}`)
    const result = mixer.clipAction(clip)
    result.clampWhenFinished = true
    return result
  }
  const lid = action('LidOpen').setLoop(THREE.LoopOnce, 1)
  const feed = action('PaperFeed').setLoop(THREE.LoopOnce, 1)
  const print = action('PrintCycle')
  lid.play().paused = true
  feed.play().paused = true

  let target = 0
  let current = 0
  let lidOpen = false
  let printing = false
  let movedAt = -Infinity
  let lidMovedAt = -Infinity
  let dirty = true
  const timer = new THREE.Timer()

  const frame = (time: number) => {
    timer.update(time)
    const delta = Math.min(timer.getDelta(), 0.05)
    const now = time / 1000

    const gap = target - current
    const feeding = Math.abs(gap) > 0.0005
    if (feeding) {
      current += gap * (1 - Math.exp(-delta * 4))
      movedAt = now
    } else {
      current = target
    }

    if (target > 0.02 !== lidOpen) {
      lidOpen = target > 0.02
      lid.paused = false
      lid.enabled = true
      lid.timeScale = lidOpen ? 1 : -1
      lid.play()
      lidMovedAt = now
    }

    // The mechanism runs while paper is moving, then settles.
    if (feeding && !printing) {
      printing = true
      print.reset().fadeIn(0.15).play()
    } else if (printing && now - movedAt > 0.5) {
      printing = false
      print.fadeOut(0.3)
    }

    const busy = feeding || printing || now - movedAt < 1 || now - lidMovedAt < 1.7
    if (!busy && !dirty) return
    dirty = false
    feed.time = current * feed.getClip().duration
    mixer.update(delta)
    renderer.render(scene, camera)
  }

  const resize = () => {
    const { clientWidth, clientHeight } = host
    if (!clientWidth || !clientHeight) return
    renderer.setSize(clientWidth, clientHeight, false)
    dirty = true
  }
  renderer.domElement.style.cssText = 'display:block;width:100%;height:100%'
  renderer.domElement.addEventListener('webglcontextlost', onContextLost)
  host.appendChild(renderer.domElement)
  const observer = new ResizeObserver(resize)
  observer.observe(host)
  resize()

  return {
    setProgress: (value) => {
      target = THREE.MathUtils.clamp(value, 0, 1)
    },
    setActive: (active) => {
      dirty = true
      renderer.setAnimationLoop(active ? frame : null)
    },
    snapshot: () => {
      feed.time = current * feed.getClip().duration
      mixer.update(0)
      renderer.render(scene, camera)
      return renderer.domElement.toDataURL('image/webp', 0.86)
    },
    dispose: () => {
      renderer.setAnimationLoop(null)
      observer.disconnect()
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost)
      mixer.stopAllAction()
      release()
    },
  }
}

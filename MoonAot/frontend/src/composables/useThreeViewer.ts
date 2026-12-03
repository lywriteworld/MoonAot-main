import { onBeforeUnmount, type Ref } from 'vue'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'

export interface ThreeViewerCtx {
  scene: THREE.Scene | null
  renderer: THREE.WebGLRenderer | null
  camera: THREE.Camera | null
  controls: OrbitControls | null
}

export interface ThreeViewerOptions {
  /** 场景背景色（十六进制）。 */
  bg: number
  /** 相机工厂（正交/透视由调用方决定，可在返回前自定义位置）。 */
  makeCamera: () => THREE.Camera
  /** 场景就绪后的自定义内容（灯光/网格等）。 */
  onAfterInit?: (scene: THREE.Scene) => void
  /** 每帧渲染前的额外逻辑（如更新自定义状态）。 */
  onTick?: () => void
  /** resize 时的相机投影更新（宽高已由骨架 setSize）。 */
  onResize?: (w: number, h: number) => void
  /** 释放调用方自己的资源（几何体/材质等）。 */
  onDispose?: () => void
}

/**
 * Three.js 查看器公共骨架（CadViewer 与 ModelViewer 共用）：
 * Scene/WebGLRenderer/OrbitControls/ResizeObserver/渲染循环/销毁，避免两处复制。
 * viewport 由调用方提供（模板 ref 绑定）。
 */
export function useThreeViewer(viewport: Ref<HTMLElement | null>, opts: ThreeViewerOptions) {
  const ctx: ThreeViewerCtx = { scene: null, renderer: null, camera: null, controls: null }
  let raf = 0
  let resizeObs: ResizeObserver | null = null

  function resize() {
    const el = viewport.value
    if (!el || !ctx.renderer || !ctx.camera) return
    const w = el.clientWidth || 1
    const h = el.clientHeight || 1
    ctx.renderer.setSize(w, h, false)
    opts.onResize?.(w, h)
  }

  function init() {
    if (!viewport.value || ctx.scene) return
    const scene = new THREE.Scene()
    scene.background = new THREE.Color(opts.bg)
    const camera = opts.makeCamera()
    const renderer = new THREE.WebGLRenderer({ antialias: true })
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1))
    viewport.value.appendChild(renderer.domElement)
    const controls = new OrbitControls(camera, renderer.domElement)
    controls.enableDamping = true
    ctx.scene = scene
    ctx.camera = camera
    ctx.renderer = renderer
    ctx.controls = controls
    opts.onAfterInit?.(scene)
    resizeObs = new ResizeObserver(resize)
    resizeObs.observe(viewport.value)
    resize()
    const loop = () => {
      raf = requestAnimationFrame(loop)
      opts.onTick?.()
      controls.update()
      renderer.render(scene, camera)
    }
    loop()
  }

  function dispose() {
    cancelAnimationFrame(raf)
    resizeObs?.disconnect()
    resizeObs = null
    ctx.controls?.dispose()
    opts.onDispose?.()
    ctx.renderer?.dispose()
    if (ctx.renderer?.domElement.parentElement) {
      ctx.renderer.domElement.parentElement.removeChild(ctx.renderer.domElement)
    }
    ctx.renderer = null
    ctx.scene = null
    ctx.camera = null
    ctx.controls = null
  }

  onBeforeUnmount(dispose)
  return { ctx, init, resize, dispose }
}

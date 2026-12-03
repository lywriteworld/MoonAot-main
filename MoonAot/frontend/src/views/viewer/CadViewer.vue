<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import * as THREE from 'three'
import DxfParser from 'dxf-parser'
import { Maximize, Minus, Plus, RefreshCw, X } from 'lucide-vue-next'
import { urls } from '../../api'
import { host } from '../../host'
import { basename, clamp } from '../../utils'
import { useThreeViewer } from '../../composables/useThreeViewer'

const route = useRoute()
const path = ref(String(route.query.path || ''))
const loading = ref(true)
const error = ref('')
const stats = ref('')
const viewport = ref<HTMLElement | null>(null)

const { ctx, init, dispose } = useThreeViewer(viewport, {
  bg: 0x0a0f16,
  makeCamera: () => new THREE.OrthographicCamera(-1, 1, 1, -1, -1000, 1000),
  onResize: (w, h) => {
    const c = ctx.camera as THREE.OrthographicCamera | null
    if (!c) return
    const aspect = w / h
    const halfH = (c.top - c.bottom) / 2 || 1
    c.left = -halfH * aspect
    c.right = halfH * aspect
    c.updateProjectionMatrix()
  },
  onDispose: () => {
    ctx.scene?.traverse(o => { const m = o as THREE.Mesh; m.geometry?.dispose() })
  },
})
let allPoints: THREE.Vector3[] = []

function pushSeg(arr: number[], a: any, b: any) {
  arr.push(a.x || 0, a.y || 0, a.z || 0, b.x || 0, b.y || 0, b.z || 0)
}

function buildGeometry(entities: any[]): THREE.BufferGeometry {
  const arr: number[] = []
  const pts: THREE.Vector3[] = []
  const addPt = (x: number, y: number, z = 0) => pts.push(new THREE.Vector3(x, y, z))
  for (const e of entities) {
    const t = String(e.type || '').toUpperCase()
    if (t === 'LINE' && e.vertices?.length >= 2) {
      pushSeg(arr, e.vertices[0], e.vertices[1])
      addPt(e.vertices[0].x, e.vertices[0].y, e.vertices[0].z || 0)
      addPt(e.vertices[1].x, e.vertices[1].y, e.vertices[1].z || 0)
    } else if ((t === 'LWPOLYLINE' || t === 'POLYLINE') && e.vertices?.length >= 2) {
      for (let i = 0; i < e.vertices.length - 1; i++) pushSeg(arr, e.vertices[i], e.vertices[i + 1])
      if (e.shape || e.closed) pushSeg(arr, e.vertices[e.vertices.length - 1], e.vertices[0])
      for (const v of e.vertices) addPt(v.x, v.y, v.z || 0)
    } else if (t === 'CIRCLE' && e.center) {
      const r = e.radius || 0, n = 72
      for (let i = 0; i < n; i++) {
        const a1 = i / n * Math.PI * 2, a2 = (i + 1) / n * Math.PI * 2
        const p1 = { x: e.center.x + Math.cos(a1) * r, y: e.center.y + Math.sin(a1) * r }
        const p2 = { x: e.center.x + Math.cos(a2) * r, y: e.center.y + Math.sin(a2) * r }
        pushSeg(arr, p1, p2); addPt(p1.x, p1.y); addPt(p2.x, p2.y)
      }
    } else if (t === 'ARC' && e.center) {
      let a1 = e.startAngle || 0, a2 = e.endAngle || 0
      if (Math.abs(a2 - a1) > Math.PI * 3) { a1 = a1 * Math.PI / 180; a2 = a2 * Math.PI / 180 }
      if (a2 < a1) a2 += Math.PI * 2
      const r = e.radius || 0, n = 48
      for (let i = 0; i < n; i++) {
        const b1 = a1 + (a2 - a1) * i / n, b2 = a1 + (a2 - a1) * (i + 1) / n
        const p1 = { x: e.center.x + Math.cos(b1) * r, y: e.center.y + Math.sin(b1) * r }
        const p2 = { x: e.center.x + Math.cos(b2) * r, y: e.center.y + Math.sin(b2) * r }
        pushSeg(arr, p1, p2); addPt(p1.x, p1.y); addPt(p2.x, p2.y)
      }
    } else if (t === 'ELLIPSE' && e.center && e.majorAxisEndPoint) {
      const mx = e.majorAxisEndPoint.x, my = e.majorAxisEndPoint.y
      const rx = Math.hypot(mx, my), ry = rx * (e.axisRatio || 1)
      const rot = Math.atan2(my, mx)
      const a1 = e.startAngle || 0, a2 = e.endAngle ?? Math.PI * 2
      const n = 64
      for (let i = 0; i < n; i++) {
        const b1 = a1 + (a2 - a1) * i / n, b2 = a1 + (a2 - a1) * (i + 1) / n
        const p1 = { x: e.center.x + Math.cos(b1) * rx * Math.cos(rot) - Math.sin(b1) * ry * Math.sin(rot), y: e.center.y + Math.cos(b1) * rx * Math.sin(rot) + Math.sin(b1) * ry * Math.cos(rot) }
        const p2 = { x: e.center.x + Math.cos(b2) * rx * Math.cos(rot) - Math.sin(b2) * ry * Math.sin(rot), y: e.center.y + Math.cos(b2) * rx * Math.sin(rot) + Math.sin(b2) * ry * Math.cos(rot) }
        pushSeg(arr, p1, p2); addPt(p1.x, p1.y); addPt(p2.x, p2.y)
      }
    }
  }
  allPoints = pts
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(arr, 3))
  return geo
}

function fitView() {
  if (!ctx.camera || !ctx.controls) return
  if (!allPoints.length) return
  const box = new THREE.Box3().setFromPoints(allPoints)
  const center = box.getCenter(new THREE.Vector3())
  const size = box.getSize(new THREE.Vector3())
  const maxDim = Math.max(size.x, size.y, 1)
  const aspect = (viewport.value?.clientWidth || 1) / (viewport.value?.clientHeight || 1)
  const half = maxDim * 0.62
  ctx.camera.left = -half * aspect
  ctx.camera.right = half * aspect
  ctx.camera.top = half
  ctx.camera.bottom = -half
  ctx.camera.near = -maxDim * 10
  ctx.camera.far = maxDim * 10
  ctx.camera.zoom = 1
  ctx.camera.position.set(center.x, center.y, maxDim * 2)
  ctx.camera.up.set(0, 1, 0)
  ctx.camera.lookAt(center.x, center.y, 0)
  ctx.camera.updateProjectionMatrix()
  ctx.controls.target.set(center.x, center.y, 0)
  ctx.controls.update()
  stats.value = `${size.x.toFixed(1)} × ${size.y.toFixed(1)} · ${allPoints.length} 点`
}

function zoomBy(f: number) {
  if (!ctx.camera) return
  ctx.camera.zoom = clamp(ctx.camera.zoom * f, 0.02, 50)
  ctx.camera.updateProjectionMatrix()
}

async function load() {
  loading.value = true
  error.value = ''
  try {
    const res = await fetch(urls.media(path.value))
    if (!res.ok) throw new Error('读取文件失败：' + res.status)
    const text = await res.text()
    const dxf = new DxfParser().parseSync(text) as any
    const entities = dxf?.entities || []
    if (!entities.length) throw new Error('DXF 中没有可显示的实体')
    if (ctx.scene) {
      const old = ctx.scene.getObjectByName('cad-lines')
      if (old) {
        ctx.scene.remove(old)
        const g = (old as THREE.LineSegments).geometry
        g.dispose()
      }
      const geo = buildGeometry(entities)
      const mat = new THREE.LineBasicMaterial({ color: 0xa8d8ff })
      const lines = new THREE.LineSegments(geo, mat)
      lines.name = 'cad-lines'
      ctx.scene.add(lines)
    }
    fitView()
    host.setTitle(basename(path.value))
  } catch (e) {
    error.value = e instanceof Error ? e.message : String(e)
  } finally {
    loading.value = false
  }
}

onMounted(async () => { init(); await load() })
</script>

<template>
  <div class="viewer cad-viewer">
    <header class="viewer-bar">
      <div class="viewer-left">
        <button class="viewer-btn" title="关闭" @click="host.closeWindow()"><x :size="17" /></button>
        <div class="viewer-name">
          <strong :title="path">{{ basename(path) || 'CAD 图纸' }}</strong>
          <span>DXF · {{ stats || '二维图纸' }}</span>
        </div>
      </div>
      <div class="viewer-right">
        <button class="viewer-btn" title="刷新" @click="load"><refresh-cw :size="16" /></button>
        <button class="viewer-btn" title="缩小" @click="zoomBy(0.8)"><minus :size="16" /></button>
        <button class="viewer-btn" title="放大" @click="zoomBy(1.25)"><plus :size="16" /></button>
        <button class="viewer-btn" title="适应窗口" @click="fitView"><maximize :size="16" /></button>
      </div>
    </header>
    <div v-if="loading" class="viewer-loading"><span>正在解析 DXF 图纸…</span></div>
    <div v-else-if="error" class="viewer-error">{{ error }}</div>
    <div ref="viewport" class="cad-viewport" :class="{ hidden: loading || !!error }" />
  </div>
</template>

<style scoped>
.cad-viewer { display: flex; flex-direction: column; height: 100%; background: #0a0f16; }
.cad-viewport { flex: 1; min-height: 0; position: relative; }
.cad-viewport :deep(canvas) { display: block; width: 100%; height: 100%; }
.cad-viewport.hidden { visibility: hidden; position: absolute; }
</style>

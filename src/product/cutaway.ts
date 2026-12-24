import * as T from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { frame } from './model'
import { pose } from './sequence'
import type { Rig } from './components'

// Batch repeated contacts and speaker windings without merging moving joints.
function batch(model: T.Group) {
  const parts: T.Group[] = []
  model.traverse((o) => {
    if (o instanceof T.Group) parts.push(o)
  })
  for (const part of parts) {
    const sets = new Map<T.Material, T.Mesh[]>()
    for (const child of part.children) {
      if (!(child instanceof T.Mesh) || child.children.length || child.material.transparent) continue
      const list = sets.get(child.material) ?? []
      list.push(child)
      sets.set(child.material, list)
    }
    for (const [material, items] of sets) {
      if (items.length < 2) continue
      const buffers = items.map((item) => {
        item.updateMatrix()
        const g = item.geometry.clone()
        g.deleteAttribute('uv')
        g.applyMatrix4(item.matrix)
        return g.index ? g.toNonIndexed() : g
      })
      const merged = mergeGeometries(buffers)
      if (merged) {
        part.remove(...items)
        part.add(new T.Mesh(merged, material))
      }
      buffers.forEach((g) => g.dispose())
    }
  }
}
export function createCutaway(canvas: HTMLCanvasElement, exporting = false) {
  const gl = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    preserveDrawingBuffer: exporting,
  })
  const scene = new T.Scene()
  const rig: Rig = []
  const model = frame(rig)
  batch(model)
  scene.add(model)
  const camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.05, 80)
  camera.position.z = 30
  const center = new T.Vector3(),
    focus = new T.Vector3(),
    point = new T.Vector3()
  let aspect = 1
  function size(width: number, height: number, dpr = 1) {
    aspect = width / height
    gl.setPixelRatio(dpr)
    gl.setSize(width, height, false)
  }
  function render(t: number, scale = 1) {
    const state = pose(t)
    const { yaw, pitch, roll, macro, lenses, hinges, housing } = state
    model.rotation.set(pitch, yaw, roll, 'ZXY')
    for (const move of rig) move(state)
    // Fit the assembly envelope first, then push in to the exposed right arm.
    let left = Infinity,
      right = -Infinity,
      top = -Infinity,
      bottom = Infinity
    function bound(x: number, y: number, z: number) {
      point.set(x, y, z).applyEuler(model.rotation)
      left = Math.min(left, point.x)
      right = Math.max(right, point.x)
      top = Math.max(top, point.y)
      bottom = Math.min(bottom, point.y)
    }
    for (const s of [-1, 1]) {
      bound(s * 3.38, 1.1, -0.23)
      bound(s * 2.86, -1.11, -0.11)
      bound(s * (2.91 + 0.24 * lenses), 0.93 - 0.68 * lenses, -0.05 + 2.17 * lenses)
      bound(s * (2.6 + 0.24 * lenses), -1.01 - 0.68 * lenses, -0.04 + 2.17 * lenses)
      bound(s * (0.7 + 0.24 * lenses), -0.84 - 0.68 * lenses, 0.1 + 2.17 * lenses)
      bound(s * (2.8 + 0.62 * hinges), 0.03 + 0.16 * hinges, -6.61 - 1.36 * hinges)
      bound(s * (3.3 + 0.62 * hinges), 1.07 + 0.16 * hinges, -4.99 - 1.36 * hinges)
      bound(
        s * (3.38 + 0.62 * hinges + 0.92 * housing),
        1.05 + 0.16 * hinges + 1.63 * housing,
        -3.57 - 1.36 * hinges - 0.22 * housing,
      )
      bound(s * (3.2 + 0.27 * hinges), 1.08 + 0.926 * hinges, -0.56 - 0.61 * hinges)
    }
    center.set((left + right) / 2, (top + bottom) / 2, 0)
    focus.set(4.79, 1.36, -3.79).applyEuler(model.rotation)
    focus.z = 0
    center.lerp(focus, macro)
    model.position.copy(center).negate()
    const fit = Math.max((right - left) / aspect, top - bottom) * 0.55
    const zoom = Math.max(4.13, 6.64 / aspect) * 0.5
    const span = T.MathUtils.lerp(fit, zoom, macro) / scale
    camera.left = -span * aspect
    camera.right = span * aspect
    camera.bottom = -span
    camera.top = span
    camera.updateProjectionMatrix()
    gl.render(scene, camera)
    // Guides follow the same projection as the part, including camera zoom.
    function project(x: number, y: number, z: number) {
      const p = model.localToWorld(new T.Vector3(x, y, z)).project(camera)
      return [(p.x + 1) * 50, (1 - p.y) * 50]
    }
    return [
      project(-2.86, -0.56, 1.62),
      project(3.46, 1.79, -1.17),
      project(-4.69, 2.58, -4.32),
      project(5.64, 0.28, -4.65),
    ]
  }
  return {
    size,
    render,
    dispose() {
      scene.traverse((o) => {
        if (o instanceof T.Mesh) {
          o.geometry.dispose()
          o.material.map?.dispose()
          o.material.dispose()
        }
      })
      gl.dispose()
    },
  }
}

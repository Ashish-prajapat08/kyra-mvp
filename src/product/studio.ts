import * as T from 'three'
import { frame } from './model'

export const start = [-0.58, 0.192, -0.046]
const points = [
  [3.13, 0.8, 0],
  [3.19, 0.54, -3.33],
  [3.18, 1.1, -1.93],
  [-2.35, 1, 0.05],
]
export function createStudio(canvas: HTMLCanvasElement) {
  const gl = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    preserveDrawingBuffer: import.meta.env.DEV,
  })
  const scene = new T.Scene(),
    model = frame()
  const camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 60)
  camera.position.z = 20
  scene.add(model)
  function size(w: number, h: number, dpr = Math.min(Math.max(devicePixelRatio, 1.65), 2)) {
    gl.setPixelRatio(dpr)
    gl.setSize(w, h, false)
    const half = Math.max(4.55, (2.05 * w) / h)
    camera.right = half
    camera.left = -half
    camera.top = (half * h) / w
    camera.bottom = -camera.top
    camera.updateProjectionMatrix()
  }
  // The rims and the bend above each ear are the vertical extremes during orbit.
  const envelope = [-1, 1].flatMap((sign) => [
    new T.Vector3(sign * 2.55, -1.13, -0.1),
    new T.Vector3(sign * 2.45, 1.18, -0.1),
    new T.Vector3(sign * 3.22, 1.05, -4.95),
    new T.Vector3(sign * 2.78, -0.08, -6.5),
  ])
  const sample = new T.Vector3()
  function render([yaw, pitch, roll]: number[]) {
    model.rotation.set(pitch, yaw, roll, 'ZXY')
    const left = new T.Vector3(-3.31, 0.8, -0.18).applyEuler(model.rotation)
    const right = new T.Vector3(2.68, 0.1, -6.46).applyEuler(model.rotation)
    const limit = new T.Vector3(3.31, 0.8, -0.18).applyEuler(model.rotation)
    const tip = new T.Vector3(-2.68, 0.1, -6.46).applyEuler(model.rotation)
    model.position.set(
      -(Math.min(left.x, tip.x) + Math.max(right.x, limit.x)) / 2,
      -0.36 - (pitch - 0.19) * 2,
      0,
    )
    const halfHeight = Math.max(
      ...envelope.map((point) =>
        Math.abs(sample.copy(point).applyEuler(model.rotation).y + model.position.y),
      ),
    )
    camera.zoom = Math.min(1, (camera.top - 0.06) / halfHeight)
    camera.updateProjectionMatrix()
    gl.render(scene, camera)
    return points.map(([x, y, z]) => {
      const p = model.localToWorld(new T.Vector3(x, y, z)).project(camera)
      return [(1 + p.x) * 50, (1 - p.y) * 50]
    })
  }
  return {
    render,
    size,
    dispose() {
      model.traverse((o) => {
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

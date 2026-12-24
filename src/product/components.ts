import * as T from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import type { pose } from './sequence'
type Pose = ReturnType<typeof pose>
export type Rig = Array<(state: Pose) => void>
type Finish = (base: number, gloss: number, metal?: boolean) => T.ShaderMaterial

// Explanatory cutaway. All distances are art-directed scene units.
export function hardware(half: T.Group, rig: Rig, finish: Finish, mark: T.CanvasTexture, dir: number) {
  const black = finish(0.072, 0.81),
    silver = finish(0.44, 1.85, true),
    steel = finish(0.23, 1.45, true),
    rubber = finish(0.034, 0.34)
  const alloy = (color: number, base: number, gloss: number) => {
    const m = finish(base, gloss, true)
    m.uniforms.tintColor = { value: new T.Color(color).convertLinearToSRGB() }
    m.fragmentShader =
      'uniform vec3 tintColor;\n' + m.fragmentShader.replace('vec4(col,1.)', 'vec4(col*tintColor,1.)')
    return m
  }
  const brass = alloy(0xffbd74, 0.63, 1.35),
    board = alloy(0x34626c, 0.28, 0.22)
  function joint(parent: T.Group, x: number, y: number, z: number) {
    const g = new T.Group()
    g.position.set(x, y, z)
    parent.add(g)
    return g
  }
  function box(
    parent: T.Group,
    m: T.Material,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    r = 0.012,
  ) {
    const obj = new T.Mesh(new RoundedBoxGeometry(w, h, d, 2, r), m)
    obj.position.set(x, y, z)
    parent.add(obj)
    return obj
  }
  function disk(
    parent: T.Group,
    m: T.Material,
    x: number,
    y: number,
    z: number,
    r: number,
    len: number,
    vertical = false,
  ) {
    const obj = new T.Mesh(new T.CylinderGeometry(r, r, len, 40), m)
    obj.position.set(x, y, z)
    if (!vertical) obj.rotation.z = Math.PI / 2
    parent.add(obj)
    return obj
  }
  const arm = joint(half, 0, 0, 0)
  const pin = joint(half, 3.19, 0.79, -0.56)
  const collar = joint(half, 3.19, 0.79, -0.57)
  box(half, black, 3.19, 0.79, -0.36, 0.28, 0.586, 0.27, 0.042)
  box(arm, black, 3.19, 0.79, -0.67, 0.276, 0.57, 0.19, 0.035)
  for (let i = -1; i <= 1; i++) {
    disk(collar, i ? steel : brass, 0, i * 0.18, 0, 0.126, 0.172, true)
  }
  disk(pin, silver, 0, 0, 0, 0.046, 0.51, true)
  disk(pin, silver, 0, 0.262, 0, 0.081, 0.04, true)
  box(pin, rubber, 0, 0.283, 0, 0.118, 0.004, 0.013)
  const cover = joint(arm, 3.304, 0.795, -2.15)
  box(cover, black, 0, 0, 0, 0.074, 0.46, 2.78, 0.035)
  const logo = new T.Mesh(
    new T.PlaneGeometry(0.915, 0.224),
    new T.MeshBasicMaterial({ map: mark, transparent: true, depthWrite: false }),
  )
  logo.position.set(0.038, 0, 0.75)
  logo.rotation.y = Math.PI / 2
  logo.scale.x = dir
  cover.add(logo)
  for (let i = 0; i < 6; i++) disk(cover, rubber, 0.039, -0.098, -0.86 + i * 0.053, 0.014, 0.007)
  const key = joint(arm, 3.18, 1.083, -1.92)
  box(key, steel, 0, 0.022, 0, 0.108, 0.047, 0.435, 0.02)
  box(key, rubber, 0, -0.006, 0, 0.119, 0.034, 0.461)
  const pcb = joint(arm, 3.23, 0.79, -2.075)
  box(pcb, board, 0, 0, 0, 0.049, 0.34, 2.46, 0.024)
  for (let i = 0; i < 7; i++) {
    box(pcb, brass, 0.026, 0.133 - i * 0.044, 0.58, 0.003, 0.006, 1.16)
    box(pcb, brass, 0.027, 0.133 - i * 0.044, -0.72, 0.005, 0.006, 0.77)
  }
  for (const z of [0.78, 0.14, -0.6]) {
    box(pcb, rubber, 0.052, 0, z, 0.052, 0.235, 0.29)
    box(pcb, steel, 0.08, 0, z, 0.011, 0.177, 0.221)
    for (const side of [-1, 1])
      for (let i = 0; i < 6; i++)
        box(pcb, brass, 0.042, 0.126 * side, z - 0.114 + 0.046 * i, 0.032, 0.05, 0.021, 0.004)
  }
  for (let i = 0; i < 6; i++) disk(pcb, brass, 0.029, 0.09 - i * 0.036, 1.122, 0.013, 0.015)
  const driver = joint(arm, 3.173, 0.79, -3.176)
  disk(driver, steel, 0, 0, 0, 0.19, 0.057)
  disk(driver, rubber, 0.031, 0, 0, 0.162, 0.016)
  const coil = joint(driver, 0.058, 0, 0)
  for (let i = 0; i < 5; i++) {
    const mesh = new T.Mesh(new T.TorusGeometry(0.098 + i * 0.012, 0.007, 8, 48), brass)
    mesh.rotation.y = Math.PI / 2
    coil.add(mesh)
  }
  const cone = joint(driver, 0.075, 0, 0)
  disk(cone, silver, 0, 0, 0, 0.163, 0.024)
  disk(cone, black, 0.014, 0, 0, 0.145, 0.015)
  disk(cone, steel, 0.026, 0, 0, 0.102, 0.016)
  const grille = joint(driver, 0.092, 0, 0)
  disk(grille, rubber, 0, 0, 0, 0.17, 0.025)
  for (let i = -4; i <= 4; i++)
    box(grille, silver, 0.016, i * 0.03, 0, 0.01, 0.011, Math.sqrt(0.022 - (i * 0.03) ** 2) * 2, 0.005)
  const mic = joint(half, 3.129, 0.798, -0.022)
  disk(mic, rubber, 0, 0, 0, 0.052, 0.046).rotation.set(Math.PI / 2, 0, 0)
  disk(mic, brass, 0, 0, -0.048, 0.074, 0.053).rotation.set(Math.PI / 2, 0, 0)
  const cap = joint(mic, 0, 0, 0.018)
  disk(cap, steel, 0, 0, 0, 0.038, 0.009).rotation.set(Math.PI / 2, 0, 0)
  const screws = [-1, 1].map((s) => {
    const screw = joint(arm, 3.3, 0.79, -2.15 + s * 1.3)
    disk(screw, silver, 0, 0, 0, 0.022, 0.127)
    disk(screw, steel, 0.074, 0, 0, 0.052, 0.031)
    box(screw, black, 0.092, 0, 0, 0.005, 0.072, 0.012)
    return screw
  })
  rig.push(({ hinges: h, housing: k, audio: a }) => {
    arm.position.set(0.62 * h, 0.16 * h, -1.36 * h)
    pin.position.set(3.19 + 0.265 * h, 0.79 + 0.926 * h, -0.56 - 0.61 * h)
    collar.position.set(3.19 + 0.267 * h, 0.79, -0.57 - 0.61 * h)
    cover.position.set(3.304 + 0.89 * k, 0.795 + 1.56 * k, -2.15 - 0.22 * k)
    cover.rotation.z = -0.28 * k
    key.position.y = 1.083 + 1.66 * k
    pcb.position.set(3.23 + 0.54 * k, 0.79 + 0.86 * k, -2.075 + 0.24 * k)
    driver.position.set(3.173 + 0.62 * k, 0.79 - 0.67 * k, -3.176 - 0.11 * k)
    driver.scale.setScalar(1 + 0.38 * a)
    coil.position.x = 0.058 + 0.255 * a
    cone.position.x = 0.075 + 0.51 * a
    grille.position.x = 0.092 + 0.78 * a
    mic.position.set(3.129 + 0.29 * h, 0.798 - 0.245 * h, -0.022 + 0.57 * h)
    cap.position.z = 0.018 + 0.223 * k
    screws.forEach((screw, i) => {
      screw.position.x = 3.25 + 1.11 * k
      screw.position.y = 0.79 + 1.31 * k
      screw.position.z = -2.15 + (i ? 1 : -1) * (1.3 + 0.42 * k)
    })
  })
  return arm
}

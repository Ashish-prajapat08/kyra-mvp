import { hardware, type Rig } from './components'
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import * as T from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

/** Analytic softboxes keep highlights stable without a large environment texture. */
function finish(base: number, gloss: number, metal = false) {
  return new T.ShaderMaterial({
    uniforms: { base: { value: base }, gloss: { value: gloss }, metal: { value: metal } },
    vertexShader: `varying vec3 n,v;
 void main(){n=normalMatrix*normal;v=(modelViewMatrix*vec4(position,1.)).xyz;
 gl_Position=projectionMatrix*vec4(v,1.);}`,
    fragmentShader: `uniform float base,gloss;uniform bool metal;varying vec3 n,v;
 float strip(float x,float w,float blur){return 1.-smoothstep(w,w+blur,abs(x));}
 void main(){
 vec3 N=normalize(n), V=normalize(vec3(-v.xy*.035,1.));
 vec3 r=reflect(-V,N);
 float fres=pow(1.-max(dot(N,V),0.),3.);
 float side=strip(r.x+.68*r.z,.13,.39);
 float high=strip(r.y-.84+.14*r.x,.017,.085);
 float rim=strip(r.x-.7*r.z,.024,.12)*smoothstep(.05,.75,r.y);
 float lower=strip(r.y+.71+.07*r.x,.016,.13);
 float broad=strip(r.y-.32+.22*r.x,.06,.58);
 float spec=.09*broad+.39*side*(.36+.64*smoothstep(-.4,.9,r.y))+.94*high+.58*rim+.23*lower;
 spec+=.47*strip(r.z+.32,.08,.21)+.28*strip(r.x+.93,.02,.11);
 vec3 tint=mix(vec3(1.,.95,.935),vec3(.87,.93,1.),smoothstep(-.6,.7,r.y));
 float b=base*(.68+.28*N.y+.21*N.z);
 vec3 col=vec3(b*.91,b*.96,b)+tint*(gloss*(.32+fres*1.6)*spec+fres*.075);
 if(metal)col+=vec3(.26*spec+.045);
 gl_FragColor=vec4(col,1.);
 }`,
  })
}
function front() {
  const s = new T.Shape()
  s.moveTo(0, 0.67)
  for (const d of [1, -1]) {
    const curve = (a: number, b: number, c: number, f: number, x: number, y: number) =>
      s.bezierCurveTo(d * a, b, d * c, f, d * x, y)
    if (d === 1) {
      curve(0.37, 0.67, 0.38, 0.77, 0.63, 0.91)
      curve(1.16, 1.25, 2.66, 1.17, 3.29, 1.03)
      s.lineTo(3.29, 0.55)
      curve(3.04, 0.46, 3.09, -0.48, 2.64, -0.86)
      curve(2.35, -1.14, 1.41, -1.17, 0.97, -0.97)
      curve(0.44, -0.74, 0.4, -0.17, 0.275, 0.235)
      curve(0.236, 0.355, 0.16, 0.37, 0, 0.37)
    } else {
      curve(0.16, 0.37, 0.236, 0.355, 0.275, 0.235)
      curve(0.4, -0.17, 0.44, -0.74, 0.97, -0.97)
      curve(1.41, -1.17, 2.35, -1.14, 2.64, -0.86)
      curve(3.09, -0.48, 3.04, 0.46, 3.29, 0.55)
      s.lineTo(-3.29, 1.03)
      curve(2.66, 1.17, 1.16, 1.25, 0.63, 0.91)
      curve(0.38, 0.77, 0.37, 0.67, 0, 0.67)
    }
    const h = new T.Path()
    h.moveTo(d * 0.52, 0.23)
    h.bezierCurveTo(d * 0.5, 0.82, d * 0.99, 0.92, d * 1.64, 0.93)
    h.bezierCurveTo(d * 2.47, 0.94, d * 2.93, 0.85, d * 2.91, 0.27)
    h.bezierCurveTo(d * 2.87, -0.76, d * 2.54, -0.96, d * 1.88, -0.96)
    h.bezierCurveTo(d * 1.01, -0.96, d * 0.58, -0.87, d * 0.52, 0.23)
    s.holes.push(h)
  }
  return s
}
function bow(g: T.BufferGeometry, lens = false) {
  g.deleteAttribute('uv')
  g.deleteAttribute('normal')
  g = mergeVertices(g)
  g.computeVertexNormals()
  const pos = g.attributes.position
  const norm = g.attributes.normal
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i),
      y = pos.getY(i)
    const prev = new T.Vector3().fromBufferAttribute(norm, i)
    prev.x += 0.052 * x * prev.z
    prev.y += 0.032 * y * prev.z
    prev.normalize()
    norm.setXYZ(i, prev.x, prev.y, prev.z)
    pos.setZ(
      i,
      pos.getZ(i) - 0.026 * x * x - 0.016 * y * y - (lens ? 0.025 * (Math.abs(x) - 1.71) ** 2 : 0),
    )
  }
  return g
}
function temple() {
  // Cross sections along the hinge, electronics housing, taper and curved tip.
  const sections = [
    [0.31, 0.79, 0.295, 0.138],
    [0.36, 0.79, 0.294, 0.14],
    [0.75, 0.795, 0.29, 0.14],
    [2, 0.805, 0.264, 0.135],
    [3.25, 0.815, 0.245, 0.127],
    [3.65, 0.84, 0.202, 0.114],
    [3.97, 0.88, 0.14, 0.097],
    [4.49, 0.898, 0.116, 0.085],
    [4.85, 0.83, 0.12, 0.082],
    [5.3, 0.59, 0.135, 0.087],
    [5.87, 0.2, 0.153, 0.09],
    [6.09, 0.095, 0.149, 0.09],
    [6.19, 0.061, 0.099, 0.07],
    [6.236, 0.059, 0.016, 0.024],
  ]
  const path = new T.CatmullRomCurve3(sections.map(([z, y, h]) => new T.Vector3(z, y, h)))
  const width = new T.CatmullRomCurve3(sections.map(([z, , , w]) => new T.Vector3(z, w, 0)))
  const pos = [],
    tri = [],
    count = 40
  for (let i = 0; i <= 128; i++) {
    const t = i / 128,
      v = path.getPoint(t),
      w = width.getPoint(t).y
    const cx = 3.19 - 0.047 * Math.max(0, v.x - 3) ** 2
    for (let j = 0; j < count; j++) {
      const angle = (Math.PI * 2 * j) / count
      const round = (n: number) =>
        Math.sign(n) * Math.pow(Math.abs(n), 0.32 + 0.49 * Math.max(0, t - 0.5))
      pos.push(cx + w * round(Math.cos(angle)), v.y + v.z * round(Math.sin(angle)), -v.x - 0.26)
      if (i) {
        const a = i * count + j,
          b = i * count + ((j + 1) % count)
        tri.push(a, b, b - count, a, b - count, a - count)
      }
    }
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  g.setIndex(tri)
  g.computeVertexNormals()
  return g
}
export function frame(rig?: Rig) {
  const group = new T.Group()
  const acetate = finish(0.062, 0.98),
    arm = finish(0.082, 0.8),
    silver = finish(0.36, 1.75, true),
    rubber = finish(0.021, 0.26)
  const shape = front()
  group.add(
    new T.Mesh(
      bow(
        new T.ExtrudeGeometry(shape, {
          curveSegments: 26,
          depth: 0.175,
          bevelSize: 0.052,
          bevelThickness: 0.054,
          bevelSegments: 7,
        }),
      ),
      acetate,
    ),
  )
  const glass = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
    vertexShader: `varying vec3 n,p;void main(){p=position;n=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec3 n,p;void main(){
 float d=abs(dot(normalize(n),vec3(0.,0.,1.)));
 float u=(p.x-sign(p.x)*1.72)*.45+p.y*.64+.62;
 float light=smoothstep(.47,.86,u)*(1.-smoothstep(.73,1.54,u));
 float top=smoothstep(-.63,1.2,p.y);
 gl_FragColor=vec4(mix(vec3(.32,.38,.49),vec3(.97,.985,1.),light*.87),.055+.15*top+.20*light+pow(1.-d,2.)*.3);
 }`,
  })
  for (const hole of shape.holes) {
    const g = new T.ShapeGeometry(new T.Shape(hole.getPoints(40)))
    g.translate(0, 0, 0.11)
    const lens = new T.Mesh(bow(g, true), glass)
    group.add(lens)
    if (rig) {
      const sign = hole.getPoint(0).x > 0 ? 1 : -1
      const path = hole
        .getSpacedPoints(100)
        .map(
          ({ x, y }) =>
            new T.Vector3(
              x,
              y,
              0.107 - 0.026 * x * x - 0.016 * y * y - 0.025 * (Math.abs(x) - 1.71) ** 2,
            ),
        )
      const edge = new T.Mesh(
        new T.TubeGeometry(new T.CatmullRomCurve3(path, true), 100, 0.016, 8, true),
        finish(0.38, 1.2, true),
      )
      lens.add(edge)
      rig.push(({ lenses: t }) => {
        lens.position.set(sign * 0.24 * t, -0.68 * t, 2.17 * t)
        lens.rotation.y = sign * 0.135 * t
      })
    }
  }
  const geometry = temple()
  const label = document.createElement('canvas')
  label.width = 512
  label.height = 128
  const ctx = label.getContext('2d')!
  ctx.font = '600 80px Arial'
  ctx.letterSpacing = '15px'
  ctx.textAlign = 'center'
  ctx.fillStyle = '#cacaca'
  ctx.fillText('KYRA', 256, 94)
  const mark = new T.CanvasTexture(label)
  mark.colorSpace = T.SRGBColorSpace
  for (const dir of [-1, 1]) {
    const half = new T.Group()
    half.scale.x = dir
    group.add(half)
    if (rig) {
      const housing = hardware(half, rig, finish, mark, dir)
      housing.add(new T.Mesh(geometry, arm))
      continue
    }
    half.add(new T.Mesh(geometry, arm))
    function box(
      x: number,
      y: number,
      z: number,
      w: number,
      h: number,
      d: number,
      r: number,
      m: T.Material,
    ) {
      const mesh = new T.Mesh(new RoundedBoxGeometry(w, h, d, 4, r), m)
      mesh.position.set(x, y, z)
      half.add(mesh)
      return mesh
    }
    box(3.19, 0.79, -0.4, 0.285, 0.59, 0.348, 0.045, acetate)
    box(3.19, 0.79, -0.553, 0.278, 0.578, 0.055, 0.024, rubber)
    box(3.192, 0.79, -0.561, 0.28, 0.577, 0.017, 0.008, silver)
    box(3.193, 0.79, -0.6, 0.278, 0.586, 0.11, 0.033, arm)
    box(3.18, 1.083, -1.92, 0.112, 0.047, 0.465, 0.022, rubber)
    box(3.18, 1.102, -1.92, 0.097, 0.032, 0.42, 0.015, arm)
    box(3.186, 0.565, -3.33, 0.145, 0.03, 0.43, 0.015, rubber)
    for (let i = 0; i < 8; i++) box(3.186, 0.549, -3.5 + i * 0.048, 0.105, 0.012, 0.011, 0.004, acetate)
    const logo = new T.Mesh(
      new T.PlaneGeometry(0.915, 0.224),
      new T.MeshBasicMaterial({ map: mark, transparent: true, depthWrite: false }),
    )
    logo.position.set(3.332, 0.789, -1.33)
    logo.rotation.y = Math.PI / 2
    logo.scale.x = dir
    half.add(logo)
    const mic = new T.Mesh(new T.SphereGeometry(0.039, 20, 10), rubber)
    mic.scale.z = 0.36
    mic.position.set(3.129, 0.798, -0.022)
    half.add(mic)
  }
  return group
}

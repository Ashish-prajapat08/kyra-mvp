import { edit } from './edit.mjs'

// Each close-up has a foreground cel, its own camera direction and a defocused
// patch of the matching location. Wide shots use the full painted frame.
const cuts = [
  [0, 0],
  [2, 0, 1],
  [4.65, 0],
  [8, 0, -1],
  [10.8, 1],
  [14.8, 1, 1],
  [21.35, 1],
  [24, 2],
  [26.38, 2, -1],
  [28.5, 3],
  [33.12, 2, 1],
  [35.25, 2],
  [38.86, 4],
  [40.12, 4, -1],
  [42.57, 4],
  [46.85, 4, 1],
  [49.73, 5],
  [52, 6],
  [53.08, 6, -1],
  [55.7, 6],
  [59.52, 6, 1],
  [62.2, 7],
  [65],
]
const chapters = [
  [0, '07:15', 'Morning brief'],
  [10.8, '09:12', 'WhatsApp'],
  [21.35, '09:13', 'Slack'],
  [24, '10:00', 'Meeting'],
  [28.5, '10:24', 'Live interpreting'],
  [33.12, '12:08', 'Meeting recap'],
  [38.86, '13:45', 'Swiggy'],
  [49.73, '14:10', 'Lunch'],
  [52, '19:06', 'Zepto'],
  [62.2, '19:28', 'Home'],
]
const clamp = (x) => Math.min(1, Math.max(0, x))
const ease = (x) => 1 - (1 - clamp(x)) ** 3
const { PI, sin, cos } = Math
function canvas(w, h) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  return c.getContext('2d')
}
export async function compose(levels) {
  const width = 1280,
    height = 720
  const ctx = canvas(width, height)
  const [morning, evening, sheet] = await Promise.all(
    ['morning', 'evening', 'poses'].map(async (n) => {
      const im = new Image()
      im.src = '/film/art/' + n + '.png'
      await im.decode()
      return im
    }),
  )
  await document.fonts.load('600 44px Inter')
  const scenes = Array.from({ length: 8 }, (_, i) => {
    const c = canvas(824, 463)
    c.drawImage(
      i < 4 ? morning : evening,
      (i % 2) * 836 + 6,
      (i % 4 > 1 ? 471 : 0) + 4,
      824,
      463,
      0,
      0,
      824,
      463,
    )
    const bg = canvas(640, 360)
    bg.filter = 'blur(12px)'
    // Use scenery outside of the main subject for reverse angles.
    const region = [0, 12, 565, 310, 507, 0, 9, 0][i]
    bg.drawImage(c.canvas, region, 55, 259, 160, -45, -45, 730, 450)
    return { wide: c.canvas, blur: bg.canvas }
  })
  const poses = Array.from({ length: 6 }, (_, i) => {
    const c = canvas(512, 506)
    c.drawImage(sheet, (i % 3) * 512, i > 2 ? 512 : 0, 512, 506, 0, 0, 512, 506)
    const data = c.getImageData(0, 0, 512, 506)
    for (let j = 3; j < data.data.length; j += 4) data.data[j] = 255 * clamp((data.data[j] - 14) / 230)
    c.putImageData(data, 0, 0)
    return c.canvas
  })
  const cream = '#fff9ee',
    gold = '#ffda83',
    mint = '#8bf3d5'
  function text(str, x, y, size, color = cream, weight = 600, align = 'left', tracking = -0.035) {
    ctx.fillStyle = color
    ctx.textAlign = align
    ctx.font = weight + ' ' + size + 'px Inter, sans-serif'
    ctx.letterSpacing = size * tracking + 'px'
    ctx.fillText(str, x, y)
  }
  function rect(x, y, w, h, r, color) {
    ctx.fillStyle = color
    ctx.beginPath()
    ctx.roundRect(x, y, w, h, r)
    ctx.fill()
  }
  function grad(y1, y2, alpha) {
    const g = ctx.createLinearGradient(0, y1, 0, y2)
    g.addColorStop(0, 'rgba(3,9,20,' + alpha + ')')
    g.addColorStop(1, 'rgba(3,9,20,0)')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, width, height)
  }
  function wave(x, y, t, color, scale = 1) {
    const f = Math.floor(t * 24)
    for (let i = -6; i <= 6; i++) {
      const h = scale * (5 + Math.min(38, (levels[f + i] || 0) * 48) * (1 - 0.05 * Math.abs(i)))
      rect(x + i * 9 * scale, y - h / 2, 5 * scale, h, 3 * scale, color)
    }
  }
  function tag(x, y, title, value, t, accent = gold) {
    ctx.save()
    ctx.globalAlpha *= ease(t * 4)
    ctx.translate(x, y + 24 * (1 - ease(t * 3)))
    const w = Math.max(280, value.length * 21 + 68, title.length * 16 + 68)
    rect(0, 0, w, 125, 26, '#101727ed')
    text(title.toUpperCase(), 28, 44, 23, accent, 660, 'left', 0.07)
    text(value, 28, 96, 39)
    ctx.restore()
  }
  function particles(t, petals) {
    ctx.save()
    for (let i = 0; i < (petals ? 23 : 39); i++) {
      const a = i * 12.57 + i * 1.632
      const z = 0.32 + (i % 7) * 0.14
      const x = ((197 * i + t * (petals ? -125 : 17) * z + 15000) % 1490) - 86 + sin(t + a) * 33
      const y = ((65 * i * i + z * t * (petals ? 100 : 15)) % 810) - 45
      ctx.fillStyle = petals ? (i % 2 ? '#f64980b5' : '#ffb9cedd') : '#fff4c695'
      ctx.beginPath()
      ctx.ellipse(x, y, z * (petals ? 14 : 2.5), z * (petals ? 5 : 2), a + t * 2, 0, 2 * PI)
      ctx.fill()
    }
    ctx.restore()
  }
  function steam(x, y, t) {
    ctx.save()
    for (let j = 0; j < 4; j++) {
      const phase = (t * 0.45 + j / 4) % 1
      ctx.strokeStyle = 'rgba(255,245,228,' + sin(PI * phase) * 0.39 + ')'
      ctx.lineWidth = 2 + phase * 3
      ctx.lineCap = 'round'
      ctx.beginPath()
      for (let n = 0; n <= 30; n++) {
        const a = phase * 5 + n * 0.16 + j
        ctx.lineTo(x + sin(a) * 10 + j * 5, y - n * 1.4 - phase * 65)
      }
      ctx.stroke()
    }
    ctx.restore()
  }
  function portrait(t, d, dir, scene, index) {
    const frame = Math.floor(t * 24)
    const active = edit.some(([at, n, a, b]) => n !== 'kyra' && t >= at && t < at + b - a)
    const vol = active ? Math.max(levels[frame], levels[frame + 1] || 0) : 0
    const blink = (d > 0.64 && d < 0.77) || (d > 3.61 && d < 3.76)
    let pose = vol < 0.079 ? 0 : vol < 0.35 ? 4 : Math.floor(t * 9) % 4 === 2 ? 2 : 1
    if (!pose && ((d > 1.22 && d < 1.55) || t > 61.93)) pose = 5
    // Eye and mouth exposures are independent so a blink can fall mid-word.
    ctx.save()
    const walking = scene === 1
    const nod = (t > 19.3 && t < 20.5) || (t > 48.7 && t < 49.6) || (t > 61 && t < 62)
    const x = (dir > 0 ? 388 : 898) + dir * (sin(d * 2.6) * 8 + 28 * (ease(d * 1.3) - 1))
    const y = 370 + 9 * sin(d * 2.5) + (walking ? sin(t * 12) * 10 : 0)
    ctx.translate(x, y)
    ctx.scale(dir, 1)
    ctx.rotate(0.026 * sin(2 * d + index) + (nod ? 0.063 * sin(d * 10) : 0))
    const s = 1.53 + 0.1 * ease(d * 0.27) + (index % 3) * 0.07
    ctx.scale(s, s)
    ctx.translate(-256, -226)
    ctx.drawImage(poses[pose], 0, 0)
    if (blink) ctx.drawImage(poses[3], 278, 132, 172, 83, 278, 132, 172, 83)
    if (!active) {
      const phase = (d * 1.16) % 1
      ctx.strokeStyle = 'rgba(255,244,201,' + (1 - phase) * 0.82 + ')'
      ctx.lineWidth = 1.8
      ctx.beginPath()
      ctx.arc(226, 221, 17 + phase * 42, 2.48, 4.05)
      ctx.stroke()
    }
    ctx.restore()
  }
  return (t) => {
    const j = cuts.findLastIndex(([a]) => a <= t)
    const [at, id, dir] = cuts[j],
      d = t - at,
      p = d / (cuts[j + 1][0] - at)
    const [, time, chapter] = chapters.findLast(([start]) => start <= t)
    ctx.save()
    if (dir) {
      ctx.drawImage(scenes[id].blur, -120 * p, -28, 1420, 797)
      portrait(t, d, dir, id, j)
      if (id === 6) {
        ctx.fillStyle = '#10226333'
        ctx.fillRect(0, 0, 1280, 720)
      }
    } else {
      const s = 1 + (j % 2 ? p : 1 - p) * (id === 5 ? 0.21 : 0.107)
      ctx.translate(
        (1 - s) * [841, 830, 640, 730, 560, 690, 590, 730][id],
        (1 - s) * (id === 5 ? 460 : 270),
      )
      ctx.scale(s, s)
      ctx.drawImage(scenes[id].wide, 0, 0, width, height)
      if (id === 0) steam(694, 539, t)
      if (id === 5) steam(1125, 237, t)
    }
    ctx.restore()
    particles(t, id === 1)
    const light = ctx.createRadialGradient(60 + 85 * cos(t), 40, 0, 70, 90, 650)
    light.addColorStop(0, id >= 6 ? '#5595ef38' : '#ffbb654d')
    light.addColorStop(1, '#eebb5500')
    ctx.fillStyle = light
    ctx.fillRect(0, 0, width, height)
    grad(0, 155, 0.46)
    grad(720, 368, 0.92)
    if (t < 2 || t >= 62.2) {
      const end = t >= 62.2
      ctx.save()
      const g = ctx.createLinearGradient(0, 0, 810, 0)
      g.addColorStop(0, '#061323dc')
      g.addColorStop(1, '#06132300')
      ctx.fillStyle = g
      ctx.fillRect(0, 0, width, height)
      ctx.translate(65, 18 * (1 - ease(d * 1.55)))
      text(end ? 'AUDIO GLASSES' : 'BENGALURU   /   07:15', 0, 288, 25, gold, 620, 'left', 0.11)
      text(end ? 'Kyra' : 'A day with', -6, 397, 98, cream, 560)
      text(end ? 'You get the final say.' : 'Kyra', -5, end ? 469 : 506, end ? 42 : 114, cream, 570)
      text('Illustrative story', 0, 654, 25, cream, 500)
      ctx.restore()
    } else {
      ctx.save()
      ctx.shadowColor = '#0009'
      ctx.shadowBlur = 9
      text(time, 48, 68, 30, gold, 650)
      text(chapter, 148, 68, 30, cream, 580)
      ctx.restore()
      if (t >= 2 && t < 4.65) tag(807, 232, 'Morning alarm', '07:00  ✓', t - 2.15)
      if (t > 6.15 && t < 8) tag(52, 337, 'Reminder', 'Bring samples', t - 6.15, mint)
      if (t > 5.1 && t < 8) tag(52, 194, '10:00  /  Calendar', 'Design review', t - 5.1)
      if (t >= 9.2 && t < 10.8) tag(54, 238, 'Tea timer', t < 10.3 ? '03:00' : '02:59', t - 9.2)
      if (t >= 16.72 && t < 21.35)
        tag(808, 246, 'To Mira', t >= 20.66 ? '✓  Sent' : 'On my way', t - 16.72, mint)
      if (t >= 27.81 && t < 28.5) tag(55, 260, 'With permission', '● Recording', t - 27.81, '#ffa493')
      if (t >= 28.5 && t < 33.12) tag(678, 355, 'ES   →   EN', 'Me encanta el azul.', t - 28.5)
      if (t >= 36.4 && t < 38.86) tag(80, 334, 'Friday', 'Linen samples', t - 36.4, mint)
      if (t >= 42.57 && t < 49.73)
        tag(
          t < 46.85 ? 790 : 778,
          224,
          'Swiggy',
          t < 44.68 ? 'Dosa + coffee' : '₹180',
          t - 42.57,
          '#ffad78',
        )
      if (t >= 55.7 && t < 62.2)
        tag(
          t < 59.52 ? 61 : 758,
          224,
          'Zepto',
          t < 57.63 ? 'Milk + bananas' : '₹110',
          t - 55.7,
          '#ddb2ff',
        )
      if (t >= 49.73 && t < 52) tag(50, 355, 'Swiggy', '✓  Delivered', t - 49.73, mint)
      const row = edit.findLast(([start]) => start <= t)
      const [start, n, a, b, line] = row
      if (t < start + b - a + 0.18) {
        const spoken = line.split('|')
        const second = t - start > (start === 24.27 ? 2.24 : start === 42.61 ? 2.2 : 1.75)
        const phrase = spoken[second ? 1 : 0] || spoken[0]
        const who = n === 'kyra' ? 'KYRA' : 'TARA',
          accent = n === 'kyra' ? mint : gold
        ctx.save()
        ctx.translate(0, 11 * (1 - ease((t - start) * 5)))
        rect(527, 511, 226, 56, 28, '#101727db')
        wave(558 + 21, 539, t, accent, 0.63)
        text(who, 681, 548, 25, accent, 700, 'center', 0.09)
        ctx.shadowBlur = 8
        ctx.shadowColor = '#000d'
        text(phrase, 640, 613, 44, cream, 590, 'center')
        ctx.restore()
      }
    }
    // Light leak between locations. Hard cuts between the two camera angles.
    const next = cuts[j + 1][0]
    if ([10.8, 24, 38.86, 49.73, 52, 62.2].includes(next) && next - t < 0.32) {
      ctx.fillStyle = 'rgba(255,220,161,' + 0.24 * ease(1 - (next - t) / 0.32) + ')'
      ctx.fillRect(0, 0, width, height)
    }
    return ctx.canvas.toDataURL('image/jpeg', 0.94).split(',')[1]
  }
}

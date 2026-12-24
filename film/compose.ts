import { createCutaway } from '../src/product/cutaway'
import { chapterAt, step, pose } from '../src/product/sequence'

export async function compose(width: number, height: number) {
  const layer = document.createElement('canvas')
  const studio = createCutaway(layer, true)
  const out = document.createElement('canvas')
  out.width = width
  out.height = height
  const c = out.getContext('2d')!
  const sky = new Image()
  sky.src = '/images/sky.webp'
  await sky.decode()
  await document.fonts.load('550 64px Inter')
  studio.size(width, height)
  const ratio = width / 1920
  c.scale(ratio, ratio)
  const vignette = c.createRadialGradient(960, 542, 60, 960, 542, 1120)
  vignette.addColorStop(0, '#a6b2c8')
  vignette.addColorStop(0.44, '#586479')
  vignette.addColorStop(0.82, '#1a202b')
  vignette.addColorStop(1, '#0a0d15')
  const warm = c.createRadialGradient(1520, 630, 0, 1520, 630, 1040)
  warm.addColorStop(0, '#ffc99999')
  warm.addColorStop(1, '#ffa58900')
  function title(text: string, x: number, y: number, size: number, tracking: number, weight = 530) {
    c.font = weight + ' ' + size + 'px Inter'
    c.letterSpacing = tracking + 'px'
    c.fillText(text, x, y)
  }
  const labels = [
    'Audio Glasses',
    'Clear lenses',
    'Folding hinges',
    'Inside the temple',
    'Exploded view',
    'Back together',
  ]
  return (time: number, clean = false) => {
    const t = clean
      ? time
      : time < 0.09
        ? time * 0.65
        : time < 0.735
          ? 0.0585 + (time - 0.09) * 1.067
          : time < 0.87
            ? 0.746715 + (time - 0.735) * 1.45
            : 0.942465 + (time - 0.87) * 0.4425769
    const chapter = chapterAt(t),
      state = pose(t)
    const opening = clean ? 0 : 1 - step(0, 0.149, time)
    const end = clean ? 0 : step(0.854, 0.951, time)
    studio.render(t, clean ? 0.88 : 0.782 + 0.06 * state.macro + opening * 1.24)
    c.fillStyle = vignette
    c.fillRect(0, 0, 1920, 1080)
    c.globalAlpha = 0.22 + state.macro * 0.36
    c.fillStyle = warm
    c.fillRect(0, 0, 1920, 1080)
    c.globalAlpha = end
    c.drawImage(sky, 0, 0, 1920, 1080)
    c.globalAlpha = 1
    c.drawImage(layer, opening * -430, opening * 100 + end * 39, 1920, 1080)
    if (!clean) {
      c.fillStyle = 'white'
      c.globalAlpha = (1 - end) * step(0.01, 0.065, time)
      title('KYRA', 82, 92, 37, 5, 720)
      c.textAlign = 'right'
      title('AUDIO GLASSES    /    CONCEPT FILM', 1838, 88, 20, 2.2)
      c.textAlign = 'left'
      const b = [0, 0.12, 0.29, 0.445, 0.635, 0.855, 1]
      const enter =
        step(b[chapter], b[chapter] + 0.026, t) *
        (chapter === 3 ? step(0.493, 0.516, t) * (1 - step(0.581, 0.605, t)) : 1)
      c.globalAlpha =
        enter *
        (1 - step(b[chapter + 1] - 0.026, b[chapter + 1], t)) *
        (1 - step(0.853, 0.894, time)) *
        step(0.072, 0.136, time)
      title('0' + (chapter + 1) + '    /    06', 86, 916, 21, 2)
      title(labels[chapter], 82, 997 + (1 - enter) * 20, 66, -3.3)
      c.fillStyle = '#11161c'
      c.globalAlpha = step(0.9, 0.957, time)
      c.textAlign = 'center'
      title('KYRA', 960, 128, 49, 8, 730)
      title('Glasses you talk to.', 960, 984, 63, -3.5, 560)
      c.textAlign = 'left'
      c.globalAlpha = Math.max(opening ** 3, step(0.978, 1, time))
      c.fillStyle = '#08090b'
      c.fillRect(0, 0, 1920, 1080)
      c.globalAlpha = 1
    }
    return out.toDataURL('image/jpeg', 0.965).split(',')[1]
  }
}

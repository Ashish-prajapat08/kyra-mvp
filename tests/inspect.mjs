import { chromium } from 'playwright'
import sharp from 'sharp'
import { existsSync } from 'node:fs'
const browser = await chromium.launch({
  channel: existsSync(chromium.executablePath()) ? undefined : 'chrome',
  args: ['--enable-unsafe-swiftshader'],
})
try {
  const width = +(process.argv[2] || 1440)
  const p = await browser.newPage({ viewport: { width, height: width < 500 ? 820 : 900 } })
  p.on('pageerror', (e) => console.error(e))
  p.on('console', (m) => {
    if (['warning', 'error'].includes(m.type())) console.log(m.text())
  })
  await p.goto('http://127.0.0.1:5173')
  await p.waitForTimeout(600)
  if (process.argv.includes('render')) {
    const results = await p.evaluate(async () => {
      const { createStudio, start } = await import('/src/product/studio.ts')
      const canvas = document.createElement('canvas')
      const s = createStudio(canvas)
      s.size(2400, 1080, 1)
      return [start, [0, 0.17, 0], [-0.96, 0.24, 0.09], [0.57, 0.17, 0.05]].map((view) => {
        const points = s.render(view)
        return { points, data: canvas.toDataURL() }
      })
    })
    for (let [i, r] of results.entries()) {
      console.log(i, r.points)
      const out = sharp(Buffer.from(r.data.split(',')[1], 'base64'))
      await out.webp({ quality: 97, alphaQuality: 100 }).toFile('public/images/frame' + i + '.webp')
      await out
        .resize(1000)
        .flatten({ background: '#dbe0eb' })
        .png()
        .toFile('/tmp/model' + i + '.png')
    }
  }
  for (let name of process.argv.slice(3)) {
    if (name === 'render') continue
    await p.locator('#' + name).evaluate((el) => el.scrollIntoView({ behavior: 'instant' }))
    await p.waitForTimeout(900)
    await p.screenshot({ path: '/tmp/' + name + width + '.png' })
  }
} finally {
  await browser.close()
}

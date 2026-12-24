import { chromium } from 'playwright'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { length } from './edit.mjs'
import sharp from 'sharp'
const browser = await chromium.launch({
  channel: existsSync(chromium.executablePath()) ? undefined : 'chrome',
})
try {
  const page = await browser.newPage()
  await page.route('**/film/stage.html', (route) =>
    route.fulfill({
      contentType: 'text/html',
      body: '<style>@font-face {font-family:Inter;font-weight:100 900;src:url(/node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2)}</style>',
    }),
  )
  await page.goto('http://127.0.0.1:5173/film/stage.html')
  await page.evaluate(
    async (levels) => {
      const { compose } = await import('/film/draw.mjs')
      window.draw = await compose(levels)
    },
    JSON.parse(readFileSync('film/source/levels.json')),
  )
  const frame = async (t) => Buffer.from(await page.evaluate((time) => window.draw(time), t), 'base64')
  if (process.argv.includes('--preview')) {
    for (const t of [1, 3, 6, 9.6, 12, 16, 18, 24.8, 27.6, 31, 37, 41, 45, 47.8, 50, 54, 58, 60, 63])
      writeFileSync('/tmp/shot' + t + '.jpg', await frame(t))
  } else {
    await sharp(await frame(1))
      .webp({ quality: 90 })
      .toFile('public/video/day.webp')
    const ffmpeg = spawn(
      'ffmpeg',
      [
        '-loglevel',
        'error',
        '-y',
        '-f',
        'image2pipe',
        '-framerate',
        '24',
        '-vcodec',
        'mjpeg',
        '-i',
        '-',
        '-i',
        'film/source/mix.wav',
        '-c:v',
        'libx264',
        '-preset',
        'fast',
        '-crf',
        '20',
        '-pix_fmt',
        'yuv420p',
        '-vf',
        'scale=in_range=full:out_range=tv:out_color_matrix=bt709',
        '-colorspace',
        'bt709',
        '-color_primaries',
        'bt709',
        '-color_trc',
        'bt709',
        '-c:a',
        'aac',
        '-b:a',
        '160k',
        '-movflags',
        '+faststart',
        'public/video/day.mp4',
      ],
      { stdio: ['pipe', 'inherit', 'inherit'] },
    )
    const exit = once(ffmpeg, 'exit')
    for (let i = 0; i < 24 * length; i++) {
      if (!ffmpeg.stdin.write(await frame(i / 24))) await once(ffmpeg.stdin, 'drain')
      if (i % 120 === 0) console.log(i / 24, 'seconds rendered')
    }
    ffmpeg.stdin.end()
    if ((await exit)[0]) throw Error('Encoding failed')
  }
} finally {
  await browser.close()
}

import { chromium } from 'playwright'
import { existsSync, writeFileSync } from 'node:fs'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import sharp from 'sharp'
const browser = await chromium.launch({
  channel: existsSync(chromium.executablePath()) ? undefined : 'chrome',
  args: ['--enable-unsafe-swiftshader', '--disable-background-timer-throttling'],
})
const preview = process.argv.includes('--preview')
const width = preview ? 960 : 1920,
  height = (width * 9) / 16
try {
  const p = await browser.newPage()
  p.on('console', (m) => {
    if (m.type() === 'error') console.log(m.text())
  })
  await p.goto('http://127.0.0.1:5173/')
  await p.evaluate(
    async ({ width, height }) => {
      const { compose } = await import('/film/compose.ts')
      window.shot = await compose(width, height)
    },
    { width, height },
  )
  if (!preview) {
    const fps = 30,
      seconds = 20
    const encoder = spawn(
      'ffmpeg',
      [
        '-loglevel',
        'error',
        '-y',
        '-f',
        'image2pipe',
        '-framerate',
        String(fps),
        '-vcodec',
        'mjpeg',
        '-i',
        '-',
        '-i',
        'film/source/score.wav',
        '-af',
        'atempo=0.7,afade=t=in:d=0.32,afade=t=out:st=17:d=2.9',
        '-t',
        String(seconds),
        '-c:v',
        'libx264',
        '-preset',
        'fast',
        '-crf',
        '17',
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
        '192k',
        '-movflags',
        '+faststart',
        'film/source/kyra-inside.mp4',
      ],
      { stdio: ['pipe', 'inherit', 'inherit'] },
    )
    const exit = once(encoder, 'exit')
    for (let i = 0; i < fps * seconds; i++) {
      const data = await p.evaluate((t) => window.shot(t), i / (fps * seconds - 1))
      if (!encoder.stdin.write(Buffer.from(data, 'base64'))) await once(encoder.stdin, 'drain')
      if (i % 60 === 0) console.log('Rendered', i, 'of', fps * seconds)
    }
    encoder.stdin.end()
    if ((await exit)[0]) throw Error('Encoding failed')
  }
  const { chapters } = await import('../src/product/sequence.ts')
  for (const [i, { at }] of chapters.entries()) {
    const still = Buffer.from(await p.evaluate((t) => window.shot(t, true), at), 'base64')
    if (!preview)
      await sharp(still)
        .resize(1400)
        .webp({ quality: 92 })
        .toFile('public/video/chapter-' + i + '.webp')
  }
  const frames = [
    0, 0.12, 0.22, 0.32, 0.4, 0.46, 0.515, 0.56, 0.62, 0.695, 0.747, 0.8, 0.84, 0.9, 0.97, 1,
  ]
  for (const [i, t] of frames.entries()) {
    const data = Buffer.from(await p.evaluate((t) => window.shot(t), t), 'base64')
    writeFileSync('/tmp/kyra-check-' + i + '.jpg', data)
  }
  const composite = await Promise.all(
    frames.map(async (_, i) => ({
      input: await sharp('/tmp/kyra-check-' + i + '.jpg')
        .resize(470)
        .toBuffer(),
      top: Math.floor(i / 3) * 270,
      left: (i % 3) * 474,
    })),
  )
  await sharp({ create: { width: 1422, height: 1620, channels: 3, background: '#111' } })
    .composite(composite)
    .jpeg()
    .toFile('/tmp/compare.jpg')
} finally {
  await browser.close()
}

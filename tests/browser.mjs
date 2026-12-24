import { chromium } from 'playwright'
import { preview } from 'vite'
import { existsSync } from 'node:fs'
import assert from 'node:assert/strict'
const server = await preview({ preview: { host: '127.0.0.1', port: 0, open: false } })
const base = server.resolvedUrls.local[0]
const browser = await chromium.launch({
  channel: existsSync(chromium.executablePath()) ? undefined : 'chrome',
  args: ['--enable-unsafe-swiftshader'],
})
const errors = []
async function accessibility(p) {
  await p.addScriptTag({ path: 'node_modules/axe-core/axe.min.js' })
  const issues = await p.evaluate(async () =>
    (
      await window.axe.run(document, {
        runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] },
      })
    ).violations.map((v) => [v.id, v.nodes.map((n) => [n.target, n.failureSummary])]),
  )
  if (issues.length) errors.push(JSON.stringify(issues))
}
const shot = (p, name, fullPage = false) =>
  p.screenshot({ path: 'screenshots/' + name + '.jpg', fullPage, quality: 90 })
async function page(width, height, settings = {}) {
  const p = await browser.newPage({
    viewport: { width, height },
    hasTouch: width <= 768,
    isMobile: width <= 768,
    ...settings,
  })
  p.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  p.on('pageerror', (e) => errors.push(e.message))
  p.setDefaultTimeout(5500)
  await p.goto(base)
  await p.evaluate(() => document.fonts.ready)
  return p
}
async function jump(p, id) {
  await p.locator('#' + id).evaluate((el) => el.scrollIntoView({ behavior: 'instant' }))
  await p.waitForTimeout(180)
}
const btn = (p, name) => p.getByRole('button', { name, exact: true })
try {
  for (const [width, height] of [
    [1440, 900],
    [1280, 800],
    [1024, 768],
    [768, 1024],
    [390, 844],
    [360, 740],
  ]) {
    const p = await page(width, height)
    const keep = width === 1440 || width === 390
    const movie = p.locator('#story video')
    await p.waitForTimeout(950)
    assert.equal(await p.locator('video').count(), 1)
    assert.equal(await p.locator('dialog[open]').count(), 0)
    assert(await movie.evaluate((v) => v.paused && v.currentTime === 0))
    assert(await p.locator('#top h1').isVisible())
    if (keep) await shot(p, 'hero-' + width)
    const audit = await p.evaluate(() => ({
      width: document.documentElement.scrollWidth,
      bad: [...document.querySelectorAll('a[href^="#"]')]
        .filter((e) => !document.getElementById(e.hash.slice(1)))
        .map((e) => e.outerHTML),
      clip: [...document.querySelectorAll('h1,h2,h3,p,button,summary')]
        .filter((el) => el.clientWidth > 0 && el.scrollWidth > el.clientWidth + 2)
        .map((el) => el.textContent),
    }))
    assert.deepEqual(audit, { width, bad: [], clip: [] })
    if (width === 390) {
      await btn(p, 'Open menu').tap()
      assert(await p.locator('dialog.menu').isVisible())
      await p.keyboard.press('Escape')
      assert(await btn(p, 'Open menu').evaluate((e) => e === document.activeElement))
      await btn(p, 'Open menu').tap()
      await p.locator('dialog a[href="#features"]').tap()
      assert(!(await p.locator('dialog.menu').isVisible()))
      await p.waitForURL('**/#features')
      await p.waitForTimeout(900)
    }
    await jump(p, 'inside')
    await p.waitForFunction(() => document.querySelector('.assembly canvas').style.opacity === '1')
    const panel = p.locator('.cutaway')
    const startTop = (await panel.boundingBox()).y
    for (const t of keep ? [0.22, 0.38, 0.56, 0.74, 1, 0.74] : [0.74]) {
      await p.evaluate((t) => {
        const el = document.querySelector('#inside'),
          pin = el.firstElementChild
        scrollTo({
          top:
            el.getBoundingClientRect().top +
            scrollY -
            parseFloat(getComputedStyle(pin).top) +
            t * (el.offsetHeight - pin.offsetHeight),
          behavior: 'instant',
        })
      }, t)
      await p.waitForFunction(
        (t) =>
          Math.abs(
            parseFloat(document.querySelector('.cutaway').style.getPropertyValue('--progress')) - t,
          ) < 0.002,
        t,
      )
      assert(Math.abs(startTop - (await panel.boundingBox()).y) < 2, 'sticky position')
      assert(await p.evaluate(() => document.documentElement.scrollWidth === innerWidth))
      if (keep && [0.56, 0.74].includes(t)) {
        await p.waitForTimeout(480)
        await shot(p, (t === 0.56 ? 'sound-' : 'exploded-') + width)
      }
    }
    assert.equal(await btn(p, '05 Exploded view chapter').getAttribute('aria-pressed'), 'true')
    if (keep) {
      await btn(p, '03 Hinges chapter').click()
      await p.waitForFunction(
        () => document.querySelector('.chapterRail button:nth-child(3)').ariaPressed === 'true',
      )
      await p.waitForTimeout(700)
    }
    await jump(p, 'idea')
    if (keep) {
      await p
        .locator('#story video')
        .evaluate((v) => v.scrollIntoView({ block: 'center', behavior: 'instant' }))
      await p.waitForFunction(() => document.querySelector('#story video').currentTime > 0.1)
      assert(await movie.evaluate((v) => v.muted && v.duration === 65))
      const returnToFilm = () =>
        movie.evaluate((v) => v.scrollIntoView({ block: 'center', behavior: 'instant' }))
      await jump(p, 'top')
      await p.waitForFunction(() => document.querySelector('#story video').paused)
      await returnToFilm()
      await p.waitForFunction(() => !document.querySelector('#story video').paused)
      await btn(p, 'Pause film').click()
      await jump(p, 'top')
      await returnToFilm()
      await p.waitForTimeout(450)
      assert(await movie.evaluate((v) => v.paused), 'manual pause survives a return')
      assert.equal(await movie.evaluate((v) => v.videoWidth), width <= 760 ? 896 : 1280)
      await p.locator('#story .soundControl').click()
      assert(await movie.evaluate((v) => !v.muted && !v.paused))
      await btn(p, 'Pause film').click()
      await p.locator('#story .scrubFilm').fill('45.4')
      assert(await movie.evaluate((v) => v.paused && Math.abs(v.currentTime - 45.4) < 0.2))
      await p.waitForFunction(() => !document.querySelector('#story video').seeking)
      await shot(p, 'film-' + width)
      await p.locator('.sceneNav button').last().click()
      await p.waitForFunction(
        () =>
          document.querySelector('#story video').currentTime >= 52 &&
          !document.querySelector('#story video').seeking,
      )
      await p.locator('.sceneNav button[aria-pressed=true]').filter({ hasText: 'Zepto' }).waitFor()
      await shot(p, 'story-' + width)
    }
    await jump(p, 'frame')
    if (keep) await p.waitForFunction(() => document.querySelector('#story video').paused)
    await p.locator('.model canvas:visible').waitFor()
    await p.waitForTimeout(500)
    if (keep) {
      await shot(p, 'studio-' + width)
      await accessibility(p)
    }
    const hotspot = p.locator('.spot').first()
    const start = await hotspot.boundingBox()
    if (width === 1440) {
      await p.locator('.model canvas').focus()
      await p.keyboard.press('ArrowLeft')
      await p.waitForTimeout(500)
      assert(Math.abs((await hotspot.boundingBox()).x - start.x) > 5)
      await btn(p, 'Reset view').click()
      await p.waitForTimeout(800)
      await jump(p, 'frame')
    }
    if (width === 390) {
      await hotspot.tap()
      await p.getByText(/picks up your voice/).waitFor()
      await btn(p, 'Close detail').tap()
      const cdp = await p.context().newCDPSession(p)
      const { x, y, width: w, height: h } = await p.locator('.model canvas').boundingBox()
      for (const [type, dx] of [
        ['touchStart', 0],
        ['touchMove', 35],
        ['touchMove', 88],
        ['touchEnd', 0],
      ])
        await cdp.send('Input.dispatchTouchEvent', {
          type,
          touchPoints: type === 'touchEnd' ? [] : [{ x: x + w * 0.28 + dx, y: y + h * 0.56 }],
        })
    } else {
      const { x, y, width: w, height: h } = await p.locator('.model canvas').boundingBox()
      await p.mouse.move(x + w * 0.23, y + h * 0.55)
      await p.mouse.down()
      await p.mouse.move(x + w * 0.52, y + h * 0.56, { steps: 8 })
      await p.mouse.up()
    }
    await p.waitForTimeout(450)
    assert(Math.abs((await hotspot.boundingBox()).x - start.x) > 5, 'must rotate at ' + width)
    await btn(p, 'Reset view').click()
    await p.waitForTimeout(900)
    assert(Math.abs((await hotspot.boundingBox()).x - start.x) < 3, 'reset at ' + width)
    if (keep) {
      await jump(p, 'features')
      await p.waitForTimeout(600)
      await shot(p, 'features-' + width)
      await jump(p, 'preorder')
      await p.waitForTimeout(550)
      await jump(p, 'top')
      await p.waitForTimeout(600)
      // Collapse the sticky track's empty travel in this static overview only.
      await p.addStyleTag({ content: '#inside{height:auto}.cutaway{position:relative;top:0}' })
      await p.waitForTimeout(600)
      await shot(p, 'page-' + width, true)
    }
    console.log('Layout, rotation and reset passed', width)
    await p.close()
  }
  const p = await page(1280, 800, { reducedMotion: 'reduce' })
  assert(!(await p.locator('dialog[open]').isVisible()))
  for (const link of await p
    .locator('.desktop a,header a.pill,.actions a,.heroTools a,.portrait a[href^="#"]')
    .all()) {
    await link.click()
    assert.equal(new URL(p.url()).hash, await link.getAttribute('href'))
  }
  await btn(p, '05 Exploded view chapter').click()
  assert.equal(await p.locator('.assembly img').getAttribute('src'), '/video/chapter-4.webp')
  assert(await p.locator('#story video').evaluate((v) => v.paused))
  await p.locator('.heroTools .filmButton').click()
  await p.waitForFunction(() => document.querySelector('#story video').currentTime > 0)
  assert(
    await p
      .locator('#story video')
      .evaluate((v) => v.getBoundingClientRect().top < innerHeight && !v.paused),
  )
  assert.equal(await p.locator('dialog[open]').count(), 0)
  await btn(p, 'Pause film').click()
  for (const label of ['Front', 'Side', 'Three-quarter']) {
    await btn(p, label + ' view').click()
    assert.equal(await btn(p, label + ' view').getAttribute('aria-pressed'), 'true')
  }
  await jump(p, 'frame')
  assert(!(await p.locator('.model canvas').isVisible()))
  assert(await p.locator('.model img').isVisible())
  for (const spot of await p.locator('.spot').all()) {
    await spot.focus()
    await p.keyboard.press('Enter')
    assert(await p.locator('.part').isVisible())
    await p.keyboard.press('Escape')
    assert(!(await p.locator('.part').isVisible()))
  }
  const click = async (name) => btn(p, name).click()
  await click('Try a reply')
  await click('Cancel')
  await click('Review again')
  await click('Confirm')
  await p.getByText(/Demo confirmed/).waitFor()
  await click('Your day')
  await p.locator('.event').nth(1).click()
  await p.getByText(/Park Road/).waitFor()
  await click('Meetings')
  await click('What did we decide?')
  await click('See transcript')
  await click('Interpreting')
  await click('Translate conversation')
  await p.getByText('Where is the café?').waitFor()
  await click('Groceries')
  await click('Confirm')
  await click('Next feature')
  for (const phase of await p.locator('.phaseRow button').all()) {
    await phase.click()
    assert.equal(await phase.getAttribute('aria-pressed'), 'true')
  }
  await click('Next privacy step')
  await click('Display')
  assert.equal(
    await p.locator('#preorder .black').getAttribute('href'),
    'https://kyrainterface.com/preorder/display-glasses',
  )
  await click('Audio')
  assert.equal(
    await p.locator('#preorder .black').getAttribute('href'),
    'https://kyraglasses.com/preorder',
  )
  for (const summary of await p.locator('summary').all()) {
    await summary.focus()
    await p.keyboard.press('Enter')
    assert.equal(await p.locator('details[open]').count(), 1)
    assert(await summary.evaluate((el) => el.parentElement.open))
  }
  await p.locator('#questions .out').first().click()
  await p.waitForFunction(
    () => document.querySelector('#demo .switch button:nth-child(2)').ariaPressed === 'true',
  )
  await click('Audio vs Display')
  assert(await p.locator('.turn a').isVisible())
  await click('Assistant demo')
  const input = p.getByRole('textbox')
  await input.fill('order milk')
  await input.press('Enter')
  await p.getByText(/demo order for ₹160/).waitFor()
  await click('Confirm')
  await p.getByText(/Demo confirmed/).waitFor()
  await click('Send request')
  await p.getByText(/Type a question/).waitFor()
  await p.evaluate(() => {
    Object.defineProperty(window, 'SpeechRecognition', { value: undefined, configurable: true })
    Object.defineProperty(window, 'webkitSpeechRecognition', { value: undefined, configurable: true })
  })
  await click('Use on-device microphone')
  await p.getByText(/speech is unavailable/).waitFor()
  await input.fill('What is on my calendar?')
  await input.press('Enter')
  await p.locator('.turn').getByText(/9:30/).waitFor()
  await p.evaluate(() => {
    class LocalSpeech {
      static available() {
        return Promise.resolve('available')
      }
      start() {
        if (!this.processLocally) throw Error('Not local')
        setTimeout(() => {
          this.onresult({ results: [[{ transcript: 'Meeting summary' }]] })
          this.onend()
        }, 30)
      }
      abort() {}
    }
    LocalSpeech.prototype.processLocally = false
    Object.defineProperty(window, 'SpeechRecognition', { value: LocalSpeech })
  })
  await click('Use on-device microphone')
  await p.getByText(/Review the text/).waitFor()
  assert.equal(await input.inputValue(), 'Meeting summary')
  await input.press('Enter')
  await p
    .locator('.turn')
    .getByText(/fabric/)
    .waitFor()
  console.log(
    'Navigation, reduced motion, feature demos, confirmation, FAQ, sources, local guide and microphone fallback passed',
  )
  await p.close()
  const opt = await browser.newPage({ reducedMotion: 'reduce' })
  let posts = 0
  await opt.route('**/api/assistant', (route) => {
    if (route.request().method() === 'GET') return route.fulfill({ json: { enabled: true } })
    posts++
    return route.fulfill({ status: 503, json: { error: true } })
  })
  await opt.goto(base + '#guide')
  await btn(opt, 'Audio vs Display').click()
  assert.equal(posts, 0)
  await opt.getByRole('checkbox').check()
  await btn(opt, 'Audio vs Display').click()
  await opt.getByText(/Online guide unavailable/).waitFor()
  assert.equal(posts, 1)
  await opt.close()
  const offline = await browser.newPage()
  await offline.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = () => null
  })
  await offline.goto(base + '#inside')
  assert(!(await offline.locator('dialog[open]').isVisible()))
  await jump(offline, 'inside')
  await btn(offline, '04 Audio chapter').click()
  await offline.waitForFunction(() =>
    document.querySelector('.assembly img')?.src.endsWith('chapter-3.webp'),
  )
  await jump(offline, 'frame')
  await offline.waitForTimeout(400)
  assert(await offline.locator('.model img').isVisible())
  assert(!(await offline.locator('.model canvas').isVisible()))
  assert.deepEqual(errors, [])
  console.log('WebGL fallback passed. No console or page errors.')
} finally {
  await browser.close()
  await server.close()
}

import { useEffect, useRef, useState } from 'react'
import { ArrowDown } from 'lucide-react'
import { chapters, clamp, chapterAt, step } from './sequence'
import './inside.css'

import { FilmButton } from './Film'
export function Inside() {
  const track = useRef<HTMLElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const [chapter, setChapter] = useState(0)
  const [live, setLive] = useState(false)
  const [manual, setManual] = useState(false)
  const hints = useRef<(HTMLSpanElement | null)[]>([])
  useEffect(() => {
    const container = track.current!,
      pin = panel.current!,
      surface = canvas.current!
    const reduced = matchMedia('(prefers-reduced-motion: reduce), (max-height: 510px)')
    let disposed = false,
      active = false,
      version = 0,
      mode = false,
      raf = 0,
      previous = -1,
      current = 0,
      goal = 0,
      stamp = 0
    let studio: ReturnType<typeof import('./cutaway').createCutaway> | undefined
    const paint = (t: number) => {
      const id = chapterAt(t)
      if (id !== previous) {
        setChapter(id)
        previous = id
      }
      pin.style.setProperty('--progress', String(t))
      pin.style.setProperty('--warm', String(0.15 + Math.sin(t * Math.PI) ** 3 * 0.5))
      const points = studio?.render(t)
      const opacity = step(0.688, 0.719, t) * (1 - step(0.751, 0.779, t))
      pin.style.setProperty('--hint', String(opacity))
      if (points && opacity)
        hints.current.forEach((el, i) => {
          if (el) {
            el.style.left = points[i][0] + '%'
            el.style.top = points[i][1] + '%'
          }
        })
    }
    function tick(now: number) {
      raf = 0
      const dt = Math.min(75, now - stamp)
      stamp = now
      current += (goal - current) * (1 - Math.exp(-dt / 62))
      if (Math.abs(current - goal) < 0.0002) current = goal
      paint(current)
      if (current !== goal) raf = requestAnimationFrame(tick)
    }
    const measure = () => {
      if (mode || !active) return
      const travel = container.offsetHeight - pin.offsetHeight
      goal = clamp(
        (parseFloat(getComputedStyle(pin).top) - container.getBoundingClientRect().top) /
          Math.max(1, travel),
      )
      if (!raf && current !== goal) raf = requestAnimationFrame(tick)
    }
    const resize = () => {
      if (!surface.clientWidth || !surface.clientHeight) return
      studio?.size(
        surface.clientWidth,
        surface.clientHeight,
        Math.min(2, Math.max(1.3, devicePixelRatio), 2000 / surface.clientWidth),
      )
      if (studio) paint(current)
      measure()
    }
    const change = async () => {
      const key = ++version
      mode = reduced.matches
      setManual(mode)
      cancelAnimationFrame(raf)
      raf = 0
      studio?.dispose()
      studio = undefined
      setLive(false)
      if (mode || !active) return
      measure()
      if (((navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8) <= 2) return
      try {
        const { createCutaway } = await import('./cutaway')
        if (
          disposed ||
          key !== version ||
          !surface.getContext('webgl2', { alpha: true, antialias: true })
        )
          return
        studio = createCutaway(surface)
        resize()
        setLive(true)
      } catch {
        studio?.dispose()
        studio = undefined
      }
    }
    const onLoss = () => {
      version++
      studio?.dispose()
      studio = undefined
      setLive(false)
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        active = entry.isIntersecting
        if (active) {
          if (!studio) void change()
          else measure()
        } else {
          cancelAnimationFrame(raf)
          raf = 0
        }
      },
      { rootMargin: '150px' },
    )
    const ro = new ResizeObserver(resize)
    ro.observe(surface)
    ro.observe(container)
    observer.observe(container)
    setManual(reduced.matches)
    reduced.addEventListener('change', change)
    window.addEventListener('scroll', measure, { passive: true })
    surface.addEventListener('webglcontextlost', onLoss)
    return () => {
      disposed = true
      cancelAnimationFrame(raf)
      ro.disconnect()
      observer.disconnect()
      studio?.dispose()
      reduced.removeEventListener('change', change)
      window.removeEventListener('scroll', measure)
      surface.removeEventListener('webglcontextlost', onLoss)
    }
  }, [])
  function go(i: number) {
    const pin = panel.current!,
      container = track.current!,
      at = chapters[i].at
    if (manual) {
      setChapter(i)
      pin.style.setProperty('--progress', String(at))
      return
    }
    const top = scrollY + container.getBoundingClientRect().top - parseFloat(getComputedStyle(pin).top)
    window.scrollTo({ top: top + at * (container.offsetHeight - pin.offsetHeight), behavior: 'smooth' })
  }
  const item = chapters[chapter]
  return (
    <section id="inside" ref={track} aria-label="Inside Kyra Audio Glasses">
      <div ref={panel} className="cutaway">
        <div className="rail sequenceHeading">
          <div>
            <span className="sequenceIndex">0{chapter + 1} / 06</span>
            <span>Concept illustration</span>
          </div>
          <FilmButton />
        </div>
        <div className="sequenceWords" key={chapter}>
          <h2>{item.title}</h2>
          <p>{manual && !chapter ? 'Choose a chapter to see the parts of the glasses.' : item.copy}</p>
        </div>
        <div className="assembly">
          <canvas aria-hidden="true" ref={canvas} style={{ opacity: live ? 1 : 0 }} />
          {['Lens', 'Hinge pin', 'Temple cover', 'Speaker'].map((name, i) => (
            <span
              key={name}
              aria-hidden="true"
              ref={(el) => {
                hints.current[i] = el
              }}
              className={'partGuide guide' + i}
              hidden={!live}
            >
              {name}
            </span>
          ))}
          {!live && (
            <img
              src={'/video/chapter-' + chapter + '.webp'}
              loading="lazy"
              alt={'Audio Glasses concept · ' + item.label}
            />
          )}
        </div>
        <div className="chapterControls rail">
          <div className="chapterRail" role="group" aria-label="Assembly chapters">
            {chapters.map(({ label }, i) => (
              <button key={label} onClick={() => go(i)} aria-pressed={chapter === i}>
                <b>0{i + 1}</b>{' '}
                <span>
                  {label} <em className="sr-only">chapter</em>
                </span>
              </button>
            ))}
          </div>
          <a href={chapter === 5 ? '#frame' : '#idea'}>
            {chapter === 5 ? 'Inspect in 3D' : 'Skip story'}
            <ArrowDown size={16} />
          </a>
        </div>
      </div>
    </section>
  )
}

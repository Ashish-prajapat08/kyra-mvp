import { FilmButton } from './Film'
import { useState, useEffect, useRef } from 'react'
import { Plus, RotateCcw, Move3D, X } from 'lucide-react'
const details = [
  ['Microphone', 'The frame picks up your voice during a conversation.'],
  ['Open-ear speakers', 'Hear a short answer from the arms of the glasses.'],
  ['Physical button', 'A tactile control sits on the frame, within reach.'],
  ['Frame', 'The temples house the audio hardware. The iPhone app handles the request.'],
]
const fallback = [
  [61.37, 50.66],
  [82.06, 46.18],
  [73.73, 37.34],
  [11.2, 26.93],
]
export function Showcase() {
  const root = useRef<HTMLDivElement>(null),
    canvas = useRef<HTMLCanvasElement>(null)
  const control = useRef<(x: number, y: number, reset?: boolean) => void>(() => {})
  const [live, setLive] = useState(false),
    [selected, select] = useState(-1)
  const drag = useRef<{ x: number; y: number } | null>(null)
  const buttons = useRef<(HTMLButtonElement | null)[]>([])
  useEffect(() => {
    const box = root.current!,
      surface = canvas.current!
    const reduce = matchMedia('(prefers-reduced-motion: reduce)')
    let dispose: (() => void) | undefined,
      enabled = false,
      seq = 0
    const restoreStatic = () => {
      dispose?.()
      dispose = undefined
      setLive(false)
      buttons.current.forEach((el, i) => {
        if (el) {
          el.style.left = fallback[i][0] + '%'
          el.style.top = fallback[i][1] + '%'
        }
      })
    }
    const refresh = async () => {
      const key = ++seq
      restoreStatic()
      if (
        !enabled ||
        reduce.matches ||
        ((navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8) <= 2 ||
        !surface.getContext('webgl2', {
          alpha: true,
          antialias: true,
          preserveDrawingBuffer: import.meta.env.DEV,
        })
      )
        return
      try {
        const { createStudio, start } = await import('./studio')
        if (key !== seq) return
        const studio = createStudio(surface)
        let target = [...start],
          view = [...start],
          raf = 0
        const draw = () => {
          view = view.map((v, i) => v + (target[i] - v) * 0.23)
          const coords = studio.render(view)
          // Keep nearby controls reachable even when the arm is edge-on.
          for (let i = 1; i < coords.length; i++) {
            const pt = coords[i]
            for (let j = 0; j < i; j++) {
              const other = coords[j]
              const dx = ((pt[0] - other[0]) * box.clientWidth) / 100
              if (Math.abs(dx) < 44 && (Math.abs(pt[1] - other[1]) * box.clientHeight) / 100 < 44)
                pt[1] =
                  other[1] + ((i === 1 ? 1 : -1) * Math.sqrt(44 ** 2 - dx ** 2) * 100) / box.clientHeight
            }
          }
          buttons.current.forEach((el, i) => {
            if (el) {
              el.style.left = coords[i][0] + '%'
              el.style.top = coords[i][1] + '%'
            }
          })
          raf = view.some((v, i) => Math.abs(target[i] - v) > 0.0002) ? requestAnimationFrame(draw) : 0
        }
        const resize = () => {
          studio.size(box.clientWidth, box.clientHeight)
          if (!raf) draw()
        }
        const ro = new ResizeObserver(resize)
        ro.observe(box)
        resize()
        setLive(true)
        control.current = (x, y, reset) => {
          target = reset
            ? [...start]
            : [
                Math.min(0.78, Math.max(-1.16, target[0] + x)),
                Math.min(0.34, Math.max(-0.22, target[1] + y)),
                0,
              ]
          if (!raf) draw()
        }
        dispose = () => {
          ro.disconnect()
          cancelAnimationFrame(raf)
          studio.dispose()
        }
      } catch {
        setLive(false)
      }
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          enabled = true
          io.disconnect()
          void refresh()
        }
      },
      { rootMargin: '320px' },
    )
    io.observe(box)
    reduce.addEventListener('change', refresh)
    const lost = () => {
      seq++
      restoreStatic()
    }
    surface.addEventListener('webglcontextlost', lost)
    return () => {
      seq++
      io.disconnect()
      reduce.removeEventListener('change', refresh)
      surface.removeEventListener('webglcontextlost', lost)
      dispose?.()
    }
  }, [])
  const close = () => {
    buttons.current[selected]?.focus()
    select(-1)
  }
  return (
    <section
      id="frame"
      className="studio section"
      onKeyDown={(e) => {
        if (e.key === 'Escape') close()
      }}
    >
      <div className="wrap text-center">
        <p className="eyebrow">Audio Glasses · Concept model</p>
        <h2>It just looks like glasses.</h2>
        <div className="model" ref={root}>
          {!live && (
            <img src="/images/frame0.webp" alt="Black audio frames, angled to show the temples" />
          )}
          <canvas
            ref={canvas}
            hidden={!live}
            tabIndex={live ? 0 : -1}
            aria-label="Concept frame. Drag or use arrow keys to rotate."
            onKeyDown={(e) => {
              if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
                e.preventDefault()
                control.current(
                  e.key === 'ArrowLeft' ? -0.14 : e.key === 'ArrowRight' ? 0.14 : 0,
                  e.key === 'ArrowDown' ? 0.07 : e.key === 'ArrowUp' ? -0.07 : 0,
                )
              }
            }}
            onPointerDown={(e) => {
              select(-1)
              e.currentTarget.setPointerCapture(e.pointerId)
              drag.current = { x: e.clientX, y: e.clientY }
            }}
            onPointerMove={(e) => {
              if (drag.current) {
                control.current(
                  (e.clientX - drag.current.x) * 0.005,
                  (e.clientY - drag.current.y) * 0.003,
                )
                drag.current = { x: e.clientX, y: e.clientY }
              }
            }}
            onLostPointerCapture={() => (drag.current = null)}
          />
          {details.map(([name], i) => (
            <button
              className="spot icon"
              key={name}
              ref={(e) => {
                buttons.current[i] = e
              }}
              aria-label={name}
              aria-expanded={selected === i}
              aria-controls="part"
              style={{ left: fallback[i][0] + '%', top: fallback[i][1] + '%' }}
              onClick={() => select(i === selected ? -1 : i)}
            >
              {selected === i ? <X size={16} /> : <Plus size={16} />}
            </button>
          ))}
        </div>
        <div className="modelInfo" id="part" aria-live="polite">
          {selected >= 0 ? (
            <div className="part">
              <b>{details[selected][0]}</b> {details[selected][1]}
              <button className="icon" onClick={close} aria-label="Close detail">
                <X size={18} />
              </button>
            </div>
          ) : (
            <p>{live ? 'Drag to rotate or select a point' : 'Select a point to explore the frame'}</p>
          )}
        </div>
        <div className="flex items-center justify-center flex-wrap">
          {details.map(([name], i) => (
            <button
              className="partBtn"
              key={name}
              aria-pressed={i === selected}
              onClick={() => select(selected === i ? -1 : i)}
            >
              {name}
            </button>
          ))}
          {live && (
            <button
              className="partBtn flex gap-2 items-center"
              onClick={() => {
                control.current(0, 0, true)
                select(-1)
              }}
            >
              <RotateCcw size={15} />
              Reset view
            </button>
          )}
        </div>
      </div>
    </section>
  )
}
export function HeroFrame() {
  const [view, setView] = useState(0)
  const stage = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = stage.current!
    const motion = matchMedia('(prefers-reduced-motion: no-preference) and (pointer:fine)')
    function move(e: PointerEvent) {
      if (!motion.matches || scrollY > innerHeight) return
      el.style.setProperty('--mx', (e.clientX / innerWidth - 0.5) * 18 + 'px')
      el.style.setProperty('--my', (e.clientY / innerHeight - 0.5) * 14 + 'px')
    }
    window.addEventListener('pointermove', move)
    return () => window.removeEventListener('pointermove', move)
  }, [])
  return (
    <div className="stage" ref={stage}>
      <div className="float">
        <img
          key={view}
          fetchPriority="high"
          src={'/images/frame' + view + '.webp'}
          alt={
            'Kyra Audio Glasses concept, ' + ['three-quarter view', 'front view', 'temple view'][view]
          }
        />
      </div>
      <div className="heroTools rail">
        <FilmButton />
        <div className="angles flex">
          {['Three-quarter', 'Front', 'Side'].map((label, i) => (
            <button
              key={i}
              aria-label={label + ' view'}
              aria-pressed={view === i}
              onClick={() => setView(i)}
            >
              <i />
            </button>
          ))}
        </div>
        <a href="#inside" className="flex items-center gap-2">
          <Move3D size={19} /> Explore in 3D
        </a>
      </div>
    </div>
  )
}

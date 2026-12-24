import { useEffect, useRef, useState } from 'react'
import { CirclePlay, Download, Play, Pause, Maximize, Volume2, VolumeX } from 'lucide-react'

const movie = '/video/day.mp4'
const scenes = [
  [0, 'Morning brief'],
  [10.8, 'Messages'],
  [24, 'Meeting'],
  [28.5, 'Interpreting'],
  [33.12, 'Recap'],
  [38.86, 'Swiggy'],
  [52, 'Zepto'],
] as const

function play(video: HTMLVideoElement) {
  // The play button remains available under power-saving and autoplay restrictions.
  void video.play().catch(() => {})
}
export function FilmButton() {
  return (
    <button
      className="filmButton"
      aria-controls="story"
      onClick={() => {
        const video = document.querySelector<HTMLVideoElement>('#story video')!
        video.scrollIntoView({ block: 'center', behavior: 'instant' })
        video.focus({ preventScroll: true })
        video.muted = false
        play(video)
      }}
    >
      <CirclePlay size={19} strokeWidth={1.7} />
      Watch film <span>1:05</span>
    </button>
  )
}

export function StoryFilm() {
  const media = useRef<HTMLVideoElement>(null)
  const [muted, setMuted] = useState(true)
  const [time, setTime] = useState(0)
  const [playing, setPlaying] = useState(false)
  const toggle = () => {
    const v = media.current!
    if (v.paused) play(v)
    else v.pause()
  }
  const position = Math.floor(time / 60) + ':' + String(Math.floor(time % 60)).padStart(2, '0')
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    const v = media.current!
    const hide = () => {
      if (document.hidden) v.pause()
    }
    document.addEventListener('visibilitychange', hide)
    const fullscreen = () => {
      v.controls = document.fullscreenElement === v
    }
    document.addEventListener('fullscreenchange', fullscreen)

    let canAutoplay = true
    let timer: number | undefined
    const observer = new IntersectionObserver(
      ([entry]) => {
        window.clearTimeout(timer)
        if (!entry.isIntersecting) {
          if (!v.paused) {
            canAutoplay = v.muted && !v.ended
            v.pause()
          }
        } else if (canAutoplay && entry.intersectionRatio >= 0.5) {
          // A menu jump can pass through the film before its first frame loads.
          timer = window.setTimeout(() => {
            if (
              v.paused &&
              v.muted &&
              !v.ended &&
              !document.hidden &&
              !document.querySelector('dialog[open]') &&
              !matchMedia('(prefers-reduced-motion: reduce)').matches
            ) {
              canAutoplay = false
              play(v)
            }
          }, 220)
        }
      },
      { threshold: [0, 0.5] },
    )
    observer.observe(v)
    const started = () => {
      canAutoplay = false
      window.clearTimeout(timer)
    }
    v.addEventListener('play', started)
    return () => {
      window.clearTimeout(timer)
      v.removeEventListener('play', started)
      observer.disconnect()
      document.removeEventListener('fullscreenchange', fullscreen)
      document.removeEventListener('visibilitychange', hide)
    }
  }, [])
  return (
    <div className="filmPanel">
      <video
        ref={media}
        tabIndex={-1}
        playsInline
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onClick={() => {
          if (!media.current?.controls) toggle()
        }}
        muted
        preload="none"
        poster="/video/day.webp"
        aria-label="A day with Kyra. Animated story with English dialogue and on-screen captions."
        onError={(e) => {
          // A skipped media query also emits an error on the unused source.
          if (
            e.currentTarget.error ||
            e.currentTarget.networkState === HTMLMediaElement.NETWORK_NO_SOURCE
          )
            setFailed(true)
        }}
        onLoadedMetadata={() => setFailed(false)}
        onTimeUpdate={(e) => {
          setTime(e.currentTarget.currentTime)
        }}
        onVolumeChange={(e) => setMuted(e.currentTarget.muted || !e.currentTarget.volume)}
      >
        <source media="(max-width: 760px)" src="/video/day-small.mp4" type="video/mp4" />
        <source src={movie} type="video/mp4" />
        <track kind="captions" src="/video/day.vtt" srcLang="en" label="English" />
      </video>
      <input
        className="scrubFilm"
        type="range"
        max={65}
        min={0}
        step={0.1}
        value={time}
        aria-label="Seek through film"
        aria-valuetext={position + ' of 1:05'}
        onChange={(e) => {
          const v = media.current!
          v.currentTime = e.currentTarget.valueAsNumber
          setTime(v.currentTime)
        }}
      />
      <div className="filmBar">
        <button className="icon" aria-label={playing ? 'Pause film' : 'Play film'} onClick={toggle}>
          {playing ? <Pause size={19} /> : <Play size={19} />}
        </button>
        <time>{position}</time>
        {failed ? (
          <span>Playback unavailable</span>
        ) : (
          <button
            className="pill small soundControl"
            onClick={() => {
              const v = media.current!
              if (!v.volume) v.volume = 1
              v.muted = !muted
              if (muted) play(v)
            }}
          >
            {muted ? <Volume2 size={18} /> : <VolumeX size={18} />}
            {muted ? 'Sound on' : 'Mute'}
          </button>
        )}
        <button
          className="icon fullFilm"
          aria-label="Full screen"
          onClick={() => {
            const v = media.current! as HTMLVideoElement & { webkitEnterFullscreen?: () => void }
            if (document.fullscreenEnabled)
              void v.requestFullscreen().catch(() => v.webkitEnterFullscreen?.())
            else if (v.webkitEnterFullscreen) v.webkitEnterFullscreen()
            else v.controls = true
          }}
        >
          <Maximize size={18} />
        </button>
        <a
          className="icon"
          href={movie}
          download="A-day-with-Kyra.mp4"
          aria-label="Download product film"
        >
          <Download size={19} />
        </a>
      </div>

      <div className="sceneNav" role="group" aria-label="Film scenes">
        {scenes.map(([at, label], i) => (
          <button
            key={at}
            aria-label={label + ' scene'}
            aria-pressed={time >= at && time < (scenes[i + 1]?.[0] ?? Infinity)}
            onClick={() => {
              const v = media.current!
              v.currentTime = at
              setTime(at)
              play(v)
            }}
          >
            {label}
          </button>
        ))}
      </div>
    </div>
  )
}

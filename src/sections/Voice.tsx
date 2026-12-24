import { ReadAloud } from './ReadAloud'
import { useRef, useState, useEffect } from 'react'
import { AudioLines, ArrowUp, ArrowUpRight, Mic, Square } from 'lucide-react'
import { guide, simulate, type Answer } from '../data/knowledge'
import { Confirmation } from './Features'
import './voice.css'
type Recognizer = {
  processLocally: boolean
  lang: string
  start: () => void
  abort: () => void
  onresult: (e: { results: { transcript: string }[][] }) => void
  onerror: () => void
  onend: () => void
}
type SpeechConstructor = {
  new (): Recognizer
  available?: (options: { langs: string[]; processLocally: true }) => Promise<string>
}
const prompts = [
  ['What’s on my calendar?', 'Remind me to call at six', 'Summarize the meeting', 'Order groceries'],
  ['Audio vs Display', 'Does it need an iPhone?', 'How does privacy work?', 'How do preorders work?'],
]
export function Voice() {
  const [mode, setMode] = useState(location.hash === '#guide' ? 1 : 0)
  const [input, setInput] = useState('')
  const [turn, setTurn] = useState<{ question: string; answer: Answer } | null>(null)
  const [status, setStatus] = useState('')
  const [listening, setListening] = useState(false)
  const mic = useRef<Recognizer | null>(null)
  const field = useRef<HTMLInputElement>(null)
  const [online, setOnline] = useState(false)
  const [busy, setBusy] = useState(false)
  const [enabled, setEnabled] = useState(false)
  const token = useRef(0)
  useEffect(() => {
    let mounted = true
    const sync = () => {
      if (location.hash === '#demo' || location.hash === '#guide') {
        const guideMode = location.hash === '#guide'
        setMode(guideMode ? 1 : 0)
        setOnline(false)
        setStatus('')
        setInput('')
        setTurn(null)
        mic.current?.abort()
        token.current++
        setListening(false)
        setBusy(false)
      }
    }
    window.addEventListener('hashchange', sync)
    fetch('/api/assistant')
      .then((r) => r.json())
      .then((d) => {
        if (mounted) setEnabled(d.enabled === true)
      })
      .catch(() => {})
    return () => {
      mounted = false
      mic.current?.abort()
      window.removeEventListener('hashchange', sync)
    }
  }, [])
  function stop() {
    token.current++
    mic.current?.abort()
    mic.current = null
    setListening(false)
  }
  async function ask(value: string) {
    const q = value.trim()
    if (!q) {
      setStatus('Type a question or choose an example.')
      field.current?.focus()
      return
    }
    stop()
    const current = token.current
    setInput('')
    setStatus('')
    setTurn(null)
    let answer = mode ? guide(q) : simulate(q)
    if (online && mode) {
      setBusy(true)
      try {
        const r = await fetch('/api/assistant', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ question: q, consent: true }),
          signal: AbortSignal.timeout(12000),
        })
        if (!r.ok) throw Error()
        const data = await r.json()
        if (typeof data.text !== 'string') throw Error()
        answer = data
      } catch {
        if (current === token.current) setStatus('Online guide unavailable. Showing a local answer.')
      } finally {
        if (current === token.current) setBusy(false)
      }
    }
    if (current === token.current) setTurn({ question: q, answer })
  }
  async function listen() {
    if (listening) {
      stop()
      setStatus('Microphone stopped.')
      return
    }
    const w = window as Window & {
      SpeechRecognition?: SpeechConstructor
      webkitSpeechRecognition?: SpeechConstructor
    }
    const Voice = w.SpeechRecognition || w.webkitSpeechRecognition
    const id = ++token.current
    const fallback = () => {
      if (id === token.current) {
        setStatus('On-device speech is unavailable. Type a request or choose an example.')
        setListening(false)
        field.current?.focus()
      }
    }
    try {
      if (!Voice?.available || !('processLocally' in Voice.prototype)) return fallback()
      setListening(true)
      setStatus('Checking on-device speech…')
      const availability = await Voice.available({ langs: ['en-US'], processLocally: true })
      if (id !== token.current) return
      if (availability !== 'available') return fallback()
      const rec = new Voice()
      rec.lang = 'en-US'
      rec.processLocally = true
      mic.current = rec
      rec.onresult = (e) => {
        if (id === token.current) {
          setInput(e.results[0][0].transcript.slice(0, 240))
          setStatus('Review the text, then press send.')
          field.current?.focus()
        }
      }
      rec.onerror = fallback
      rec.onend = () => {
        if (id === token.current) {
          setListening(false)
          setStatus((s) => (s.startsWith('Listening') ? 'No speech heard. Try again or type.' : s))
        }
      }
      rec.start()
      setStatus('Listening on this device…')
    } catch {
      fallback()
    }
  }
  return (
    <section id="demo" className="section text-center">
      <div id="guide" className="wrap">
        <AudioLines className="mx-auto mb-6" size={44} strokeWidth={1.5} />
        <h2>Try Kyra.</h2>
        <div className="switch">
          {['Assistant demo', 'Product guide'].map((name, i) => (
            <button
              key={name}
              disabled={busy}
              aria-pressed={mode === i}
              onClick={() => {
                stop()
                history.replaceState(null, '', i ? '#guide' : '#demo')
                setOnline(false)
                setMode(i)
                setStatus('')
                setTurn(null)
                setInput('')
              }}
            >
              {name}
            </button>
          ))}
        </div>
        <p>
          {mode
            ? 'Independent product guide based on Kyra’s public pages.'
            : 'Simulated assistant with fictional data. Nothing is sent, saved or ordered.'}
        </p>
        <div className="chat">
          {mode === 1 && enabled && (
            <label>
              <input
                type="checkbox"
                disabled={busy}
                checked={online}
                onChange={(e) => setOnline(e.target.checked)}
              />{' '}
              Allow OpenAI to match my submitted text to a topic. Leave out personal details.
            </label>
          )}
          <div className="suggestions">
            {prompts[mode].map((q) => (
              <button disabled={busy} key={q} onClick={() => ask(q)}>
                {q}
              </button>
            ))}
          </div>
          <div aria-live="polite">
            {busy && <p>Looking up a verified answer…</p>}
            {turn && (
              <div className="turn">
                <small>{turn.question}</small>
                <p>{turn.answer.text}</p>
                {turn.answer.action && <Confirmation key={turn.question} action={turn.answer.action} />}
                <ReadAloud key={turn.question} text={turn.answer.text} />
                {turn.answer.url && (
                  <a href={turn.answer.url} className="out mt-3" target="_blank" rel="noreferrer">
                    Source at Kyra <ArrowUpRight />
                  </a>
                )}
              </div>
            )}
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault()
              void ask(input)
            }}
          >
            <button
              type="button"
              className="icon"
              disabled={busy}
              aria-label={listening ? 'Stop microphone' : 'Use on-device microphone'}
              onClick={listen}
            >
              {listening ? <Square size={18} /> : <Mic size={20} />}
            </button>
            <input
              ref={field}
              type="text"
              maxLength={240}
              autoComplete="off"
              value={input}
              disabled={busy}
              onChange={(e) => setInput(e.target.value)}
              aria-label="Your question"
              placeholder={mode ? 'Ask about the glasses…' : 'Type or speak a request…'}
            />
            <button className="icon black" disabled={busy} aria-label="Send request">
              <ArrowUp size={20} />
            </button>
          </form>
          <p role="status" className="note">
            {status || 'Microphone uses on-device English recognition where available.'}
          </p>
        </div>
      </div>
    </section>
  )
}

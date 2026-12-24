import { useEffect, useState } from 'react'
import { Volume2, Square } from 'lucide-react'

/** Only speak prepared replies with voices that the browser marks as local. */
export function ReadAloud({ text }: { text: string }) {
  const [voice, setVoice] = useState<SpeechSynthesisVoice>()
  const [playing, setPlaying] = useState(false)
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    const synth = window.speechSynthesis
    if (!synth) return
    const load = () => setVoice(synth.getVoices().find((v) => v.localService && v.lang.startsWith('en')))
    load()
    synth.addEventListener('voiceschanged', load)
    return () => {
      synth.removeEventListener('voiceschanged', load)
      synth.cancel()
    }
  }, [text])
  if (!voice) return null
  if (failed) return <span className="note">Local playback unavailable.</span>
  function read() {
    if (playing) {
      speechSynthesis.cancel()
      setPlaying(false)
      return
    }
    const speech = new SpeechSynthesisUtterance(text)
    speech.voice = voice!
    speech.lang = voice!.lang
    speech.onend = () => setPlaying(false)
    speech.onerror = (e) => {
      setPlaying(false)
      if (!['interrupted', 'canceled'].includes(e.error)) setFailed(true)
    }
    setPlaying(true)
    speechSynthesis.speak(speech)
  }
  return (
    <button type="button" onClick={read} className="out mt-3 mr-5">
      {playing ? <Square /> : <Volume2 />}
      {playing ? 'Stop playback' : 'Hear reply'}
    </button>
  )
}

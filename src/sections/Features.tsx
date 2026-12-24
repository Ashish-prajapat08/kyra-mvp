import { useState } from 'react'
import {
  MessageCircle,
  CalendarDays,
  AudioLines,
  Languages,
  ShoppingBag,
  ArrowRight,
  Check,
} from 'lucide-react'
import './features.css'
const features = [
  [
    'Messages',
    'Messages, out loud.',
    'Hear WhatsApp and Slack messages. Speak your reply and approve it before it goes.',
  ],
  [
    'Your day',
    'Your day, in your ear.',
    'Ask about your calendar, get a daily brief or set alarms, reminders and timers.',
  ],
  [
    'Meetings',
    'Meetings, remembered.',
    'Record a meeting with permission. Later, ask what the team decided.',
  ],
  [
    'Interpreting',
    'Follow the conversation.',
    'Hear what someone says in your language. Try this Spanish and English example.',
  ],
  [
    'Groceries',
    'Groceries, by asking.',
    'In India, ask for food or groceries from Swiggy or Zepto. Hear the total and say yes before ordering.',
  ],
]
export function Confirmation({ action }: { action: string }) {
  const [result, set] = useState('')
  return (
    <div className="confirm" aria-live="polite">
      {result ? (
        <>
          <p>{result} No real action taken.</p>
          <button onClick={() => set('')}>Review again</button>
        </>
      ) : (
        <>
          <p>{action}</p>
          <div className="flex flex-wrap items-center gap-2 mt-4">
            <button className="pill small black" onClick={() => set('Demo confirmed.')}>
              <Check size={16} />
              Confirm
            </button>
            <button className="pill small white" onClick={() => set('Demo cancelled.')}>
              Cancel
            </button>
          </div>
        </>
      )}
    </div>
  )
}
function Messages() {
  const [reply, set] = useState(false)
  return (
    <>
      <small>WhatsApp · Mira</small>
      <p className="bubble">Can you pick me up at six?</p>
      {reply ? (
        <>
          <p className="bubble me">Yes, see you downstairs.</p>
          <Confirmation action="Send this reply to Mira?" />
        </>
      ) : (
        <button className="pill black" onClick={() => set(true)}>
          Try a reply <ArrowRight size={16} />
        </button>
      )}
    </>
  )
}
function Day() {
  const [next, set] = useState(0)
  return (
    <>
      <small>Today · Choose a time</small>
      {[
        ['09:30', 'Design review'],
        ['13:00', 'Lunch with Mira'],
        ['18:00', 'Pick up Mira'],
      ].map(([time, name], i) => (
        <button key={time} aria-pressed={next === i} className="event" onClick={() => set(i)}>
          {time} <b>{name}</b>
        </button>
      ))}
      <p aria-live="polite">
        {
          [
            'Meet in Studio 4. Bring the color samples.',
            'You’re meeting at the café on Park Road.',
            'Mira will be waiting downstairs.',
          ][next]
        }
      </p>
    </>
  )
}
function Meeting() {
  const [summary, set] = useState(false)
  return (
    <>
      <small>Project sync · Fictional notes</small>
      {summary ? (
        <p className="bubble">You chose the blue fabric. Mira will order a sample by Friday.</p>
      ) : (
        <div className="notes">
          <p>
            <b>Mira</b> Shall we go with the blue?
          </p>
          <p>
            <b>Dev</b> Yes, let’s try it on a cushion.
          </p>
          <p>
            <b>Mira</b> I’ll order a sample by Friday.
          </p>
        </div>
      )}
      <button className="pill black" onClick={() => set(!summary)}>
        {summary ? 'See transcript' : 'What did we decide?'}
      </button>
    </>
  )
}
function Interpret() {
  const [translated, set] = useState(false)
  return (
    <>
      <small>Spanish • English</small>
      <p className="bubble">
        <span lang="es">¿Dónde está el café?</span>
        {translated && <b>Where is the café?</b>}
      </p>
      <p className="bubble me">
        It’s across the street.{translated && <b lang="es">Está al otro lado de la calle.</b>}
      </p>
      <button className="pill black" onClick={() => set(!translated)}>
        {translated ? 'Show originals' : 'Translate conversation'}
      </button>
    </>
  )
}
function Order() {
  return (
    <>
      <small>Zepto • India</small>
      <p className="bubble me">Order breakfast, please.</p>
      <div className="receipt">
        <p>
          Milk <span>₹60</span>
        </p>
        <p>
          Bread <span>₹45</span>
        </p>
        <p>
          Bananas <span>₹55</span>
        </p>
      </div>
      <Confirmation action="Place this sample order for ₹160?" />
    </>
  )
}
const scenes = [Messages, Day, Meeting, Interpret, Order]
export function Features() {
  const [choice, set] = useState(0)
  const Scene = scenes[choice]
  return (
    <section className="wrap section" id="features">
      <p className="eyebrow">Features</p>
      <h2>Just say it.</h2>
      <div className="choices">
        {[MessageCircle, CalendarDays, AudioLines, Languages, ShoppingBag].map((Icon, i) => (
          <button key={i} className="pill small" aria-pressed={choice === i} onClick={() => set(i)}>
            <Icon size={17} />
            {features[i][0]}
          </button>
        ))}
      </div>
      <div className={'showcase pair theme' + choice}>
        <div key={'intro' + choice}>
          <p className="eyebrow">0{choice + 1} / 05</p>
          <h3>{features[choice][1]}</h3>
          <p className="lead">{features[choice][2]}</p>
          <button className="out" onClick={() => set((choice + 1) % 5)}>
            Next feature <ArrowRight />
          </button>
        </div>
        <div className="scene" key={choice}>
          <Scene />
          <div className="sim">Simulated demo · No connected accounts</div>
        </div>
      </div>
    </section>
  )
}

import { useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import {
  MessageCircle,
  CalendarDays,
  Bell,
  Notebook,
  Glasses,
  Smartphone,
  AudioLines,
  ArrowUpRight,
  ArrowRight,
  LockKeyhole,
} from 'lucide-react'
import { urls, events, flow, models } from '../data/facts'
import { StoryFilm } from '../product/Film'
import './story.css'

export function Idea() {
  const reduced = useReducedMotion()
  return (
    <section id="idea">
      <div className="interrupt wrap section">
        <div>
          <p className="eyebrow">The idea</p>
          <h2>Your day is full of little interruptions.</h2>
        </div>
        <div className="notices">
          {[MessageCircle, CalendarDays, Bell, Notebook].map((Icon, i) => (
            <motion.div
              key={i}
              initial={reduced ? false : { opacity: 0.76, y: 36 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: i * 0.075 }}
              viewport={{ once: true }}
            >
              <Icon size={21} />
              {
                [
                  'Can you pick me up at six?',
                  'Design review in 10 minutes',
                  'Remember to call the dentist',
                  'Which date did we agree on?',
                ][i]
              }
            </motion.div>
          ))}
        </div>
      </div>
      <div className="portrait" id="story">
        <div className="wrap">
          <div>
            <p className="eyebrow">A day with Kyra</p>
            <h2>What if you could just ask?</h2>
            <p className="lead">
              Follow Tara from her first cup of tea to the last delivery of the day.
            </p>
            <a href="#demo" className="pill white">
              <AudioLines size={20} />
              Try the demo
            </a>
          </div>
          <StoryFilm />
        </div>
      </div>
    </section>
  )
}
export function How() {
  return (
    <section className="section wrap" id="how">
      <p className="eyebrow">How it works</p>
      <h2>From question to answer.</h2>
      <div className="steps">
        {[Glasses, Smartphone, AudioLines].map((Icon, i) => (
          <div key={i}>
            <span>
              <Icon strokeWidth={1.55} size={36} />
            </span>
            <h3>{['Put them on.', 'Ask out loud.', 'Hear the answer.'][i]}</h3>
            <p>
              {
                [
                  'Pair the glasses with the Kyra app on your iPhone over Bluetooth.',
                  'Say the wake word. Your phone sends your question to the AI model from your pocket.',
                  'The speakers in the frame play the reply, so you can keep your eyes on what’s ahead.',
                ][i]
              }
            </p>
          </div>
        ))}
      </div>
    </section>
  )
}
export function Privacy() {
  const [step, set] = useState(0)
  return (
    <section id="privacy" className="section">
      <div className="wrap">
        <div className="pair">
          <div>
            <p className="eyebrow flex gap-2 items-center">
              <LockKeyhole size={16} />
              Privacy & control
            </p>
            <h2>You get the final say.</h2>
          </div>
          <div>
            <p className="lead">
              Kyra says the glasses listen for a wake word, ask before acting and leave no audio or
              transcripts on its servers.
            </p>
            <p>
              These are Kyra’s product descriptions. Its website notice says more details about device
              data will follow before launch.
            </p>
            <div className="flex flex-wrap gap-5 mt-5">
              <a className="out" href={urls.privacy}>
                Glasses privacy <ArrowUpRight />
              </a>
              <a className="out" href={urls.web}>
                Website notice <ArrowUpRight />
              </a>
            </div>
          </div>
        </div>
        <div className="explain">
          <h3>What happens when I ask?</h3>
          <div className="phaseRow">
            {flow.map(([name], i) => (
              <button key={i} aria-pressed={step === i} onClick={() => set(i)}>
                <small>0{i + 1}</small>
                {name}
              </button>
            ))}
          </div>
          <div className="flex items-center justify-between gap-4">
            <p aria-live="polite" className="lead" key={step}>
              {flow[step][1]}
            </p>
            <button
              className="white icon shrink-0"
              onClick={() => set((step + 1) % flow.length)}
              aria-label="Next privacy step"
            >
              <ArrowRight />
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
export function Founder() {
  return (
    <section className="wrap section pair" id="founder">
      <div className="macro">
        <img loading="lazy" src="/images/frame2.webp" alt="Concept detail of the temple and hinge" />
      </div>
      <div>
        <p className="eyebrow">From the founder</p>
        <h2>Making Kyra.</h2>
        <p className="lead">
          Sahil Dhull shares the people behind the glasses, the first Touch Glasses event and a look
          through the display.
        </p>
        {events.map(([date, title, slug]) => (
          <a
            className="post"
            key={slug}
            target="_blank"
            rel="noreferrer"
            href={urls.founder + 'reel/' + slug + '/'}
          >
            <span>
              <small>{date}</small>
              {title}
            </span>
            <ArrowUpRight size={21} />
          </a>
        ))}
        <a className="out mt-6" href={urls.founder} target="_blank" rel="noreferrer">
          @__sahildhull on Instagram <ArrowUpRight />
        </a>
      </div>
    </section>
  )
}
export function Preorder() {
  const [idx, set] = useState(0)
  const m = models[idx]
  return (
    <section id="preorder" className="section">
      <div className="wrap pair">
        <div className="productArt">
          <img
            loading="lazy"
            key={idx}
            src={'/images/frame' + (idx ? 1 : 3) + '.webp'}
            alt={m.name + ' Glasses concept'}
          />
          {!!idx && <span>Review in 5 min</span>}
          <small>Concept illustration</small>
        </div>
        <div>
          <p className="eyebrow">The glasses</p>
          <h2>{m.name} Glasses</h2>
          <div className="switch">
            {models.map((model, i) => (
              <button key={i} onClick={() => set(i)} aria-pressed={i === idx}>
                {model.name}
              </button>
            ))}
          </div>
          <div aria-live="polite">
            <p>{m.description}</p>
            <div className="price">
              <strong>${m.price}</strong> USD · {m.plan}
            </div>
            <p>
              <b>{m.ship}</b> · {m.refund}
            </p>
          </div>
          <a className="pill black my-5" target="_blank" rel="noreferrer" href={m.url}>
            Preorder {m.name} Glasses <ArrowUpRight size={18} />
          </a>
          <p className="note">
            Independent concept. Preorder opens Kyra’s site in a new tab.{' '}
            <a href={m.source}>Review terms</a> before paying.
          </p>
          {!idx && (
            <p className="note mt-2">
              Kyra’s <a href={urls.split}>other Audio listing</a> still shows $50 now and $50 on
              delivery. Its dedicated glasses site describes that split as an earlier offer.
            </p>
          )}
        </div>
      </div>
    </section>
  )
}

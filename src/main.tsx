import { Inside } from './product/Inside'
import { Voice } from './sections/Voice'
import { FAQ, Footer } from './sections/Footer'
import { Idea, How, Privacy, Founder, Preorder } from './sections/Story'
import { Features } from './sections/Features'
import { Showcase, HeroFrame } from './product/Showcase'
import { createRoot } from 'react-dom/client'
import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, ArrowDown, Menu, X } from 'lucide-react'
import './styles.css'

const links = [
  ['idea', 'The idea'],
  ['features', 'Features'],
  ['how', 'How it works'],
  ['privacy', 'Privacy'],
  ['questions', 'Questions'],
]
function Header() {
  const [scrolled, setScrolled] = useState(false)
  const panel = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const update = () => setScrolled(scrollY > 24)
    update()
    window.addEventListener('scroll', update)
    return () => window.removeEventListener('scroll', update)
  }, [])
  const anchors = links.map(([id, label]) => (
    <a key={id} href={'#' + id} onClick={() => panel.current?.close()}>
      {label}
    </a>
  ))
  return (
    <header className={scrolled ? 'scrolled' : ''}>
      <div className="rail flex items-center justify-between">
        <a className="brand" href="#top" aria-label="Kyra home">
          KYRA
        </a>
        <nav className="desktop flex items-center">{anchors}</nav>
        <div className="flex items-center gap-3">
          <a className="pill black small" href="#preorder">
            Preorder <ArrowUpRight size={16} />
          </a>
          <button
            className="mobile icon"
            aria-label="Open menu"
            aria-haspopup="dialog"
            onClick={() => panel.current?.showModal()}
          >
            <Menu />
          </button>
        </div>
        <dialog
          ref={panel}
          className="menu"
          aria-label="Site navigation"
          onClick={(e) => {
            if (e.currentTarget === e.target) panel.current?.close()
          }}
        >
          <nav>
            <button className="icon" aria-label="Close menu" onClick={() => panel.current?.close()}>
              <X />
            </button>
            {anchors}
          </nav>
        </dialog>
      </div>
    </header>
  )
}
export function Wave() {
  return (
    <span className="wave" aria-hidden>
      {[6, 13, 20, 10, 16, 8, 4].map((h, i) => (
        <i key={i} style={{ height: h, animationDelay: i * -0.17 + 's' }} />
      ))}
    </span>
  )
}
function Hero() {
  return (
    <section id="top" className="hero">
      <div className="heroCopy">
        <h1>Glasses you talk to.</h1>
        <p>An AI assistant in your glasses. Your phone stays in your pocket.</p>
        <div className="actions flex items-center justify-center gap-3">
          <a className="pill black" href="#demo">
            <Wave />
            Try Kyra
          </a>
          <a className="pill white" href="#how">
            How it works <ArrowDown size={17} />
          </a>
        </div>
      </div>
      <HeroFrame />
    </section>
  )
}
function App() {
  useEffect(() => {
    // A direct fragment can arrive before React has mounted the target.
    if (location.hash && !window.scrollY) {
      document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' })
    }
  }, [])
  return (
    <>
      <a className="skip" href="#idea">
        Skip to story
      </a>
      <Header />
      <main>
        <Hero />
        <Inside />
        <Idea />
        <Showcase />
        <Features />
        <Voice />
        <How />
        <Privacy />
        <Founder />
        <Preorder />
        <FAQ />
      </main>
      <Footer />
    </>
  )
}
createRoot(document.getElementById('root')!).render(<App />)

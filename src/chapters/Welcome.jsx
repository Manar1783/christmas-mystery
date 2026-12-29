import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { siteConfig } from '../../config/site.config.js'
import { useApp } from '../lib/state.jsx'
import { playSfx } from '../lib/audio.js'

const ease = [0.22, 1, 0.36, 1]
const { welcome, meta, easterEggs, chapters } = siteConfig

export default function Welcome() {
  const { setChapter, progress, setEgg, toast } = useApp()
  const [opened, setOpened] = useState(false)

  const openEnvelope = () => {
    if (opened) return
    playSfx('unlock', 0.55)
    setOpened(true)
  }

  const pokeHeart = () => {
    const next = (progress.eggs.heartClicks || 0) + 1
    setEgg('heartClicks', next)
    if (next === easterEggs.heartClicks) toast(easterEggs.heartMessage, 'gold')
  }

  return (
    <section className="chapter welcome">
      <AnimatePresence mode="wait">
        {!opened ? (
          <motion.div
            key="envelope"
            className="welcome-envelope-stage"
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.08, filter: 'blur(10px)' }}
            transition={{ duration: 0.8, ease }}
          >
            <span className="eyebrow">{meta.siteTitle}</span>
            <h2 className="welcome-invite">{meta.siteSubtitle}</h2>
            <button type="button" className="envelope" onClick={openEnvelope} aria-label={welcome.envelopeHint}>
              <span className="envelope-back" />
              <span className="envelope-letter">
                <span className="envelope-letter-line" />
                <span className="envelope-letter-line short" />
              </span>
              <span className="envelope-front" />
              <span className="envelope-seal">
                <span>{meta.recipientLatin.slice(0, 1)}</span>
              </span>
              <motion.span
                className="envelope-glow"
                animate={{ opacity: [0.25, 0.6, 0.25] }}
                transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
              />
            </button>
            <p className="welcome-hint ar">{welcome.envelopeHint}</p>
          </motion.div>
        ) : (
          <motion.div
            key="welcome"
            className="welcome-content"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease, delay: 0.15 }}
          >
            <span className="eyebrow">{welcome.eyebrow}</span>
            <h1 className="welcome-title">{welcome.title.replace('{name}', meta.recipient)}</h1>
            <p className="welcome-sub">{welcome.subtitle}</p>

            <motion.button
              type="button"
              className="btn btn-gold welcome-cta"
              onClick={() => {
                playSfx('unlock', 0.4)
                setChapter('mystery')
              }}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.98 }}
            >
              {welcome.button}
            </motion.button>

            <p className="welcome-mystery">{welcome.hint}</p>

            <div className="welcome-chapters">
              <p className="ar small-dim">{welcome.chaptersIntro}</p>
              <ol className="chapter-preview">
                {chapters.slice(1).map((entry, index) => (
                  <li key={entry.id}>
                    <button type="button" onClick={() => setChapter(entry.id)}>
                      <span className="preview-index">{String(index + 2).padStart(2, '0')}</span>
                      <span className="preview-en">{entry.label}</span>
                      <span className="preview-ar ar">{entry.labelAr}</span>
                    </button>
                  </li>
                ))}
              </ol>
            </div>

            <button type="button" className="secret-heart" onClick={pokeHeart} aria-label="قلب صغير">
              ♥
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}

import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { siteConfig } from '../../config/site.config.js'
import ChapterShell from '../components/ChapterShell.jsx'
import Typewriter from '../components/Typewriter.jsx'
import HiddenLetter from '../components/HiddenLetter.jsx'
import { playSfx } from '../lib/audio.js'

const { letter } = siteConfig

export default function LoveLetter() {
  const [opened, setOpened] = useState(false)
  const [visibleCount, setVisibleCount] = useState(1)
  const [finished, setFinished] = useState(false)

  useEffect(() => {
    if (!opened) return
    playSfx('letter', 0.35)
  }, [opened])

  const advance = () => {
    setVisibleCount((count) => {
      if (count >= letter.paragraphs.length) {
        setFinished(true)
        return count
      }
      return count + 1
    })
  }

  const skip = () => {
    setVisibleCount(letter.paragraphs.length)
    setFinished(true)
  }

  return (
    <ChapterShell eyebrow="CHAPTER FOUR" title={letter.title} subtitle={letter.eyebrow} nextId="funny">
      <AnimatePresence mode="wait">
        {!opened ? (
          <motion.div
            key="closed"
            className="letter-closed"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 1.05, filter: 'blur(8px)' }}
            transition={{ duration: 0.6 }}
          >
            <p className="ar intro-line">{letter.intro}</p>
            <button type="button" className="envelope envelope-small" onClick={() => setOpened(true)} aria-label={letter.envelopeLabel}>
              <span className="envelope-back" />
              <span className="envelope-letter">
                <span className="envelope-letter-line" />
                <span className="envelope-letter-line short" />
              </span>
              <span className="envelope-front" />
              <span className="envelope-seal">
                <span>♥</span>
              </span>
            </button>
            <p className="letter-open-label">{letter.envelopeLabel}</p>
          </motion.div>
        ) : (
          <motion.div
            key="open"
            className="paper"
            initial={{ opacity: 0, y: 30, rotateX: -8 }}
            animate={{ opacity: 1, y: 0, rotateX: 0 }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="paper-inner">
              {letter.paragraphs.slice(0, visibleCount).map((paragraph, index) => {
                const isLast = index === visibleCount - 1
                const isSignature = index === letter.paragraphs.length - 1
                return (
                  <div key={`${index}-${paragraph.slice(0, 12)}`} className={`paper-line ${isSignature ? 'is-signature' : ''}`}>
                    {index === visibleCount - 1 && !finished ? (
                      <Typewriter
                        text={paragraph}
                        speed={26}
                        startDelay={index === 0 ? 300 : 700}
                        active
                        className="ar"
                        onDone={advance}
                      />
                    ) : (
                      <p className="ar">{paragraph}</p>
                    )}
                    {isLast && !finished ? <span className="typing-dot" aria-hidden="true" /> : null}
                  </div>
                )
              })}

              {finished ? (
                <motion.div
                  className="letter-sign"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.8, delay: 0.2 }}
                >
                  <span className="hand ar">{letter.signature}</span>
                  <HiddenLetter id="l5" className="letter-at-end" label="حرف مخفي في آخر الجواب" />
                </motion.div>
              ) : (
                <button type="button" className="btn btn-ghost small letter-skip" onClick={skip}>
                  {letter.skipButton}
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </ChapterShell>
  )
}

import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { siteConfig } from '../../config/site.config.js'
import ChapterShell from '../components/ChapterShell.jsx'
import GoldParticles from '../components/GoldParticles.jsx'
import { useApp } from '../lib/state.jsx'
import { playSfx } from '../lib/audio.js'

const { gift } = siteConfig

export default function FinalGift() {
  const { allSolved, progress, setChapter, setEgg, openGift, resetAll, solvedCount } = useApp()
  const [stage, setStage] = useState(progress.giftOpened ? 'open' : 'closed')
  const pokes = progress.eggs.giftPokes || 0

  if (!allSolved) {
    return (
      <ChapterShell eyebrow="CHAPTER EIGHT" title={gift.lockedTitle}>
        <div className="gift-locked">
          <motion.div
            className="locked-box"
            animate={{ rotate: [0, -2, 2, -1, 0] }}
            transition={{ duration: 5, repeat: Infinity, repeatType: 'mirror' }}
          >
            <span className="lock-glyph" aria-hidden="true">🔒</span>
          </motion.div>
          <p className="ar">{gift.lockedHint}</p>
          <p className="locked-progress"><span className="num">{solvedCount} / 5</span> <span className="ar">مراحل خلصت</span></p>
          <button type="button" className="btn btn-gold" onClick={() => setChapter('mystery')}>
            {gift.lockedButton}
          </button>
        </div>
      </ChapterShell>
    )
  }

  const poke = () => {
    if (stage !== 'closed') return
    playSfx('unlock', 0.3)
    setEgg('giftPokes', pokes + 1)
    if (pokes === 2) playSfx('gift', 0.4)
  }

  const open = () => {
    playSfx('gift', 0.6)
    setStage('opening')
    window.setTimeout(() => {
      setStage('open')
      openGift()
    }, 1500)
  }

  return (
    <ChapterShell eyebrow="CHAPTER EIGHT" title={gift.title}>
      <AnimatePresence mode="wait">
        {stage !== 'open' ? (
          <motion.div key="box" className="gift-stage" exit={{ opacity: 0, scale: 1.1, filter: 'blur(10px)' }} transition={{ duration: 0.8 }}>
            <motion.button
              type="button"
              className={`gift-box ${pokes >= 2 ? 'is-ready' : ''}`}
              onClick={poke}
              animate={pokes > 0 ? { rotate: [0, -5, 5, -4, 4, 0], y: [0, -4, 0] } : {}}
              transition={{ duration: 0.7 }}
              aria-label={gift.shakeHint}
            >
              <span className="gift-lid" />
              <span className="gift-body" />
              <span className="gift-ribbon-v" />
              <span className="gift-ribbon-h" />
              <span className="gift-bow">
                <i />
                <i />
              </span>
              <span className="gift-glow" />
            </motion.button>
            <p className="ar gift-hint">{pokes >= 2 ? gift.openButton : gift.shakeHint}</p>
            {pokes >= 2 ? (
              <motion.button type="button" className="btn btn-gold" onClick={open} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                {gift.openButton}
              </motion.button>
            ) : (
              <button type="button" className="btn btn-ghost small" onClick={open}>
                فتح على طول
              </button>
            )}
          </motion.div>
        ) : (
          <motion.div key="opened" className="gift-opened" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1 }}>
            <GoldParticles active count={55} />
            <motion.div
              className="gift-heart"
              initial={{ scale: 0.4, opacity: 0 }}
              animate={{ scale: [0.4, 1.15, 1], opacity: 1 }}
              transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
            >
              ♥
            </motion.div>
            <blockquote className="gift-quote">{gift.quote}</blockquote>
            <div className="gift-letter ar">
              {gift.paragraphs.map((paragraph, index) => (
                <motion.p
                  key={index}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.9, delay: 0.5 + index * 0.35 }}
                >
                  {paragraph}
                </motion.p>
              ))}
            </div>
            <div className="gift-closing">
              {gift.closingLines.map((line, index) => (
                <motion.p
                  key={line}
                  className={index === 0 ? 'closing-big' : 'closing-small ar'}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 1, delay: 2 + index * 0.5 }}
                >
                  {line}
                </motion.p>
              ))}
            </div>
            <div className="gift-actions">
              <button type="button" className="btn btn-ghost small" onClick={resetAll}>
                {gift.replayButton}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </ChapterShell>
  )
}

import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { siteConfig } from '../../config/site.config.js'
import ChapterShell from '../components/ChapterShell.jsx'
import { useApp } from '../lib/state.jsx'
import { playSfx } from '../lib/audio.js'

const { funny, easterEggs } = siteConfig

function CountUp({ value, duration = 1500 }) {
  const [display, setDisplay] = useState(0)
  const startedRef = useRef(false)

  useEffect(() => {
    if (startedRef.current) return
    startedRef.current = true
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduce) {
      setDisplay(value)
      return
    }
    const start = performance.now()
    let frame = 0
    const tick = (now) => {
      const progress = Math.min(1, (now - start) / duration)
      const eased = 1 - Math.pow(1 - progress, 3)
      setDisplay(Math.round(value * eased))
      if (progress < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [value, duration])

  return <span>{display.toLocaleString('en-US')}</span>
}

function Court() {
  const { progress, setEgg, toast } = useApp()
  const { court } = funny
  const [step, setStep] = useState(1)
  const total = court.accusations.length
  const done = step >= total

  const pokeTitle = () => {
    const next = (progress.eggs.courtClicks || 0) + 1
    setEgg('courtClicks', next)
    if (next === easterEggs.courtClicks) toast(easterEggs.courtMessage, 'gold')
  }

  return (
    <section className="funny-block court">
      <div className="funny-head">
        <span className="eyebrow">COURT IS IN SESSION</span>
        <h3 className="funny-title" onClick={pokeTitle}>{court.title}</h3>
        <div className="court-parties">
          <span className="chip chip-gold ar">{court.judge}</span>
          <span className="chip chip-red ar">{court.defendant}</span>
        </div>
      </div>
      <p className="ar funny-line">{court.intro}</p>

      <ol className="accusations">
        {court.accusations.slice(0, step).map((accusation, index) => (
          <motion.li key={accusation} initial={{ opacity: 0, x: -14 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.45 }}>
            <span className="accusation-number">{index + 1}</span>
            <span className="ar">{accusation}</span>
          </motion.li>
        ))}
      </ol>

      {!done ? (
        <button type="button" className="btn btn-ghost small" onClick={() => setStep((value) => Math.min(total, value + 1))}>
          {step === 0 ? court.accuseButton : court.nextButton}
        </button>
      ) : (
        <AnimatePresence>
          <motion.div
            className="verdict"
            initial={{ opacity: 0, scale: 0.9, rotate: -3 }}
            animate={{ opacity: 1, scale: 1, rotate: -1.2 }}
            transition={{ type: 'spring', stiffness: 140, damping: 14 }}
          >
            <span className="verdict-label">{court.verdictLabel}</span>
            <p className="verdict-en">{court.verdict}</p>
            <p className="verdict-ar ar">{court.verdictAr}</p>
            <span className="verdict-stamp">GUILTY</span>
          </motion.div>
          <motion.p className="ar funny-line" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }}>
            {court.afterVerdict}
          </motion.p>
        </AnimatePresence>
      )}
    </section>
  )
}

function MoreLikely() {
  const { moreLikely } = funny
  const [answers, setAnswers] = useState({})

  return (
    <section className="funny-block">
      <div className="funny-head">
        <span className="eyebrow">PICK ONE</span>
        <h3 className="funny-title">{moreLikely.title}</h3>
      </div>
      <div className="likely-list">
        {moreLikely.questions.map((question, index) => {
          const chosen = answers[index]
          return (
            <div key={question.q} className="likely-item">
              <p className="likely-q ar">{question.q}</p>
              <div className="likely-options">
                {question.options.map((option, optionIndex) => (
                  <button
                    key={option.label}
                    type="button"
                    className={`likely-option ar ${chosen === optionIndex ? 'is-chosen' : ''}`}
                    onClick={() => setAnswers((current) => ({ ...current, [index]: optionIndex }))}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
              <AnimatePresence>
                {chosen !== undefined ? (
                  <motion.p
                    className="likely-reaction ar"
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                  >
                    {question.options[chosen].reaction}
                  </motion.p>
                ) : null}
              </AnimatePresence>
            </div>
          )
        })}
      </div>
      <button type="button" className="btn btn-ghost small" onClick={() => setAnswers({})}>
        {moreLikely.replay}
      </button>
    </section>
  )
}

function Stats() {
  const { stats } = funny
  return (
    <section className="funny-block">
      <div className="funny-head">
        <span className="eyebrow">OFFICIAL NUMBERS</span>
        <h3 className="funny-title">{stats.title}</h3>
        <p className="ar small-dim">{stats.note}</p>
      </div>
      <div className="stats-grid">
        {stats.items.map((item, index) => (
          <motion.div
            key={item.label}
            className="stat-card"
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.5, delay: index * 0.06 }}
          >
            <span className="stat-value">
              <CountUp value={item.value} />
            </span>
            <span className="stat-suffix ar">{item.suffix}</span>
            <span className="stat-label ar">{item.label}</span>
          </motion.div>
        ))}
      </div>
    </section>
  )
}

function Emergency() {
  const { progress, setEgg, addLetter, toast } = useApp()
  const { emergency } = funny
  const [message, setMessage] = useState(null)
  const lastRef = useRef(-1)

  const press = () => {
    playSfx('unlock', 0.35)
    const next = (progress.eggs.emergencyPresses || 0) + 1
    setEgg('emergencyPresses', next)
    let index = Math.floor(Math.random() * emergency.messages.length)
    if (emergency.messages.length > 1 && index === lastRef.current) {
      index = (index + 1) % emergency.messages.length
    }
    lastRef.current = index
    setMessage(emergency.messages[index])
    if (next === 3) {
      addLetter('l2')
      toast('في حرف مستخبي تحت الزر. خدته.', 'gold')
    }
  }

  return (
    <section className="funny-block emergency">
      <div className="funny-head">
        <span className="eyebrow">BREAK IN CASE OF MISSING HER</span>
        <h3 className="funny-title">{emergency.title}</h3>
        <p className="ar small-dim">{emergency.subLabel}</p>
      </div>
      <motion.button
        type="button"
        className="emergency-btn"
        onClick={press}
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.97 }}
      >
        <span className="emergency-ring" aria-hidden="true" />
        <span className="emergency-label">{emergency.label}</span>
      </motion.button>
      <AnimatePresence mode="wait">
        {message ? (
          <motion.p
            key={message}
            className="emergency-message ar"
            initial={{ opacity: 0, y: 12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.35 }}
          >
            {message}
          </motion.p>
        ) : null}
      </AnimatePresence>
      <span className="press-count"><span className="ar">ضغطات مسجلة</span> <span className="num">{progress.eggs.emergencyPresses || 0}</span></span>
    </section>
  )
}

export default function FunnyZone() {
  return (
    <ChapterShell eyebrow="CHAPTER FIVE" title={funny.title} subtitle={funny.subtitle} nextId="cards">
      <Court />
      <MoreLikely />
      <Stats />
      <Emergency />
    </ChapterShell>
  )
}

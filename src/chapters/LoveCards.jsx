import { useState } from 'react'
import { motion } from 'framer-motion'
import { siteConfig } from '../../config/site.config.js'
import ChapterShell from '../components/ChapterShell.jsx'

const { cards } = siteConfig

export default function LoveCards() {
  const [flipped, setFlipped] = useState([])

  const toggle = (id) => {
    setFlipped((current) => (current.includes(id) ? current.filter((item) => item !== id) : [...current, id]))
  }

  return (
    <ChapterShell eyebrow="CHAPTER SIX" title={cards.title} subtitle={cards.subtitle} nextId="tree">
      <div className="cards-grid">
        {cards.items.map((card, index) => {
          const isFlipped = flipped.includes(card.id)
          return (
            <motion.div
              key={card.id}
              className={`flip-card ${isFlipped ? 'is-flipped' : ''}`}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.5, delay: Math.min(index * 0.05, 0.25) }}
            >
              <button
                type="button"
                className="flip-inner"
                onClick={() => toggle(card.id)}
                aria-pressed={isFlipped}
                aria-label={`${card.front} — ${card.frontAr}`}
              >
                <span className="flip-face flip-front">
                  <span className="flip-index">{String(index + 1).padStart(2, '0')}</span>
                  <span className="flip-en">{card.front}</span>
                  <span className="flip-ar ar">{card.frontAr}</span>
                  <span className="flip-hint" aria-hidden="true">✦</span>
                </span>
                <span className="flip-face flip-back">
                  <span className="flip-back-text ar">{card.back}</span>
                  <span className="flip-close ar">{cards.flipBack}</span>
                </span>
              </button>
            </motion.div>
          )
        })}
      </div>
    </ChapterShell>
  )
}

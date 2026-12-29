import { motion } from 'framer-motion'
import { siteConfig } from '../../config/site.config.js'
import { useApp } from '../lib/state.jsx'

export default function ChapterNav() {
  const { chapter, setChapter, allSolved } = useApp()
  const index = siteConfig.chapters.findIndex((entry) => entry.id === chapter)

  return (
    <nav className="chapter-nav" aria-label="فصول الحكاية">
      <ol>
        {siteConfig.chapters.map((entry, i) => {
          const isCurrent = entry.id === chapter
          const isLocked = entry.id === 'gift' && !allSolved
          return (
            <li key={entry.id}>
              <button
                type="button"
                className={`chapter-dot ${isCurrent ? 'is-current' : ''} ${i < index ? 'is-past' : ''}`}
                onClick={() => setChapter(entry.id)}
                aria-current={isCurrent ? 'page' : undefined}
                title={`${entry.label} · ${entry.labelAr}`}
              >
                <span className="dot" aria-hidden="true">{isLocked ? '·' : i + 1}</span>
                <span className="dot-label">
                  <span className="dot-label-en">{entry.label}</span>
                  <span className="dot-label-ar ar">{entry.labelAr}</span>
                </span>
              </button>
            </li>
          )
        })}
      </ol>
      <motion.span
        className="nav-progress"
        animate={{ height: `${((index + 1) / siteConfig.chapters.length) * 100}%` }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        aria-hidden="true"
      />
    </nav>
  )
}

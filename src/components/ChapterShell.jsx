import { motion } from 'framer-motion'
import { useApp } from '../lib/state.jsx'
import { siteConfig } from '../../config/site.config.js'

const ease = [0.22, 1, 0.36, 1]

export default function ChapterShell({ eyebrow, title, subtitle, children, nextId, nextLabel }) {
  const { setChapter } = useApp()
  const nextChapter = siteConfig.chapters.find((entry) => entry.id === nextId)

  return (
    <motion.section
      className="chapter"
      initial={{ opacity: 0, y: 28, filter: 'blur(6px)' }}
      animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      exit={{ opacity: 0, y: -18, filter: 'blur(6px)' }}
      transition={{ duration: 0.65, ease }}
    >
      <header className="chapter-head">
        {eyebrow ? <span className="eyebrow">{eyebrow}</span> : null}
        <h1 className="chapter-title">{title}</h1>
        {subtitle ? (
          <p className={`chapter-sub ${/[\u0600-\u06FF]/.test(subtitle) ? 'ar' : 'chapter-sub-en'}`}>{subtitle}</p>
        ) : null}
        <span className="ornament-rule" aria-hidden="true">
          <i />
          <b>✦</b>
          <i />
        </span>
      </header>

      <div className="chapter-body">{children}</div>

      {nextChapter ? (
        <footer className="chapter-foot">
          <button type="button" className="btn btn-ghost" onClick={() => setChapter(nextChapter.id)}>
            <span className="btn-en">{nextLabel || nextChapter.label}</span>
            <span className="btn-ar ar">{nextChapter.labelAr}</span>
            <span aria-hidden="true">→</span>
          </button>
        </footer>
      ) : null}
    </motion.section>
  )
}

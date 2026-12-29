import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { siteConfig } from '../../config/site.config.js'
import ChapterShell from '../components/ChapterShell.jsx'
import HiddenLetter from '../components/HiddenLetter.jsx'

const { gallery } = siteConfig

export default function Gallery() {
  const [active, setActive] = useState(null)

  return (
    <ChapterShell
      eyebrow="CHAPTER THREE"
      title={gallery.title}
      subtitle={gallery.subtitle}
      nextId="letter"
    >
      <p className="ar intro-line">{gallery.intro}</p>

      <div className="scrapbook">
        {gallery.items.map((item, index) => (
          <motion.figure
            key={item.id}
            className={`polaroid ${index % 2 === 0 ? 'tilt-left' : 'tilt-right'}`}
            initial={{ opacity: 0, y: 30, rotate: 0 }}
            whileInView={{ opacity: 1, y: 0, rotate: index % 2 === 0 ? -1.6 : 1.8 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.7, delay: Math.min(index * 0.05, 0.3) }}
          >
            <button type="button" className="polaroid-media" onClick={() => setActive(item)}>
              {item.type === 'video' ? (
                <>
                  <img src={item.poster || item.src} alt={item.caption} loading="lazy" />
                  <span className="play-badge" aria-hidden="true">▶</span>
                </>
              ) : (
                <img src={item.src} alt={item.caption} loading="lazy" />
              )}
            </button>
            <figcaption>
              <span className="polaroid-caption ar">{item.caption}</span>
              <span className="polaroid-date">{item.date}</span>
            </figcaption>
            {index === 0 ? <HiddenLetter id="l3" className="letter-on-photo" label="حرف مخفي على أول صورة" /> : null}
          </motion.figure>
        ))}
      </div>

      <AnimatePresence>
        {active ? (
          <motion.div
            className="lightbox"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActive(null)}
          >
            <motion.div
              className="lightbox-inner"
              initial={{ scale: 0.94, y: 16 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.96, y: 10 }}
              transition={{ duration: 0.35 }}
              onClick={(event) => event.stopPropagation()}
            >
              {active.type === 'video' ? (
                <video src={active.src} poster={active.poster} controls autoPlay playsInline className="lightbox-media" />
              ) : (
                <img src={active.src} alt={active.caption} className="lightbox-media" />
              )}
              <div className="lightbox-copy">
                <span className="lightbox-date">{active.date}</span>
                <h3 className="ar">{active.caption}</h3>
                <p className="ar">{active.note}</p>
              </div>
              <button type="button" className="btn btn-ghost small" onClick={() => setActive(null)}>
                {gallery.closeLabel}
              </button>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </ChapterShell>
  )
}

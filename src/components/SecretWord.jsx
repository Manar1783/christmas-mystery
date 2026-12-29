import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { siteConfig } from '../../config/site.config.js'
import { useApp } from '../lib/state.jsx'
import { normalizeAnswer } from '../lib/text.js'

/** Listens for the secret word typed anywhere on the page. */
export default function SecretWord() {
  const { toast } = useApp()
  const bufferRef = useRef('')
  const foundRef = useRef(false)
  const [burst, setBurst] = useState(0)

  useEffect(() => {
    const target = normalizeAnswer(siteConfig.easterEggs.secretWord)
    const onKeyDown = (event) => {
      if (event.key.length !== 1) return
      const tag = (event.target?.tagName || '').toLowerCase()
      if (tag === 'input' || tag === 'textarea') return
      bufferRef.current = (bufferRef.current + event.key).slice(-12)
      if (!foundRef.current && normalizeAnswer(bufferRef.current).includes(target)) {
        foundRef.current = true
        setBurst((value) => value + 1)
        toast(siteConfig.easterEggs.secretReveal, 'gold')
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [toast])

  return (
    <AnimatePresence>
      {burst ? (
        <motion.div key={burst} className="heart-burst" aria-hidden="true">
          {Array.from({ length: 16 }).map((_, index) => (
            <motion.span
              key={index}
              initial={{ opacity: 0, y: 0, x: 0, scale: 0.4 }}
              animate={{
                opacity: [0, 1, 0],
                y: -140 - Math.random() * 180,
                x: (Math.random() - 0.5) * 320,
                scale: [0.4, 1.1, 0.7],
              }}
              transition={{ duration: 2.4, delay: index * 0.05, ease: 'easeOut' }}
            >
              ♥
            </motion.span>
          ))}
        </motion.div>
      ) : null}
    </AnimatePresence>
  )
}

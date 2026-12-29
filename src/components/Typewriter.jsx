import { useEffect, useRef, useState } from 'react'
import { toChars } from '../lib/text.js'

/** Reveals text one character at a time, like someone writing it live. */
export default function Typewriter({ text, speed = 34, active = true, className = '', onDone, startDelay = 0 }) {
  const chars = toChars(text)
  const [visible, setVisible] = useState(active ? 0 : chars.length)
  const doneRef = useRef(false)

  useEffect(() => {
    setVisible(0)
    doneRef.current = false
  }, [text])

  useEffect(() => {
    if (!active) {
      setVisible(chars.length)
      return
    }
    if (visible >= chars.length) {
      if (!doneRef.current) {
        doneRef.current = true
        onDone?.()
      }
      return
    }
    const delay = visible === 0 ? startDelay : speed
    const timer = window.setTimeout(() => setVisible((v) => v + 1), delay)
    return () => window.clearTimeout(timer)
  }, [visible, active, chars.length, speed, startDelay, onDone])

  return (
    <p className={className}>
      {chars.slice(0, visible).join('')}
      {active && visible < chars.length ? <span className="caret" aria-hidden="true" /> : null}
    </p>
  )
}

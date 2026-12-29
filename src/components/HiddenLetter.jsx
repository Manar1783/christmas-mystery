import { motion } from 'framer-motion'
import { useApp } from '../lib/state.jsx'
import { playSfx } from '../lib/audio.js'

/** A single hidden letter of the secret word. Nearly invisible until found. */
export default function HiddenLetter({ id, className = '', label }) {
  const { progress, addLetter, toast } = useApp()
  const found = progress.letters.includes(id)

  const handleClick = () => {
    if (found) {
      toast('الحرف ده لقيته خلاص.', 'soft')
      return
    }
    playSfx('solve', 0.4)
    addLetter(id)
  }

  return (
    <motion.button
      type="button"
      className={`hidden-letter ${found ? 'is-found' : ''} ${className}`}
      onClick={handleClick}
      whileHover={{ scale: 1.35, opacity: 1 }}
      aria-label={label || 'حرف مخفي'}
      title={found ? 'حرف لقيته' : '...'}
    >
      {found ? '✦' : '·'}
    </motion.button>
  )
}

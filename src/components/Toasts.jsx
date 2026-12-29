import { AnimatePresence, motion } from 'framer-motion'
import { useApp } from '../lib/state.jsx'

export default function Toasts() {
  const { toasts, dismissToast } = useApp()
  return (
    <div className="toast-stack" role="status" aria-live="polite">
      <AnimatePresence>
        {toasts.map((toast) => (
          <motion.button
            key={toast.id}
            className={`toast toast-${toast.tone}`}
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.98 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            onClick={() => dismissToast(toast.id)}
            type="button"
          >
            <span className="toast-mark">✦</span>
            <span className="toast-text ar">{toast.text}</span>
          </motion.button>
        ))}
      </AnimatePresence>
    </div>
  )
}

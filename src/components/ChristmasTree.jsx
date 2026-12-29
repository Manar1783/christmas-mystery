import { motion } from 'framer-motion'

const POSITIONS = [
  [50, 19],
  [40.5, 26],
  [59.5, 26],
  [34, 36],
  [66, 36],
  [45.5, 47],
  [55, 48],
  [29, 58],
  [71, 58],
  [50, 63],
]

const COLORS = ['#c9484f', '#d9b26a', '#8f2c3a', '#e6c88a', '#a8323f', '#f0d9a3', '#b23b46', '#d9b26a']

export default function ChristmasTree({ ornaments = [], onSelect, activeId, starActive = false, onStar, compact = false }) {
  return (
    <div className={`tree ${compact ? 'tree-compact' : ''}`}>
      <svg viewBox="0 0 400 560" className="tree-svg" aria-hidden="true">
        <defs>
          <linearGradient id="treeGreen" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1d4433" />
            <stop offset="100%" stopColor="#0c2118" />
          </linearGradient>
          <radialGradient id="treeGlow" cx="50%" cy="18%" r="70%">
            <stop offset="0%" stopColor="rgba(230,200,138,0.07)" />
            <stop offset="100%" stopColor="rgba(230,200,138,0)" />
          </radialGradient>
        </defs>
        <ellipse cx="200" cy="462" rx="118" ry="18" fill="rgba(0,0,0,0.32)" />
        <rect x="184" y="398" width="32" height="52" rx="6" fill="#3a2116" />
        <path d="M200 62 L262 186 L138 186 Z" fill="url(#treeGreen)" stroke="rgba(230,200,138,0.22)" strokeWidth="1.4" />
        <path d="M200 140 L288 300 L112 300 Z" fill="url(#treeGreen)" stroke="rgba(230,200,138,0.18)" strokeWidth="1.4" />
        <path d="M200 246 L316 420 L84 420 Z" fill="url(#treeGreen)" stroke="rgba(230,200,138,0.16)" strokeWidth="1.4" />
        <path d="M200 40 L200 96" stroke="rgba(230,200,138,0.3)" strokeWidth="1" strokeDasharray="3 6" />
      </svg>

      <button
        type="button"
        className={`tree-star ${starActive ? 'is-active' : ''}`}
        style={{ left: '50%', top: '4.5%' }}
        onClick={onStar}
        aria-label="النجمة الذهبية"
        title="النجمة"
      >
        <motion.span
          animate={starActive ? { scale: [1, 1.16, 1], rotate: [0, 8, -6, 0] } : { scale: [1, 1.04, 1] }}
          transition={{ duration: starActive ? 2.4 : 4, repeat: Infinity, ease: 'easeInOut' }}
        >
          ✦
        </motion.span>
      </button>

      {ornaments.map((ornament, index) => {
        const [left, top] = POSITIONS[index % POSITIONS.length]
        const isActive = activeId === ornament.id
        return (
          <motion.button
            key={ornament.id}
            type="button"
            className={`ornament ${isActive ? 'is-active' : ''}`}
            style={{ left: `${left}%`, top: `${top}%`, color: COLORS[index % COLORS.length] }}
            onClick={() => onSelect?.(ornament)}
            whileHover={{ scale: 1.18 }}
            whileTap={{ scale: 0.94 }}
            aria-label={`زينة ${index + 1}`}
          >
            <span className="ornament-bulb" aria-hidden="true" />
            <span className="ornament-cap" aria-hidden="true" />
          </motion.button>
        )
      })}
    </div>
  )
}

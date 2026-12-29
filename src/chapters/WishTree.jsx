import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { siteConfig } from '../../config/site.config.js'
import ChapterShell from '../components/ChapterShell.jsx'
import ChristmasTree from '../components/ChristmasTree.jsx'
import { useApp } from '../lib/state.jsx'
import { playSfx } from '../lib/audio.js'

const { tree, easterEggs } = siteConfig

export default function WishTree() {
  const { progress, addLetter, setEgg, toast } = useApp()
  const [selected, setSelected] = useState(null)
  const [starOpen, setStarOpen] = useState(false)

  const pick = (ornament) => {
    playSfx('unlock', 0.3)
    setStarOpen(false)
    setSelected(ornament)
  }

  const clickStar = () => {
    playSfx('solve', 0.4)
    if (!starOpen) {
      setSelected(null)
      setStarOpen(true)
      return
    }
    if (!progress.eggs.starFound) {
      setEgg('starFound', true)
      addLetter('l4')
      toast(easterEggs.starDoubleClick, 'gold')
    }
  }

  const shown = starOpen ? { type: 'star', title: tree.star.title, text: tree.star.text } : selected

  return (
    <ChapterShell eyebrow="CHAPTER SEVEN" title={tree.title} subtitle={tree.intro} nextId="gift">
      <div className="tree-stage">
        <ChristmasTree
          ornaments={tree.ornaments}
          onSelect={pick}
          activeId={selected?.id}
          starActive={starOpen}
          onStar={clickStar}
        />
        <div className="tree-panel">
          <AnimatePresence mode="wait">
            {shown ? (
              <motion.div
                key={shown.id || shown.type}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.4 }}
              >
                <span className="ornament-type">{shown.type === 'star' ? 'THE STAR' : shown.type.toUpperCase()}</span>
                <h3 className="ar">{shown.title}</h3>
                <p className="ar">{shown.text}</p>
              </motion.div>
            ) : (
              <motion.p key="empty" className="ar tree-empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                دوس على أي زينة على الشجرة، أو على النجمة اللي فوق.
              </motion.p>
            )}
          </AnimatePresence>
          <span className="tree-count">
            <span className="num">{tree.ornaments.length}</span>
            <span className="ar">زينة · ونجمة واحدة</span>
          </span>
        </div>
      </div>
    </ChapterShell>
  )
}

import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { siteConfig } from '../../config/site.config.js'
import ChapterShell from '../components/ChapterShell.jsx'
import { PUZZLE_IDS, useApp } from '../lib/state.jsx'
import { matchesAnswer } from '../lib/text.js'
import { playSfx } from '../lib/audio.js'

const { mystery } = siteConfig

function StatusPill({ solved }) {
  return (
    <span className={`status-pill ${solved ? 'is-solved' : ''}`}>
      {solved ? '✦ ' + mystery.solvedLabel : mystery.lockedLabel}
    </span>
  )
}

function PuzzleCard({ index, title, solved, open, onToggle, children }) {
  return (
    <motion.article
      className={`puzzle ${solved ? 'is-solved' : ''} ${open ? 'is-open' : ''}`}
      layout
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.5 }}
    >
      <button type="button" className="puzzle-head" onClick={onToggle} aria-expanded={open}>
        <span className="puzzle-index">{String(index).padStart(2, '0')}</span>
        <span className="puzzle-title">{title}</span>
        <StatusPill solved={solved} />
        <span className={`puzzle-chevron ${open ? 'is-open' : ''}`} aria-hidden="true">⌄</span>
      </button>
      <AnimatePresence initial={false}>
        {open ? (
          <motion.div
            key="body"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="puzzle-body-wrap"
          >
            <div className="puzzle-body">{children}</div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </motion.article>
  )
}

function Hint({ text }) {
  const [shown, setShown] = useState(false)
  return (
    <div className="hint-block">
      <button type="button" className="btn btn-tiny" onClick={() => setShown((value) => !value)}>
        {shown ? '—' : mystery.hintButton}
      </button>
      <AnimatePresence>
        {shown ? (
          <motion.p className="hint-text ar" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>
            {text}
          </motion.p>
        ) : null}
      </AnimatePresence>
    </div>
  )
}

function MemoryPuzzle() {
  const { progress, solvePuzzle, toast } = useApp()
  const solved = progress.puzzles.memory
  const [wrongId, setWrongId] = useState(null)
  const data = mystery.memory

  const choose = (option) => {
    if (solved) return
    if (option.id === data.correctId) {
      playSfx('solve', 0.5)
      solvePuzzle('memory')
      setWrongId(null)
      toast(data.success, 'gold')
    } else {
      setWrongId(option.id)
      toast(data.wrong, 'soft')
    }
  }

  return (
    <div>
      <p className="ar puzzle-prompt">{data.prompt}</p>
      <div className="memory-grid">
        {data.options.map((option) => (
          <motion.button
            key={option.id}
            type="button"
            className={`memory-tile ${wrongId === option.id ? 'is-wrong' : ''} ${solved && option.id === data.correctId ? 'is-right' : ''}`}
            onClick={() => choose(option)}
            whileHover={{ y: -3 }}
            animate={wrongId === option.id ? { x: [0, -7, 7, -5, 5, 0] } : { x: 0 }}
            transition={{ duration: 0.45 }}
          >
            <span className="memory-photo">
              <img src={option.photo} alt={option.caption} loading="lazy" />
            </span>
            <span className="memory-caption ar">{option.caption}</span>
          </motion.button>
        ))}
      </div>
      <Hint text={data.hint} />
      {solved ? <p className="solved-note ar">✦ {data.success}</p> : null}
    </div>
  )
}

function DatePuzzle() {
  const { progress, solvePuzzle, toast } = useApp()
  const solved = progress.puzzles.date
  const data = mystery.date
  const [value, setValue] = useState('')

  const submit = (event) => {
    event.preventDefault()
    if (solved) return
    if (matchesAnswer(value, data.acceptedAnswers)) {
      playSfx('solve', 0.5)
      solvePuzzle('date')
      toast(data.success, 'gold')
    } else {
      toast(data.wrong, 'soft')
    }
  }

  return (
    <form onSubmit={submit} className="puzzle-form">
      <p className="ar puzzle-prompt">{data.prompt}</p>
      <p className="clue ar">
        <span className="clue-mark">✦</span> {data.clue}
      </p>
      <div className="input-row">
        <input
          type="text"
          className="text-input"
          value={value}
          onChange={(event) => setValue(event.target.value)}
          placeholder={data.placeholder}
          disabled={solved}
          dir="rtl"
          aria-label={data.prompt}
        />
        <button type="submit" className="btn btn-gold small" disabled={solved || !value.trim()}>
          {mystery.checkButton}
        </button>
      </div>
      <Hint text={data.hint} />
      {solved ? <p className="solved-note ar">✦ {data.success}</p> : null}
    </form>
  )
}

function QuizPuzzle() {
  const { progress, solvePuzzle, setQuizIndex, toast } = useApp()
  const solved = progress.puzzles.quiz
  const data = mystery.quiz
  const index = Math.min(progress.quizIndex || 0, data.questions.length - 1)
  const question = data.questions[index]
  const [reaction, setReaction] = useState(null)

  const answer = (optionIndex) => {
    if (solved) return
    if (optionIndex === question.correctIndex) {
      setReaction(null)
      if (index === data.questions.length - 1) {
        playSfx('solve', 0.5)
        solvePuzzle('quiz')
        toast(data.success, 'gold')
      } else {
        setQuizIndex(index + 1)
        toast('صح. السؤال اللي بعده.', 'soft')
      }
    } else {
      setReaction(question.wrong || mystery.wrongDefault)
      toast(question.wrong || mystery.wrongDefault, 'soft')
    }
  }

  return (
    <div>
      <p className="ar puzzle-prompt">{data.prompt}</p>
      <div className="quiz-progress">
        {data.questions.map((_, i) => (
          <span key={i} className={`quiz-pip ${i < index || solved ? 'is-done' : ''} ${i === index && !solved ? 'is-current' : ''}`} />
        ))}
      </div>
      <AnimatePresence mode="wait">
        <motion.div
          key={solved ? 'done' : index}
          initial={{ opacity: 0, x: 16 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -16 }}
          transition={{ duration: 0.3 }}
        >
          {solved ? (
            <p className="solved-note ar">✦ {data.success}</p>
          ) : (
            <>
              <h4 className="quiz-question ar">{question.q}</h4>
              <div className="quiz-options">
                {question.options.map((option, optionIndex) => (
                  <button key={option} type="button" className="quiz-option ar" onClick={() => answer(optionIndex)}>
                    {option}
                  </button>
                ))}
              </div>
              {reaction ? <p className="quiz-reaction ar">{reaction}</p> : null}
            </>
          )}
        </motion.div>
      </AnimatePresence>
      <Hint text={data.hint} />
    </div>
  )
}

function LettersPuzzle() {
  const { progress, solvePuzzle, toast } = useApp()
  const solved = progress.puzzles.letters
  const data = mystery.letters
  const [value, setValue] = useState('')

  const submit = (event) => {
    event.preventDefault()
    if (solved) return
    if (matchesAnswer(value, data.acceptedAnswers)) {
      playSfx('solve', 0.5)
      solvePuzzle('letters')
      toast(data.success, 'gold')
    } else {
      toast(data.wrong, 'soft')
    }
  }

  return (
    <form onSubmit={submit} className="puzzle-form">
      <p className="ar puzzle-prompt">{data.prompt}</p>
      <div className="letter-slots" aria-label={data.collectedLabel}>
        {data.items.map((item) => {
          const found = progress.letters.includes(item.id)
          return (
            <span key={item.id} className={`letter-slot ${found ? 'is-found' : ''}`} title={found ? item.char : 'لسه مش لاقيه'}>
              {found ? item.char : '•'}
            </span>
          )
        })}
      </div>
      <p className="slots-count">
        <span className="ar">{data.collectedLabel}</span> <span className="num">{progress.letters.length} / {data.items.length}</span>
      </p>
      <div className="input-row">
        <input
          type="text"
          className="text-input"
          value={value}
          onChange={(event) => setValue(event.target.value)}
          placeholder={data.placeholder}
          disabled={solved}
          dir="rtl"
          aria-label={data.prompt}
        />
        <button type="submit" className="btn btn-gold small" disabled={solved || !value.trim()}>
          {mystery.checkButton}
        </button>
      </div>
      <Hint text={data.hint} />
      <ul className="letter-where">
        {data.items.map((item) => (
          <li key={item.id} className={progress.letters.includes(item.id) ? 'is-found' : ''}>
            <span className="where-char">{progress.letters.includes(item.id) ? item.char : '?'}</span>
            <span className="ar">{item.where}</span>
          </li>
        ))}
      </ul>
      {solved ? <p className="solved-note ar">✦ {data.success}</p> : null}
    </form>
  )
}

function FinalPuzzle() {
  const { progress, solvePuzzle, toast, setChapter } = useApp()
  const solved = progress.puzzles.final
  const data = mystery.final
  const [value, setValue] = useState('')

  const submit = (event) => {
    event.preventDefault()
    if (solved) return
    if (matchesAnswer(value, data.acceptedAnswers)) {
      playSfx('gift', 0.5)
      solvePuzzle('final')
      toast(data.success, 'gold')
    } else {
      toast(data.wrong, 'soft')
    }
  }

  return (
    <form onSubmit={submit} className="puzzle-form">
      <p className="ar puzzle-prompt">{data.prompt}</p>
      <div className="input-row">
        <input
          type="text"
          className="text-input"
          value={value}
          onChange={(event) => setValue(event.target.value)}
          placeholder={data.placeholder}
          disabled={solved}
          dir="rtl"
          aria-label={data.prompt}
        />
        <button type="submit" className="btn btn-gold small" disabled={solved || !value.trim()}>
          {mystery.checkButton}
        </button>
      </div>
      <Hint text={data.hint} />
      {solved ? (
        <div className="solved-note ar">
          <p>✦ {data.success}</p>
          <button type="button" className="btn btn-gold small" onClick={() => setChapter('gift')}>
            اروح للهدية →
          </button>
        </div>
      ) : null}
    </form>
  )
}

export default function Mystery() {
  const { progress, solvedCount, allSolved } = useApp()
  const [open, setOpen] = useState(() => PUZZLE_IDS.find((id) => !progress.puzzles[id]) || 'memory')

  const toggle = (id) => setOpen((current) => (current === id ? null : id))

  return (
    <ChapterShell eyebrow="CHAPTER TWO" title={mystery.title} subtitle={mystery.intro} nextId="gallery">
      <div className="mystery-progress">
        <div className="progress-track">
          <motion.span
            className="progress-fill"
            initial={{ width: 0 }}
            animate={{ width: `${(solvedCount / PUZZLE_IDS.length) * 100}%` }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          />
        </div>
        <span className="progress-label">
          <span className="ar">{mystery.progressLabel}</span>
          <span className="num">{solvedCount} / {PUZZLE_IDS.length}</span>
        </span>
      </div>

      <div className="puzzles">
        <PuzzleCard index={1} title={mystery.memory.title} solved={progress.puzzles.memory} open={open === 'memory'} onToggle={() => toggle('memory')}>
          <MemoryPuzzle />
        </PuzzleCard>
        <PuzzleCard index={2} title={mystery.date.title} solved={progress.puzzles.date} open={open === 'date'} onToggle={() => toggle('date')}>
          <DatePuzzle />
        </PuzzleCard>
        <PuzzleCard index={3} title={mystery.quiz.title} solved={progress.puzzles.quiz} open={open === 'quiz'} onToggle={() => toggle('quiz')}>
          <QuizPuzzle />
        </PuzzleCard>
        <PuzzleCard index={4} title={mystery.letters.title} solved={progress.puzzles.letters} open={open === 'letters'} onToggle={() => toggle('letters')}>
          <LettersPuzzle />
        </PuzzleCard>
        <PuzzleCard index={5} title={mystery.final.title} solved={progress.puzzles.final} open={open === 'final'} onToggle={() => toggle('final')}>
          <FinalPuzzle />
        </PuzzleCard>
      </div>

      <AnimatePresence>
        {allSolved ? (
          <motion.div className="all-solved" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
            <span className="eyebrow">ALL FIVE FOUND</span>
            <p className="ar">{mystery.allSolved}</p>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </ChapterShell>
  )
}

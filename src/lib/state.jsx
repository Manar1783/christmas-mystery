import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { siteConfig } from '../../config/site.config.js'

const STORAGE_KEY = 'christmas-mystery-progress-v1'

export const PUZZLE_IDS = ['memory', 'date', 'quiz', 'letters', 'final']

const defaultProgress = {
  puzzles: { memory: false, date: false, quiz: false, letters: false, final: false },
  letters: [],
  quizIndex: 0,
  giftOpened: false,
  eggs: { heartClicks: 0, courtClicks: 0, emergencyPresses: 0, starFound: false, giftPokes: 0 },
}

function loadProgress() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return defaultProgress
    const parsed = JSON.parse(raw)
    return {
      ...defaultProgress,
      ...parsed,
      puzzles: { ...defaultProgress.puzzles, ...(parsed.puzzles || {}) },
      eggs: { ...defaultProgress.eggs, ...(parsed.eggs || {}) },
      letters: Array.isArray(parsed.letters) ? parsed.letters : [],
    }
  } catch {
    return defaultProgress
  }
}

const AppContext = createContext(null)

export function AppProvider({ children }) {
  const [progress, setProgress] = useState(loadProgress)
  const [chapter, setChapter] = useState('welcome')
  const [toasts, setToasts] = useState([])
  const timers = useRef([])

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress))
    } catch {
      /* private mode: progress just will not persist */
    }
  }, [progress])

  useEffect(() => () => timers.current.forEach((t) => clearTimeout(t)), [])

  const toast = useCallback((text, tone = 'gold') => {
    const id = `t${Date.now()}${Math.random().toString(36).slice(2, 6)}`
    setToasts((current) => [...current.slice(-2), { id, text, tone }])
    const timer = setTimeout(() => {
      setToasts((current) => current.filter((item) => item.id !== id))
    }, 5600)
    timers.current.push(timer)
  }, [])

  const dismissToast = useCallback((id) => {
    setToasts((current) => current.filter((item) => item.id !== id))
  }, [])

  const solvePuzzle = useCallback((id) => {
    setProgress((current) => {
      if (current.puzzles[id]) return current
      return { ...current, puzzles: { ...current.puzzles, [id]: true } }
    })
  }, [])

  const setQuizIndex = useCallback((index) => {
    setProgress((current) => ({ ...current, quizIndex: index }))
  }, [])

  const addLetter = useCallback(
    (letterId) => {
      setProgress((current) => {
        if (current.letters.includes(letterId)) return current
        const item = siteConfig.mystery.letters.items.find((entry) => entry.id === letterId)
        const next = { ...current, letters: [...current.letters, letterId] }
        if (item) {
          setTimeout(() => {
            toast(`${siteConfig.mystery.letters.foundToast} «${item.char}» — ${next.letters.length} / ${siteConfig.mystery.letters.items.length}`, 'gold')
          }, 60)
        }
        return next
      })
    },
    [toast]
  )

  const setEgg = useCallback((key, updater) => {
    setProgress((current) => {
      const previous = current.eggs[key]
      const value = typeof updater === 'function' ? updater(previous) : updater
      return { ...current, eggs: { ...current.eggs, [key]: value } }
    })
  }, [])

  const openGift = useCallback(() => {
    setProgress((current) => ({ ...current, giftOpened: true }))
  }, [])

  const resetAll = useCallback(() => {
    setProgress({ ...defaultProgress, puzzles: { ...defaultProgress.puzzles }, eggs: { ...defaultProgress.eggs }, letters: [] })
    setChapter('welcome')
    toast('رجعنا من الأول. عالم جديد، نفس الحب.', 'gold')
  }, [toast])

  const solvedCount = useMemo(
    () => PUZZLE_IDS.filter((id) => progress.puzzles[id]).length,
    [progress.puzzles]
  )
  const allSolved = solvedCount === PUZZLE_IDS.length

  const value = useMemo(
    () => ({
      progress,
      chapter,
      setChapter,
      toasts,
      toast,
      dismissToast,
      solvePuzzle,
      setQuizIndex,
      addLetter,
      setEgg,
      openGift,
      resetAll,
      solvedCount,
      allSolved,
    }),
    [progress, chapter, toasts, toast, dismissToast, solvePuzzle, setQuizIndex, addLetter, setEgg, openGift, resetAll, solvedCount, allSolved]
  )

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used inside AppProvider')
  return ctx
}

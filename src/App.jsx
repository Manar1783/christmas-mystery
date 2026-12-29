import { useEffect } from 'react'
import { AnimatePresence } from 'framer-motion'
import { AppProvider, useApp } from './lib/state.jsx'
import { siteConfig } from '../config/site.config.js'
import Snowfall from './components/Snowfall.jsx'
import ChapterNav from './components/ChapterNav.jsx'
import MusicPlayer from './components/MusicPlayer.jsx'
import Toasts from './components/Toasts.jsx'
import HiddenLetter from './components/HiddenLetter.jsx'
import SecretWord from './components/SecretWord.jsx'
import Welcome from './chapters/Welcome.jsx'
import Mystery from './chapters/Mystery.jsx'
import Gallery from './chapters/Gallery.jsx'
import LoveLetter from './chapters/LoveLetter.jsx'
import FunnyZone from './chapters/FunnyZone.jsx'
import LoveCards from './chapters/LoveCards.jsx'
import WishTree from './chapters/WishTree.jsx'
import FinalGift from './chapters/FinalGift.jsx'

const CHAPTERS = {
  welcome: Welcome,
  mystery: Mystery,
  gallery: Gallery,
  letter: LoveLetter,
  funny: FunnyZone,
  cards: LoveCards,
  tree: WishTree,
  gift: FinalGift,
}

function Shell() {
  const { chapter, setChapter } = useApp()
  const Chapter = CHAPTERS[chapter] || Welcome

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [chapter])

  return (
    <div className="app">
      <Snowfall />
      <span className="vignette" aria-hidden="true" />

      <header className="topbar">
        <button type="button" className="brand" onClick={() => setChapter('welcome')}>
          <span className="brand-mark" aria-hidden="true">✦</span>
          <span className="brand-text">
            <b>{siteConfig.meta.siteTitle}</b>
            <i>{siteConfig.meta.siteSubtitle}</i>
          </span>
        </button>
        <span className="topbar-note ar">لأحمد، وبس</span>
      </header>

      <ChapterNav />

      <main className="stage">
        <AnimatePresence mode="wait">
          <Chapter key={chapter} />
        </AnimatePresence>
      </main>

      <footer className="site-footer">
        <span className="footer-line ar">{siteConfig.easterEggs.footerNote}</span>
        <HiddenLetter id="l1" className="footer-letter" label="حرف مخفي في آخر الصفحة" />
      </footer>

      <MusicPlayer />
      <Toasts />
      <SecretWord />
    </div>
  )
}

export default function App() {
  return (
    <AppProvider>
      <Shell />
    </AppProvider>
  )
}

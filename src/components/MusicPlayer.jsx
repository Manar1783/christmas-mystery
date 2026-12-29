import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { siteConfig } from '../../config/site.config.js'

export default function MusicPlayer() {
  const audioRef = useRef(null)
  const [playing, setPlaying] = useState(false)
  const [open, setOpen] = useState(false)
  const [volume, setVolume] = useState(0.45)
  const [unavailable, setUnavailable] = useState(false)

  useEffect(() => {
    const audio = audioRef.current
    if (audio) audio.volume = volume
  }, [volume])

  const toggle = async () => {
    const audio = audioRef.current
    if (!audio || unavailable) return
    try {
      if (playing) {
        audio.pause()
        setPlaying(false)
      } else {
        await audio.play()
        setPlaying(true)
        setOpen(true)
      }
    } catch {
      setUnavailable(true)
      setPlaying(false)
    }
  }

  return (
    <div className={`music ${open ? 'is-open' : ''}`}>
      <audio
        ref={audioRef}
        src={siteConfig.music.src}
        loop
        preload="none"
        onError={() => setUnavailable(true)}
        onPause={() => setPlaying(false)}
        onPlay={() => setPlaying(true)}
      />
      <button
        type="button"
        className={`music-btn ${playing ? 'is-playing' : ''}`}
        onClick={toggle}
        onMouseEnter={() => setOpen(true)}
        aria-label={playing ? 'إيقاف الموسيقى' : 'تشغيل الموسيقى'}
        title={unavailable ? 'ضيفي ملف الموسيقى في public/media/audio/music.mp3' : siteConfig.music.title}
      >
        <span className="music-icon" aria-hidden="true">
          {playing ? (
            <svg viewBox="0 0 24 24" width="18" height="18"><rect x="7" y="5" width="3.4" height="14" rx="1.2" fill="currentColor" /><rect x="13.6" y="5" width="3.4" height="14" rx="1.2" fill="currentColor" /></svg>
          ) : (
            <svg viewBox="0 0 24 24" width="18" height="18"><path d="M9 18.5a2.5 2.5 0 1 1-1.8-2.4V6.2l9.6-2v9.7a2.5 2.5 0 1 1-1.8-2.4V7.9L9 9.1z" fill="currentColor" /></svg>
          )}
        </span>
        <span className="music-label">
          {unavailable ? 'مفيش موسيقى' : playing ? 'الموسيقى شغالة' : 'شغّل الموسيقى'}
        </span>
      </button>
      <AnimatePresence>
        {open && !unavailable && (
          <motion.div
            className="music-panel"
            initial={{ opacity: 0, y: 10, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.96 }}
            transition={{ duration: 0.25 }}
            onMouseLeave={() => setOpen(false)}
          >
            <span className="music-title ar">{siteConfig.music.title}</span>
            <input
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={volume}
              onChange={(event) => setVolume(Number(event.target.value))}
              aria-label="الصوت"
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

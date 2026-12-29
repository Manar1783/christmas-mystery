import { siteConfig } from '../../config/site.config.js'

const cache = new Map()

function getElement(src) {
  if (!src) return null
  if (cache.has(src)) return cache.get(src)
  const audio = new Audio(src)
  audio.preload = 'auto'
  cache.set(src, audio)
  return audio
}

/** Play a short sound effect. Fails silently when the file is missing or the
 *  browser blocks audio — the experience must never break because of sound. */
export function playSfx(name, volume = 0.5) {
  const src = siteConfig.sound?.[name]
  if (!src) return
  try {
    const audio = getElement(src)
    if (!audio) return
    audio.volume = volume
    audio.currentTime = 0
    const played = audio.play()
    if (played && typeof played.catch === 'function') played.catch(() => {})
  } catch {
    /* ignore */
  }
}

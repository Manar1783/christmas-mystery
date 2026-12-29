import { useEffect, useRef } from 'react'

/** Gentle snowfall on a full-screen canvas. Stops when the user prefers
 *  reduced motion (a still, faint starfield is drawn instead). */
export default function Snowfall({ density = 1 }) {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let width = 0
    let height = 0
    let flakes = []
    let raf = 0

    const build = () => {
      width = canvas.clientWidth
      height = canvas.clientHeight
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.floor(width * dpr)
      canvas.height = Math.floor(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      const count = Math.round(Math.min(150, Math.max(35, (width * height) / 16000)) * density)
      flakes = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * 1.9 + 0.6,
        speed: Math.random() * 0.35 + 0.12,
        drift: (Math.random() - 0.5) * 0.28,
        alpha: Math.random() * 0.5 + 0.25,
        phase: Math.random() * Math.PI * 2,
      }))
    }

    const draw = () => {
      ctx.clearRect(0, 0, width, height)
      for (const flake of flakes) {
        if (!reduce) {
          flake.y += flake.speed
          flake.phase += 0.008
          flake.x += flake.drift + Math.sin(flake.phase) * 0.25
          if (flake.y > height + 4) {
            flake.y = -4
            flake.x = Math.random() * width
          }
          if (flake.x > width + 6) flake.x = -6
          if (flake.x < -6) flake.x = width + 6
        }
        ctx.beginPath()
        ctx.fillStyle = `rgba(255, 248, 235, ${flake.alpha})`
        ctx.arc(flake.x, flake.y, flake.r, 0, Math.PI * 2)
        ctx.fill()
      }
      if (!reduce) raf = window.requestAnimationFrame(draw)
    }

    build()
    draw()
    const onResize = () => {
      build()
      if (reduce) draw()
    }
    window.addEventListener('resize', onResize)
    return () => {
      window.removeEventListener('resize', onResize)
      window.cancelAnimationFrame(raf)
    }
  }, [density])

  return <canvas ref={canvasRef} className="snowfall" aria-hidden="true" />
}

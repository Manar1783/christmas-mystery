import { useEffect, useRef } from 'react'

/** Slow, sparse golden motes. Used behind big moments (gift, finale). */
export default function GoldParticles({ active = true, count = 40 }) {
  const ref = useRef(null)

  useEffect(() => {
    if (!active) return
    const canvas = ref.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let width = 0
    let height = 0
    let dots = []
    let raf = 0

    const build = () => {
      width = canvas.clientWidth
      height = canvas.clientHeight
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.floor(width * dpr)
      canvas.height = Math.floor(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      dots = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * 1.6 + 0.5,
        vy: -(Math.random() * 0.22 + 0.06),
        vx: (Math.random() - 0.5) * 0.12,
        alpha: Math.random() * 0.5 + 0.2,
        phase: Math.random() * Math.PI * 2,
      }))
    }

    const draw = () => {
      ctx.clearRect(0, 0, width, height)
      for (const dot of dots) {
        dot.phase += 0.02
        dot.y += dot.vy
        dot.x += dot.vx
        if (dot.y < -8) {
          dot.y = height + 8
          dot.x = Math.random() * width
        }
        const twinkle = 0.6 + Math.sin(dot.phase) * 0.4
        ctx.beginPath()
        ctx.fillStyle = `rgba(230, 200, 138, ${dot.alpha * twinkle})`
        ctx.arc(dot.x, dot.y, dot.r, 0, Math.PI * 2)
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
  }, [active, count])

  return <canvas ref={ref} className="gold-particles" aria-hidden="true" />
}

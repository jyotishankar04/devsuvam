import { useEffect, useRef } from "react"

const RULER_SIZE = 18
const BOX_PAD = 5
const TARGET_SELECTOR = "a, button, h1, .identity img, [data-inspect]"
const FONT = "500 9px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace"

export function ViewportRuler() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext("2d")
    if (!canvas || !ctx) return undefined

    const isTouch = window.matchMedia?.("(hover: none)").matches ?? false
    if (isTouch) return undefined

    const state = {
      x: -1,
      y: -1,
      inside: false,
      target: null as Element | null,
      box: { x: 0, y: 0, w: 0, h: 0, rawW: 0, rawH: 0, alpha: 0 },
    }
    const size = { w: 0, h: 0, dpr: 1 }
    let raf = 0
    let last = 0
    let alive = true
    let resizePending = false

    const applyResize = () => {
      size.dpr = Math.min(window.devicePixelRatio || 1, 2)
      size.w = window.innerWidth
      size.h = window.innerHeight
      canvas.width = Math.max(1, Math.round(size.w * size.dpr))
      canvas.height = Math.max(1, Math.round(size.h * size.dpr))
    }

    const draw = () => {
      if (size.w < 768) {
        ctx.setTransform(size.dpr, 0, 0, size.dpr, 0, 0)
        ctx.clearRect(0, 0, size.w, size.h)
        return
      }

      const dark = document.documentElement.classList.contains("dark")
      const accent = dark ? "#ffb547" : "#a2610c"
      const accentRgb = dark ? "255, 181, 71" : "162, 97, 12"
      const accentSoft = dark ? "255, 206, 128" : "196, 125, 32"
      const pillText = dark ? "#0a0a0a" : "#ffffff"
      const bg = dark ? "rgba(18, 18, 20, 0.86)" : "rgba(248, 248, 248, 0.88)"
      const rule = dark ? "rgba(255, 255, 255, 0.08)" : "rgba(0, 0, 0, 0.08)"
      const tick = dark ? "rgba(255, 255, 255, 0.24)" : "rgba(0, 0, 0, 0.26)"
      const labelColor = dark ? "rgba(255, 255, 255, 0.42)" : "rgba(0, 0, 0, 0.45)"

      ctx.setTransform(size.dpr, 0, 0, size.dpr, 0, 0)
      ctx.clearRect(0, 0, size.w, size.h)

      // Ruler backgrounds
      ctx.fillStyle = bg
      ctx.fillRect(0, 0, size.w, RULER_SIZE)
      ctx.fillRect(0, RULER_SIZE, RULER_SIZE, size.h - RULER_SIZE)

      // Ruler borders
      ctx.fillStyle = rule
      ctx.fillRect(0, RULER_SIZE - 0.5, size.w, 1)
      ctx.fillRect(RULER_SIZE - 0.5, RULER_SIZE, 1, size.h - RULER_SIZE)

      // Highlighted target span or cursor tick on rulers
      if (state.inside) {
        if (state.box.alpha > 0.05) {
          const { x, y, w, h, alpha } = state.box
          ctx.fillStyle = `rgba(${accentRgb}, ${0.22 * alpha})`
          ctx.fillRect(Math.max(RULER_SIZE, x), 0, Math.max(0, w), RULER_SIZE)
          ctx.fillRect(0, Math.max(RULER_SIZE, y), RULER_SIZE, Math.max(0, h))
          ctx.fillStyle = `rgba(${accentRgb}, ${0.95 * alpha})`
          ctx.fillRect(Math.max(RULER_SIZE, x), RULER_SIZE - 2, Math.max(0, w), 2)
          ctx.fillRect(RULER_SIZE - 2, Math.max(RULER_SIZE, y), 2, Math.max(0, h))
        } else {
          ctx.fillStyle = accent
          ctx.fillRect(Math.round(state.x) - 0.5, RULER_SIZE - 6, 1.5, 6)
          ctx.fillRect(RULER_SIZE - 6, Math.round(state.y) - 0.5, 6, 1.5)
        }
      }

      // Top ruler ticks & labels
      ctx.font = FONT
      ctx.textBaseline = "top"
      ctx.textAlign = "left"
      for (let x = RULER_SIZE; x < size.w; x += 20) {
        const val = x - RULER_SIZE
        const major = val % 100 === 0
        ctx.fillStyle = tick
        ctx.fillRect(x + 0.5, major ? RULER_SIZE - 7 : RULER_SIZE - 4, 1, major ? 7 : 4)
        if (major) {
          ctx.fillStyle = labelColor
          ctx.fillText(String(val), x + 3, 2)
        }
      }

      // Left ruler ticks & labels
      for (let y = RULER_SIZE; y < size.h; y += 20) {
        const val = y - RULER_SIZE
        const major = val % 100 === 0
        ctx.fillStyle = tick
        ctx.fillRect(major ? RULER_SIZE - 7 : RULER_SIZE - 4, y + 0.5, major ? 7 : 4, 1)
        if (major && val > 0) {
          ctx.save()
          ctx.translate(2, y + 3)
          ctx.fillStyle = labelColor
          ctx.fillText(String(val), 0, 0)
          ctx.restore()
        }
      }

      // Target selection box + glow scratch effect + dimension pill
      if (state.box.alpha > 0.01) {
        const { x, y, w, h, rawW, rawH, alpha } = state.box
        const rx = Math.round(x) + 0.5
        const ry = Math.round(y) + 0.5
        const rw = Math.round(w)
        const rh = Math.round(h)

        ctx.save()
        ctx.beginPath()
        ctx.rect(RULER_SIZE, RULER_SIZE, size.w - RULER_SIZE, size.h - RULER_SIZE)
        ctx.clip()
        ctx.globalAlpha = alpha

        // Subtle primary gold glow + sketchy scratchy double-stroke border
        ctx.shadowColor = `rgba(${accentRgb}, 0.65)`
        ctx.shadowBlur = 10
        ctx.strokeStyle = `rgba(${accentRgb}, 0.85)`
        ctx.lineWidth = 1
        ctx.setLineDash([4, 2, 10, 2])
        ctx.strokeRect(rx, ry, rw, rh)

        ctx.shadowBlur = 4
        ctx.strokeStyle = `rgba(${accentSoft}, 0.55)`
        ctx.setLineDash([7, 3, 3, 3])
        ctx.strokeRect(rx - 1, ry + 0.5, rw + 1.5, rh - 1)

        // Crisp corner ticks
        ctx.shadowBlur = 0
        ctx.setLineDash([])
        ctx.strokeStyle = accent
        ctx.lineWidth = 1.5
        const c = 5
        ctx.beginPath()
        ctx.moveTo(rx, ry + c); ctx.lineTo(rx, ry); ctx.lineTo(rx + c, ry)
        ctx.moveTo(rx + rw - c, ry); ctx.lineTo(rx + rw, ry); ctx.lineTo(rx + rw, ry + c)
        ctx.moveTo(rx + rw, ry + rh - c); ctx.lineTo(rx + rw, ry + rh); ctx.lineTo(rx + rw - c, ry + rh)
        ctx.moveTo(rx + c, ry + rh); ctx.lineTo(rx, ry + rh); ctx.lineTo(rx, ry + rh - c)
        ctx.stroke()

        const label = `${Math.round(rawW)} × ${Math.round(rawH)}`
        ctx.font = FONT
        const tw = ctx.measureText(label).width + 10
        const th = 16
        const nearTopBar = Boolean(state.target?.closest(".toolbar")) || y < RULER_SIZE + th + 12
        let lx = Math.min(size.w - tw - 6, Math.max(RULER_SIZE + 4, x))
        let ly = y + h + th + 6 < size.h ? y + h + 4 : Math.max(RULER_SIZE + 4, y - th - 4)
        if (nearTopBar) {
          lx = x - tw - 6 >= RULER_SIZE + 4 ? x - tw - 6 : Math.min(size.w - tw - 6, x + w + 6)
          ly = Math.max(RULER_SIZE + 4, y + h / 2 - th / 2)
        }

        ctx.fillStyle = accent
        ctx.beginPath()
        ctx.roundRect(lx, ly, tw, th, 4)
        ctx.fill()
        ctx.fillStyle = pillText
        ctx.textBaseline = "middle"
        ctx.textAlign = "center"
        ctx.fillText(label, lx + tw / 2, ly + th / 2 + 0.5)
        ctx.restore()
      }

      // Bottom-left cursor x · y readout
      if (state.inside) {
        const coord = `x ${Math.max(0, Math.round(state.x - RULER_SIZE))} · y ${Math.max(0, Math.round(state.y - RULER_SIZE))}`
        ctx.font = FONT
        ctx.fillStyle = labelColor
        ctx.textBaseline = "bottom"
        ctx.textAlign = "left"
        ctx.fillText(coord, RULER_SIZE + 10, size.h - 8)
      }
    }

    const tick = (now: number) => {
      raf = 0
      if (resizePending) {
        resizePending = false
        applyResize()
      }
      if (!alive) return
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000))
      last = now

      const target = state.inside ? state.target : null
      const wanted = target ? 1 : 0
      const snap = 1 - Math.exp(-dt / 0.08)

      if (target) {
        const rect = target.getBoundingClientRect()
        state.box.x += (rect.left - BOX_PAD - state.box.x) * snap
        state.box.y += (rect.top - BOX_PAD - state.box.y) * snap
        state.box.w += (rect.width + BOX_PAD * 2 - state.box.w) * snap
        state.box.h += (rect.height + BOX_PAD * 2 - state.box.h) * snap
        state.box.rawW = rect.width
        state.box.rawH = rect.height
      }

      state.box.alpha += (wanted - state.box.alpha) * snap
      if (Math.abs(wanted - state.box.alpha) < 0.005) state.box.alpha = wanted

      draw()

      if (state.box.alpha !== wanted || target) {
        raf = requestAnimationFrame(tick)
      }
    }

    const wake = () => {
      if (raf || !alive) return
      last = performance.now()
      raf = requestAnimationFrame(tick)
    }

    const resize = () => {
      resizePending = true
      wake()
    }

    const onMove = (event: PointerEvent) => {
      if (event.pointerType === "touch") return
      state.x = event.clientX
      state.y = event.clientY
      state.inside = true
      const next = event.target instanceof Element ? event.target.closest(TARGET_SELECTOR) : null
      if (next && next !== state.target && state.box.alpha < 0.05) {
        const rect = next.getBoundingClientRect()
        state.box.x = rect.left - BOX_PAD
        state.box.y = rect.top - BOX_PAD
        state.box.w = rect.width + BOX_PAD * 2
        state.box.h = rect.height + BOX_PAD * 2
        state.box.rawW = rect.width
        state.box.rawH = rect.height
      }
      state.target = next
      wake()
    }

    const onLeave = (event: PointerEvent) => {
      if (!event.relatedTarget) {
        state.inside = false
        state.target = null
        wake()
      }
    }

    const onScroll = () => {
      if (!state.inside) return
      state.target = document.elementFromPoint(state.x, state.y)?.closest(TARGET_SELECTOR) ?? null
      wake()
    }

    applyResize()
    draw()
    window.addEventListener("resize", resize)
    window.addEventListener("pointermove", onMove, { passive: true })
    document.addEventListener("pointerout", onLeave)
    window.addEventListener("scroll", onScroll, { capture: true, passive: true })

    return () => {
      alive = false
      cancelAnimationFrame(raf)
      window.removeEventListener("resize", resize)
      window.removeEventListener("pointermove", onMove)
      document.removeEventListener("pointerout", onLeave)
      window.removeEventListener("scroll", onScroll, { capture: true })
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-40 hidden h-full w-full md:block"
    />
  )
}

// reactbits.dev/components/lanyard (spring-physics 3D-perspective badge)

import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react"
import { useRef, useState } from "react"
import { USER } from "@/data"

export function Lanyard() {
  const reduce = useReducedMotion() ?? false
  const [flipped, setFlipped] = useState(false)
  const dragDist = useRef(0)

  const x = useMotionValue(0)
  const y = useMotionValue(0)

  const springX = useSpring(x, { stiffness: 220, damping: 16, mass: 0.7 })
  const springY = useSpring(y, { stiffness: 220, damping: 16, mass: 0.7 })

  const tiltZ = useTransform(springX, [-120, 0, 120], [16, 0, -16])
  const tiltX = useTransform(springY, [-100, 0, 100], [-14, 0, 14])
  const strapPath = useTransform([springX, springY], ([lx, ly]: number[]) => {
    const endX = 110 + lx * 0.85
    const endY = 58 + ly * 0.65
    const ctrlX = 110 + lx * 0.35
    const ctrlY = Math.max(20, endY * 0.52)
    return `M 110 0 Q ${ctrlX} ${ctrlY} ${endX} ${endY}`
  })

  return (
    <div className="relative flex w-full max-w-[230px] flex-col items-center select-none" data-inspect="">
      {/* Dynamic woven strap */}
      <svg
        width="220"
        height="64"
        viewBox="0 0 220 64"
        className="pointer-events-none overflow-visible"
        aria-hidden="true"
      >
        <circle cx="110" cy="4" r="3.5" fill="var(--gold)" />
        <motion.path
          d={strapPath}
          fill="none"
          stroke="var(--border)"
          strokeWidth="12"
          strokeLinecap="round"
        />
        <motion.path
          d={strapPath}
          fill="none"
          stroke="var(--gold)"
          strokeWidth="1.5"
          strokeDasharray="4 4"
          strokeOpacity="0.65"
        />
      </svg>

      {/* Draggable & flippable 3D badge */}
      <motion.div
        drag={!reduce}
        dragConstraints={{ left: -90, right: 90, top: -30, bottom: 70 }}
        dragElastic={0.45}
        dragSnapToOrigin
        onDragStart={() => {
          dragDist.current = 0
        }}
        onDrag={(_, info) => {
          dragDist.current = Math.hypot(info.offset.x, info.offset.y)
          x.set(info.offset.x)
          y.set(info.offset.y)
        }}
        onDragEnd={() => {
          x.set(0)
          y.set(0)
        }}
        onClick={() => {
          if (dragDist.current > 6) return
          setFlipped(prev => !prev)
        }}
        style={{
          rotateZ: reduce ? 0 : tiltZ,
          rotateX: reduce ? 0 : tiltX,
          perspective: 900,
          cursor: reduce ? "pointer" : "grab",
        }}
        whileDrag={{ cursor: "grabbing", scale: 1.03 }}
        className="-mt-2 w-[212px]"
        role="button"
        tabIndex={0}
        aria-label="Developer ID badge — drag to swing, click to flip"
        onKeyDown={event => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault()
            setFlipped(prev => !prev)
          }
        }}
      >
        {/* Metal clip */}
        <div className="mx-auto mb-1 h-3 w-8 rounded-t-md border border-[var(--border)] bg-[var(--muted)]" />

        <motion.div
          animate={{ rotateY: flipped ? 180 : 0 }}
          transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 260, damping: 24 }}
          style={{ transformStyle: "preserve-3d" }}
          className="relative h-[268px] w-full"
        >
          {/* Front face */}
          <div
            style={{ backfaceVisibility: "hidden" }}
            className="absolute inset-0 flex flex-col justify-between overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4 shadow-xl"
          >
            <div className="flex items-center justify-between text-[10px] font-mono text-[var(--quiet)]">
              <span className="font-semibold text-[var(--gold)]">P99 · ID</span>
              <span>2026</span>
            </div>

            <div className="my-2 flex flex-col items-center text-center">
              <img
                src="/about.webp"
                alt={USER.displayName}
                draggable={false}
                onError={event => {
                  event.currentTarget.src = USER.avatar
                }}
                className="size-24 rounded-xl border border-[var(--rule)] object-cover object-top"
              />
              <strong className="mt-3 text-sm font-semibold text-[var(--ink)]">
                {USER.displayName}
              </strong>
              <span className="mt-0.5 text-[11px] text-[var(--quiet)]">
                {USER.title}
              </span>
            </div>

            <div className="flex items-center justify-between border-t border-dashed border-[var(--rule)] pt-2.5 text-[10px] font-mono text-[var(--quiet)]">
              <span>{USER.location}</span>
              <span className="text-[var(--gold)]">Flip ↻</span>
            </div>
          </div>

          {/* Back face */}
          <div
            style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)" }}
            className="absolute inset-0 flex flex-col justify-between overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-xl"
          >
            <div className="flex items-center justify-between text-[10px] font-mono text-[var(--quiet)]">
              <span>jyotishankar.</span>
              <span className="text-[var(--gold)]">ACTIVE</span>
            </div>

            <div className="space-y-2.5 text-left">
              <div>
                <p className="text-[10px] font-mono uppercase tracking-wider text-[var(--quiet)]">Building</p>
                <p className="text-xs font-medium text-[var(--ink)]">Savedly · P99 Engineering</p>
              </div>
              <div>
                <p className="text-[10px] font-mono uppercase tracking-wider text-[var(--quiet)]">Core Stack</p>
                <p className="text-xs leading-relaxed text-[var(--quiet)]">
                  TypeScript, Next.js, Express, PostgreSQL, pgvector, Redis, LangGraph
                </p>
              </div>
              <div>
                <p className="text-[10px] font-mono uppercase tracking-wider text-[var(--quiet)]">Education</p>
                <p className="text-xs text-[var(--ink)]">MCA · KIIT University</p>
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-dashed border-[var(--rule)] pt-2.5 text-[10px] font-mono text-[var(--quiet)]">
              <span className="truncate">{USER.email}</span>
              <span className="text-[var(--gold)]">↻</span>
            </div>
          </div>
        </motion.div>
      </motion.div>
      <p className="mt-2.5 text-center text-[11px] text-[var(--quiet)]">
        Drag to swing · Click to flip
      </p>
    </div>
  )
}

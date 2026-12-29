import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { useEffect, useState } from "react"
import { DecryptedText } from "@/components/motion/decrypted-text"
import { USER } from "@/data"

export function LoadingScreen() {
  const reduce = useReducedMotion() ?? false
  const [visible, setVisible] = useState(() => !reduce)

  useEffect(() => {
    if (reduce) {
      setVisible(false)
      return
    }
    const timer = window.setTimeout(() => setVisible(false), 1050)
    return () => window.clearTimeout(timer)
  }, [reduce])

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          role="status"
          aria-label="Loading portfolio"
          onClick={() => setVisible(false)}
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-50 grid cursor-pointer place-items-center bg-[var(--background)] px-6"
        >
          <div className="flex flex-col items-center gap-4 text-center">
            <motion.span
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              style={{ fontFamily: '"Geist Pixel Variable", var(--font-mono)' }}
              className="text-3xl tracking-tight text-[var(--ink)] sm:text-4xl"
            >
              jyotishankar<span className="text-[var(--gold)]">.</span>
            </motion.span>
            <p className="text-xs text-[var(--quiet)]">
              <DecryptedText text={USER.title} speed={26} maxIterations={12} />
            </p>
            <div className="mt-1 h-[2px] w-44 overflow-hidden rounded-full bg-[var(--rule)]">
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
                className="h-full origin-left bg-[var(--gold)]"
              />
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

// reactbits.dev/text-animations/decrypted-text

import { useReducedMotion } from "motion/react"
import { useEffect, useState } from "react"
import { cn } from "@/lib/utils"

const DEFAULT_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%&*"

export function DecryptedText({
  text,
  speed = 32,
  maxIterations = 10,
  characters = DEFAULT_CHARS,
  className,
}: {
  text: string
  speed?: number
  maxIterations?: number
  characters?: string
  className?: string
}) {
  const reduce = useReducedMotion() ?? false
  const [display, setDisplay] = useState(text)

  useEffect(() => {
    if (reduce) {
      setDisplay(text)
      return
    }
    let iteration = 0
    const interval = window.setInterval(() => {
      iteration += 1
      const progress = iteration / maxIterations
      const revealedCount = Math.floor(progress * text.length)
      const next = text
        .split("")
        .map((char, index) => {
          if (char === " " || index < revealedCount) return char
          return characters[Math.floor(Math.random() * characters.length)]
        })
        .join("")
      setDisplay(next)
      if (iteration >= maxIterations) {
        window.clearInterval(interval)
        setDisplay(text)
      }
    }, speed)
    return () => window.clearInterval(interval)
  }, [text, speed, maxIterations, characters, reduce])

  return <span className={cn("font-mono", className)}>{display}</span>
}

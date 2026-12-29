// beui.dev/components/motion/copy-button

import { Check, Copy } from "lucide-react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { type ComponentPropsWithoutRef, useEffect, useState } from "react"
import { cn } from "@/lib/utils"

export interface CopyButtonProps
  extends Omit<ComponentPropsWithoutRef<"button">, "onClick" | "children"> {
  value: string
  showLabel?: boolean
  label?: string
  copiedLabel?: string
}

export function CopyButton({
  value,
  showLabel = false,
  label = "Copy",
  copiedLabel = "Copied",
  className,
  ...rest
}: CopyButtonProps) {
  const [copied, setCopied] = useState(false)
  const reduce = useReducedMotion() ?? false

  useEffect(() => {
    if (!copied) return
    const timer = window.setTimeout(() => setCopied(false), 1600)
    return () => window.clearTimeout(timer)
  }, [copied])

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(value)
      setCopied(true)
    } catch {
      // Clipboard may be unavailable in restricted contexts.
    }
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label={copied ? copiedLabel : label}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-lg border border-[var(--rule)] bg-[var(--surface)] px-2.5 py-1.5 text-xs font-medium text-[var(--quiet)] transition-colors hover:border-[var(--border)] hover:text-[var(--ink)]",
        copied && "text-[var(--green)]",
        className,
      )}
      {...rest}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={copied ? "check" : "copy"}
          initial={reduce ? false : { opacity: 0, scale: 0.75, filter: "blur(3px)" }}
          animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
          exit={reduce ? undefined : { opacity: 0, scale: 0.75, filter: "blur(3px)" }}
          transition={{ duration: 0.14 }}
          className="inline-flex items-center"
        >
          {copied ? <Check size={13} /> : <Copy size={13} />}
        </motion.span>
      </AnimatePresence>
      {showLabel && <span>{copied ? copiedLabel : label}</span>}
    </button>
  )
}

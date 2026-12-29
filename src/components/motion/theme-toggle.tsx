// beui.dev/components/motion/theme-toggle

import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { type ComponentPropsWithoutRef, useEffect, useState } from "react"
import { flushSync } from "react-dom"
import { OutlineMoonIcon } from "@/components/icons/outline/moon"
import { OutlineSunIcon } from "@/components/icons/outline/sun"
import { cn } from "@/lib/utils"

export type ThemeVariant = "rectangle" | "circle" | "circle-blur" | "blinds"

export type RectStart =
  | "top-left"
  | "top-right"
  | "bottom-left"
  | "bottom-right"
  | "center"
  | "bottom-up"

export interface ThemeToggleProps
  extends Omit<ComponentPropsWithoutRef<"button">, "children" | "onClick"> {
  /** Animation variant. Default: "circle". */
  variant?: ThemeVariant
  /** Origin direction for the reveal. Default: "top-right". */
  start?: RectStart
  /** Classes merged onto the sun and moon icons. */
  iconClassName?: string
}

const STORAGE_KEY = "portfolio-theme"
const VT_STYLE_ID = "beui-theme-toggle-vt"
const EASE_OUT_CSS = "cubic-bezier(0.22, 1, 0.36, 1)"
const CIRCLE_EASE_CSS = "cubic-bezier(0.4, 0, 0.2, 1)"

const VT_CSS = `
html[data-beui-vt="rect"]::view-transition-old(root) {
  animation: none;
  mix-blend-mode: normal;
}
html[data-beui-vt="rect"]::view-transition-new(root) {
  mix-blend-mode: normal;
  animation: beui-rect-reveal 400ms ease-out;
}
html[data-beui-vt="circle"]::view-transition-old(root),
html[data-beui-vt="circle-blur"]::view-transition-old(root) {
  animation: none;
  mix-blend-mode: normal;
}
html[data-beui-vt="circle"]::view-transition-new(root) {
  mix-blend-mode: normal;
  animation: beui-circle-reveal 700ms ${CIRCLE_EASE_CSS};
}
html[data-beui-vt="circle-blur"]::view-transition-new(root) {
  mix-blend-mode: normal;
  animation: beui-circle-blur-reveal 700ms ${CIRCLE_EASE_CSS};
}
html[data-beui-vt="blinds"]::view-transition-old(root) {
  animation: none;
  mix-blend-mode: normal;
}
@property --beui-vt-slat {
  syntax: "<length>";
  inherits: false;
  initial-value: 72px;
}
html[data-beui-vt="blinds"]::view-transition-new(root) {
  mix-blend-mode: normal;
  mask-image: linear-gradient(
    90deg,
    #000 0 var(--beui-vt-slat),
    transparent calc(var(--beui-vt-slat) + 20px)
  );
  mask-size: 72px 100%;
  mask-repeat: repeat;
  animation: beui-blinds-reveal 700ms ${EASE_OUT_CSS};
}
@keyframes beui-rect-reveal {
  from { clip-path: var(--beui-vt-from, inset(100% 0 0 0)); }
  to   { clip-path: inset(0 0 0 0); }
}
@keyframes beui-circle-reveal {
  from { clip-path: circle(0% at var(--beui-vt-origin, 50% 100%)); }
  to   { clip-path: circle(150% at var(--beui-vt-origin, 50% 100%)); }
}
@keyframes beui-circle-blur-reveal {
  from { clip-path: circle(0% at var(--beui-vt-origin, 50% 100%)); filter: blur(8px); }
  to   { clip-path: circle(150% at var(--beui-vt-origin, 50% 100%)); filter: blur(0px); }
}
@keyframes beui-blinds-reveal {
  from { --beui-vt-slat: -20px; }
  to   { --beui-vt-slat: 72px; }
}
`

const RECT_FROM: Record<RectStart, string> = {
  "top-left": "inset(0 100% 100% 0)",
  "top-right": "inset(0 0 100% 100%)",
  "bottom-left": "inset(100% 100% 0 0)",
  "bottom-right": "inset(100% 0 0 100%)",
  center: "inset(50% 50% 50% 50%)",
  "bottom-up": "inset(100% 0 0 0)",
}

const CIRCLE_ORIGIN: Record<RectStart, string> = {
  "top-left": "0% 0%",
  "top-right": "100% 0%",
  "bottom-left": "0% 100%",
  "bottom-right": "100% 100%",
  center: "50% 50%",
  "bottom-up": "50% 100%",
}

function applyTheme(dark: boolean) {
  document.documentElement.classList.toggle("dark", dark)
  document.documentElement.style.colorScheme = dark ? "dark" : "light"
  try {
    localStorage.setItem(STORAGE_KEY, dark ? "dark" : "light")
  } catch {
    // The theme still works for this visit when storage is disabled.
  }
}

function useThemeToggle({
  variant = "circle",
  start = "top-right",
}: {
  variant?: ThemeVariant
  start?: RectStart
} = {}) {
  const reduce = useReducedMotion() ?? false
  const [dark, setDark] = useState(() => {
    try {
      return localStorage.getItem(STORAGE_KEY) !== "light"
    } catch {
      return true
    }
  })

  useEffect(() => {
    applyTheme(dark)
  }, [dark])

  useEffect(() => {
    if (document.getElementById(VT_STYLE_ID)) return
    const el = document.createElement("style")
    el.id = VT_STYLE_ID
    el.textContent = VT_CSS
    document.head.appendChild(el)
  }, [])

  const toggle = () => {
    const next = !dark

    if (reduce || !("startViewTransition" in document)) {
      setDark(next)
      return
    }

    const root = document.documentElement

    if (variant === "rectangle") {
      root.style.setProperty("--beui-vt-from", RECT_FROM[start])
      root.dataset.beuiVt = "rect"
    } else if (variant === "blinds") {
      root.dataset.beuiVt = "blinds"
    } else {
      root.style.setProperty("--beui-vt-origin", CIRCLE_ORIGIN[start])
      root.dataset.beuiVt = variant
    }

    const vt = (
      document as Document & {
        startViewTransition(cb: () => void): { finished: Promise<void> }
      }
    ).startViewTransition(() => {
      applyTheme(next)
      flushSync(() => setDark(next))
    })

    vt.finished.finally(() => {
      delete root.dataset.beuiVt
    })
  }

  return { isDark: dark, toggle }
}

export function ThemeToggle({
  variant = "circle",
  start = "top-right",
  className,
  iconClassName,
  ...rest
}: ThemeToggleProps) {
  const reduce = useReducedMotion() ?? false
  const { isDark, toggle } = useThemeToggle({ variant, start })

  return (
    <button
      type="button"
      data-theme-toggle=""
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      onClick={toggle}
      className={cn(
        "inline-flex size-8 items-center justify-center rounded-[9px] text-[var(--quiet)] transition-colors hover:bg-[var(--surface)] hover:text-[var(--ink)]",
        className,
      )}
      {...rest}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={isDark ? "dark" : "light"}
          initial={reduce ? false : { opacity: 0, scale: 0.75, filter: "blur(4px)" }}
          animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
          exit={reduce ? undefined : { opacity: 0, scale: 0.75, filter: "blur(4px)" }}
          transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
          className="inline-flex items-center justify-center"
        >
          {isDark ? (
            <OutlineSunIcon size={17} className={iconClassName} />
          ) : (
            <OutlineMoonIcon size={17} className={iconClassName} />
          )}
        </motion.span>
      </AnimatePresence>
    </button>
  )
}

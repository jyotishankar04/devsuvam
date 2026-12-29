// beui.dev/components/motion/tabs

import { motion, useReducedMotion } from "motion/react"
import { createContext, type ReactNode, useContext, useId, useState } from "react"
import { cn } from "@/lib/utils"

type TabsContextValue = {
  value: string
  setValue: (value: string) => void
  layoutId: string
  reduce: boolean
}

const TabsContext = createContext<TabsContextValue | null>(null)

function useTabsContext() {
  const ctx = useContext(TabsContext)
  if (!ctx) throw new Error("Tabs components must be used inside <Tabs>")
  return ctx
}

export function Tabs({
  defaultValue,
  value: controlledValue,
  onValueChange,
  className,
  children,
}: {
  defaultValue: string
  value?: string
  onValueChange?: (value: string) => void
  className?: string
  children: ReactNode
}) {
  const [uncontrolled, setUncontrolled] = useState(defaultValue)
  const value = controlledValue ?? uncontrolled
  const layoutId = useId()
  const reduce = useReducedMotion() ?? false

  function setValue(next: string) {
    if (controlledValue === undefined) setUncontrolled(next)
    onValueChange?.(next)
  }

  return (
    <TabsContext.Provider value={{ value, setValue, layoutId, reduce }}>
      <div className={cn("w-full", className)}>{children}</div>
    </TabsContext.Provider>
  )
}

export function TabsList({
  className,
  children,
}: {
  className?: string
  children: ReactNode
}) {
  return (
    <div
      role="tablist"
      className={cn(
        "inline-flex flex-wrap items-center gap-1 rounded-xl border border-[var(--rule)] bg-[var(--background)] p-1",
        className,
      )}
    >
      {children}
    </div>
  )
}

export function TabsTrigger({
  value,
  className,
  children,
}: {
  value: string
  className?: string
  children: ReactNode
}) {
  const ctx = useTabsContext()
  const active = ctx.value === value

  return (
    <button
      type="button"
      role="tab"
      aria-selected={active}
      onClick={() => ctx.setValue(value)}
      className={cn(
        "relative rounded-lg px-3 py-1.5 text-xs font-medium transition-colors",
        active ? "text-[var(--ink)]" : "text-[var(--quiet)] hover:text-[var(--ink)]",
        className,
      )}
    >
      {active && (
        <motion.span
          layoutId={`beui-tab-pill-${ctx.layoutId}`}
          transition={
            ctx.reduce
              ? { duration: 0 }
              : { type: "spring", stiffness: 380, damping: 32, mass: 0.6 }
          }
          className="absolute inset-0 rounded-lg bg-[var(--muted)]"
          aria-hidden="true"
        />
      )}
      <span className="relative z-10 inline-flex items-center gap-1.5">{children}</span>
    </button>
  )
}

export function TabsContent({
  value,
  className,
  children,
}: {
  value: string
  className?: string
  children: ReactNode
}) {
  const ctx = useTabsContext()
  if (ctx.value !== value) return null
  return (
    <div role="tabpanel" className={cn("mt-3", className)}>
      {children}
    </div>
  )
}

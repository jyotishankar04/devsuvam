import { Keyboard } from "lucide-react"
import { useEffect, useRef, useState } from "react"
import { useNavigate } from "react-router"
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog"
import { USER } from "@/data"
import { cn } from "@/lib/utils"

function formatIstTime() {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: USER.timeZone,
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(new Date())
}

export function LocalClock({ className }: { className?: string }) {
  const [time, setTime] = useState(formatIstTime)

  useEffect(() => {
    const id = window.setInterval(() => setTime(formatIstTime()), 15_000)
    return () => window.clearInterval(id)
  }, [])

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 font-mono text-[11px] text-[var(--quiet)] tabular-nums",
        className,
      )}
      title={`Local time in ${USER.location}`}
    >
      <span className="size-1.5 rounded-full bg-[var(--green)]" aria-hidden="true" />
      Bhubaneswar · {time} IST
    </span>
  )
}

const SHORTCUTS: { keys: string[]; label: string }[] = [
  { keys: ["Ctrl", "K"], label: "Open command palette" },
  { keys: ["T"], label: "Toggle theme" },
  { keys: ["G", "H"], label: "Go to Home" },
  { keys: ["G", "P"], label: "Go to Projects" },
  { keys: ["G", "E"], label: "Go to Experience" },
  { keys: ["G", "W"], label: "Go to Writing" },
  { keys: ["?"], label: "Show keyboard shortcuts" },
  { keys: ["Esc"], label: "Close modal" },
]

function isEditableTarget(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) return false
  const tag = target.tagName
  return (
    tag === "INPUT" ||
    tag === "TEXTAREA" ||
    tag === "SELECT" ||
    target.isContentEditable
  )
}

export function ShortcutsDialog() {
  const [open, setOpen] = useState(false)
  const navigate = useNavigate()
  const chordRef = useRef<number>(0)

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.metaKey || event.ctrlKey || event.altKey) return
      if (isEditableTarget(event.target)) return

      const key = event.key.toLowerCase()
      if (event.key === "?") {
        event.preventDefault()
        setOpen(prev => !prev)
        return
      }

      if (key === "t") {
        event.preventDefault()
        document.querySelector<HTMLButtonElement>("[data-theme-toggle]")?.click()
        return
      }

      if (key === "g") {
        chordRef.current = Date.now()
        return
      }

      if (Date.now() - chordRef.current < 800) {
        chordRef.current = 0
        if (key === "h") navigate("/")
        else if (key === "p") navigate("/projects")
        else if (key === "e") navigate("/experience")
        else if (key === "w") navigate("/writing")
      }
    }

    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [navigate])

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent aria-describedby={undefined} className="sm:max-w-[420px] rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
        <DialogTitle className="flex items-center gap-2 text-sm font-semibold text-[var(--ink)]">
          <Keyboard size={16} className="text-[var(--gold)]" />
          Keyboard Shortcuts
        </DialogTitle>
        <div className="mt-3 divide-y divide-dashed divide-[var(--rule)]">
          {SHORTCUTS.map(({ keys, label }) => (
            <div key={label} className="flex items-center justify-between gap-4 py-2.5 text-xs">
              <span className="text-[var(--quiet)]">{label}</span>
              <span className="flex items-center gap-1">
                {keys.map((k, idx) => (
                  <span key={k} className="inline-flex items-center gap-1">
                    {idx > 0 && <span className="text-[10px] text-[var(--quiet)]">then</span>}
                    <kbd className="rounded-md border border-[var(--rule)] bg-[var(--background)] px-1.5 py-0.5 font-mono text-[11px] text-[var(--ink)]">
                      {k}
                    </kbd>
                  </span>
                ))}
              </span>
            </div>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  )
}

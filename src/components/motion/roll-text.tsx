import type { ReactNode } from "react"

export function RollText({ children }: { children: string }) {
  return (
    <span className="roll-text">
      <span className="roll-text-track">
        <span>{children}</span>
        <span aria-hidden="true">{children}</span>
      </span>
    </span>
  )
}

export function RollIcon({ children }: { children: ReactNode }) {
  return (
    <span className="roll-icon">
      <span className="roll-icon-track">
        <span>{children}</span>
        <span aria-hidden="true">{children}</span>
      </span>
    </span>
  )
}

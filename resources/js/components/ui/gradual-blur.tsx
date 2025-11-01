import * as React from "react"

import { cn } from "@/lib/utils"

type GradualBlurProps = {
  children: React.ReactNode
  className?: string
  /** Border radius in px applied to the wrapper and background */
  borderRadius?: number
}

/**
 * Lightweight Gradual Blur wrapper inspired by reactbits GradualBlur.
 * Renders a softly animated blurred conic gradient behind its children.
 */
export function GradualBlur({ children, className, borderRadius = 12 }: GradualBlurProps) {
  return (
    <div
      className={cn("relative isolate", className)}
      style={{ borderRadius: `${borderRadius}px` }}
    >
      <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit] z-0">
        <div className="absolute -inset-8 rounded-full opacity-25 blur-2xl animate-gradual-blur bg-[conic-gradient(at_30%_30%,_#a855f7_0%,_#38bdf8_50%,_#a855f7_100%)]" />
      </div>
      <div className="relative z-10 rounded-[inherit]">
        {children}
      </div>
    </div>
  )
}



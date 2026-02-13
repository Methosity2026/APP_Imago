/**
 * Animated Donut Chart Component
 *
 * Beautiful circular progress indicator with animation
 * Used for Match % and Imago % scores in match profiles
 */

import { memo, useState, useEffect } from "react"
import { cn } from "@/lib/utils"

type DonutProps = {
    value: number
    label: string
    strokeMode?: "gradient" | "solid"
    solidColor?: string
    showZeroMarker?: boolean
    size?: "md" | "lg"
}

const Donut = memo(function Donut({
    value,
    label,
    strokeMode = "gradient",
    solidColor,
    showZeroMarker = false,
    size = "lg",
}: DonutProps) {
    const clamped = Math.max(0, Math.min(100, value))
    const radius = size === "lg" ? 40 : 36
    const circumference = 2 * Math.PI * radius

    return (
        <div
            className={cn(
                "flex items-center justify-center rounded-full bg-muted/20 p-1 backdrop-blur-sm",
                size === "lg" ? "h-32 w-32" : "h-28 w-28"
            )}
        >
            <div className="relative flex h-full w-full items-center justify-center rounded-full bg-foreground/80 text-background">
                <svg viewBox="0 0 100 100" className="h-full w-full">
                    <defs>
                        <linearGradient id="matchGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                            <stop offset="0%" stopColor="#ec4899" />
                            <stop offset="50%" stopColor="#a855f7" />
                            <stop offset="100%" stopColor="#6366f1" />
                        </linearGradient>
                    </defs>
                    {/* Background circle */}
                    <circle
                        cx="50"
                        cy="50"
                        r={radius}
                        stroke="currentColor"
                        strokeOpacity="0.18"
                        strokeWidth="8"
                        fill="transparent"
                    />
                    {/* Progress circle */}
                    <circle
                        cx="50"
                        cy="50"
                        r={radius}
                        stroke={strokeMode === "gradient" ? "url(#matchGradient)" : solidColor || "url(#matchGradient)"}
                        strokeWidth="8"
                        strokeLinecap="round"
                        strokeDasharray={`${(clamped / 100) * circumference}, ${circumference}`}
                        fill="transparent"
                        transform="rotate(-90 50 50)"
                    />
                    {/* Zero marker (small dot at start position when value is 0) */}
                    {showZeroMarker && clamped === 0 && (
                        <circle cx="50" cy="10" r="3" fill={solidColor || "#ec4899"} />
                    )}
                </svg>
                {/* Text overlay */}
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className={cn("font-semibold", size === "lg" ? "text-3xl" : "text-2xl")}>
                        {Math.round(clamped)}%
                    </span>
                    <span className={cn("uppercase tracking-wide opacity-80", size === "lg" ? "text-sm" : "text-xs")}>
                        {label}
                    </span>
                </div>
            </div>
        </div>
    )
})

export const DonutAnimated = memo(function DonutAnimated({
    value,
    label,
    duration = 800,
    animate = true,
    strokeMode = "gradient",
    solidColor,
    showZeroMarker = false,
    size = "lg",
}: {
    value: number
    label: string
    duration?: number
    animate?: boolean
    strokeMode?: "gradient" | "solid"
    solidColor?: string
    showZeroMarker?: boolean
    size?: "md" | "lg"
}) {
    const [progress, setProgress] = useState(animate ? 0 : value)

    useEffect(() => {
        if (!animate) return
        let raf = 0
        const start = performance.now()
        const step = (now: number) => {
            const t = Math.min(1, (now - start) / duration)
            setProgress(value * t)
            if (t < 1) raf = requestAnimationFrame(step)
        }
        raf = requestAnimationFrame(step)
        return () => cancelAnimationFrame(raf)
    }, [value, duration, animate])

    return (
        <Donut
            value={progress}
            label={label}
            strokeMode={strokeMode}
            solidColor={solidColor}
            showZeroMarker={showZeroMarker}
            size={size}
        />
    )
})

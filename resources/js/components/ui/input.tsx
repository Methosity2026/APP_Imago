import * as React from "react"

import { cn } from "@/lib/utils"

const Input = React.forwardRef<HTMLInputElement, React.ComponentProps<"input">>(
  ({ className, type, ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn(
          "flex h-10 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-base md:text-sm text-gray-900 placeholder:text-gray-500 focus-visible:outline-none focus-visible:border-2 focus-visible:border-gray-400 focus-visible:ring-1 focus-visible:ring-black/30 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-white dark:text-gray-900 dark:placeholder:text-gray-500",
          className
        )}
        ref={ref}
        {...props}
      />
    )
  }
)
Input.displayName = "Input"

export { Input }

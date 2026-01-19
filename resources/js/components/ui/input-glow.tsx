"use client";
import * as React from "react";
import { cn } from "@/lib/utils";
import { useMotionTemplate, useMotionValue, motion } from "framer-motion";

export interface InputGlowProps
  extends React.InputHTMLAttributes<HTMLInputElement> {}

const InputGlow = React.forwardRef<HTMLInputElement, InputGlowProps>(
  ({ className, type, ...props }, ref) => {
    const radius = 100;
    const [visible, setVisible] = React.useState(false);

    const mouseX = useMotionValue(0);
    const mouseY = useMotionValue(0);

    function handleMouseMove({ currentTarget, clientX, clientY }: React.MouseEvent) {
      const { left, top } = currentTarget.getBoundingClientRect();
      mouseX.set(clientX - left);
      mouseY.set(clientY - top);
    }

    return (
      <motion.div
        style={{
          background: useMotionTemplate`
            radial-gradient(
              ${visible ? radius + "px" : "0px"} circle at ${mouseX}px ${mouseY}px,
              rgba(6, 182, 212, 0.4),
              transparent 80%
            )
          `,
        }}
        onMouseMove={handleMouseMove}
        onMouseEnter={() => setVisible(true)}
        onMouseLeave={() => setVisible(false)}
        className="group/input rounded-lg p-[2px] transition duration-300"
      >
        <input
          type={type}
          className={cn(
            "flex h-12 w-full rounded-md border-none px-3 py-2 text-sm transition duration-300",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-300",
            "disabled:cursor-not-allowed disabled:opacity-50",
            // Default light mode styles (can be overridden via className)
            !className?.includes('bg-') && "bg-white",
            !className?.includes('text-') && "text-gray-900",
            !className?.includes('placeholder:') && "placeholder:text-gray-500",
            className,
          )}
          ref={ref}
          {...props}
        />
      </motion.div>
    );
  },
);
InputGlow.displayName = "InputGlow";

export { InputGlow };

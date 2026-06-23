import * as React from "react"
import { cn } from "@/lib/utils"

const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, type, ...props }, ref) => (
    <input
      type={type}
      ref={ref}
      className={cn(
        "flex w-full rounded-xl border border-border bg-surface-muted px-3 py-2.5 text-sm text-heading",
        "placeholder:text-subtle outline-none",
        "transition-all duration-150",
        "focus:border-primary focus:bg-surface focus:shadow-[0_0_0_3px_rgba(26,122,60,0.12)]",
        "disabled:cursor-not-allowed disabled:opacity-50",
        className,
      )}
      {...props}
    />
  ),
)
Input.displayName = "Input"

export { Input }

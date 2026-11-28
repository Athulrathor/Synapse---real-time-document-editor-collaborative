
import * as React from "react"
import { cn } from "cn"

function Textarea({
  className,
  ...props
}: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "flex field-sizing-content min-h-24 w-full min-w-0 rounded-md border border-input bg-background px-3 py-2.5 text-sm leading-5 text-foreground shadow-sm outline-none transition-[border-color,box-shadow] duration-150",
        "placeholder:text-muted-foreground",
        "hover:border-ring/50",
        "focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/20",
        "disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground disabled:opacity-70",
        "aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/15",
        "dark:bg-background",
        className
      )}
      {...props}
    />
  )
}

export { Textarea }

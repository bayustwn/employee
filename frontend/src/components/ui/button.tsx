import { type ButtonHTMLAttributes } from "react"
import { cn } from "@/lib/utils"

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "default" | "secondary" | "ghost"
  size?: "default" | "sm"
}

export function Button({
  className,
  variant = "default",
  size = "default",
  ...props
}: ButtonProps) {
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-md text-sm font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-55",
        variant === "default" &&
          "bg-primary text-primary-foreground shadow-sm hover:bg-primary/92",
        variant === "secondary" &&
          "bg-secondary text-secondary-foreground hover:bg-secondary/82",
        variant === "ghost" && "hover:bg-secondary hover:text-secondary-foreground",
        size === "default" && "h-11 px-4 py-2",
        size === "sm" && "h-9 px-3",
        className,
      )}
      {...props}
    />
  )
}

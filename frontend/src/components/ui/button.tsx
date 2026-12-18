import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "tw-inline-flex tw-items-center tw-justify-center tw-gap-2 tw-whitespace-nowrap tw-rounded-md tw-text-sm tw-font-medium tw-transition-all tw-duration-300 tw-ease-out focus-visible:tw-outline-none focus-visible:tw-ring-1 focus-visible:tw-ring-ring disabled:tw-pointer-events-none disabled:tw-opacity-50 [&_svg]:tw-pointer-events-none [&_svg]:tw-size-4 [&_svg]:tw-shrink-0",
  {
    variants: {
      variant: {
        default:
          "tw-bg-primary/95 tw-text-primary-foreground tw-shadow hover:tw-bg-primary/70 hover:tw-backdrop-blur-sm",
        store:
          "tw-bg-black/95 tw-font-normal tw-text-white tw-shadow-[0_12px_22px_-10px_rgb(0_0_0/0.35)] hover:tw-bg-black/70 hover:tw-backdrop-blur-md hover:tw-shadow-[0_12px_24px_-10px_rgb(0_0_0/0.22)] hover:tw-text-white",
        destructive:
          "tw-bg-destructive/95 tw-text-destructive-foreground tw-shadow-sm hover:tw-bg-destructive/75 hover:tw-backdrop-blur-sm",
        outline:
          "tw-border tw-border-input tw-bg-background/85 tw-shadow-sm hover:tw-border-black/40 hover:tw-bg-black/5 hover:tw-text-black hover:tw-backdrop-blur-sm",
        secondary:
          "tw-bg-secondary/90 tw-text-secondary-foreground tw-shadow-sm hover:tw-bg-black/10 hover:tw-text-black hover:tw-backdrop-blur-sm",
        ghost:
          "hover:tw-bg-black/5 hover:tw-text-black hover:tw-backdrop-blur-sm",
        link: "tw-text-primary tw-underline-offset-4 hover:tw-opacity-70 hover:tw-underline",
      },
      size: {
        default: "tw-h-9 tw-px-4 tw-py-2",
        sm: "tw-h-8 tw-rounded-md tw-px-3 tw-text-xs",
        lg: "tw-h-10 tw-rounded-md tw-px-8",
        icon: "tw-h-9 tw-w-9",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button"
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    )
  }
)
Button.displayName = "Button"

export { Button, buttonVariants }

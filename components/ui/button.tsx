import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva("inline-flex items-center justify-center gap-2 rounded-md text-sm font-semibold tracking-tight transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 disabled:pointer-events-none disabled:opacity-45", {
  variants: {
    variant: {
      default: "bg-[#ef3325] text-white shadow-[0_0_24px_rgba(239,51,37,.22)] hover:bg-[#ff493a]",
      secondary: "border border-white/10 bg-white/[.045] text-zinc-200 hover:border-white/20 hover:bg-white/[.08]",
      ghost: "text-zinc-400 hover:bg-white/[.06] hover:text-white",
      outline: "border border-cyan-400/30 bg-cyan-400/[.06] text-cyan-200 hover:bg-cyan-400/[.12]",
      danger: "border border-red-500/25 bg-red-500/10 text-red-300 hover:bg-red-500/20",
    },
    size: { default: "h-9 px-4", sm: "h-8 px-3 text-xs", icon: "size-9" },
  },
  defaultVariants: { variant: "default", size: "default" },
});

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(({ className, variant, size, ...props }, ref) => (
  <button ref={ref} className={cn(buttonVariants({ variant, size }), className)} {...props} />
));
Button.displayName = "Button";

import { cva } from "class-variance-authority";
import { focusRing } from "./cn.ts";

export const buttonVariants = cva(
  [focusRing, "inline-flex items-center justify-center gap-2 text-sm font-semibold whitespace-nowrap transition-colors duration-fast disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50"],
  {
    variants: {
      variant: {
        primary: "bg-feed-brand text-feed-brand-foreground hover:bg-feed-brand/90",
        secondary: "bg-secondary text-secondary-foreground hover:bg-secondary/80",
        outline: "border border-border bg-background hover:bg-accent hover:text-accent-foreground",
        ghost: "hover:bg-accent hover:text-accent-foreground",
        destructive: "bg-danger-solid text-danger-solid-foreground hover:bg-danger-solid/90",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: { sm: "h-8 px-3", md: "h-9 px-4", lg: "h-10 px-6", icon: "size-9" },
      shape: {
        default: "rounded-md",
        pill: "rounded-full",
      },
    },
    defaultVariants: { variant: "primary", size: "md", shape: "default" },
  },
);

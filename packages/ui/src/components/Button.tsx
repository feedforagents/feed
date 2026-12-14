import type { ComponentProps, MouseEvent } from "react";
import { Slot, Slottable } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn, focusRing } from "../lib/cn.ts";
import { Spinner } from "./Spinner.tsx";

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

export type ButtonProps = ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    /** Shows a spinner and refuses clicks while work is in flight. */
    loading?: boolean;
    /** Renders the single child element with the button's styles, for a link that looks like a button. */
    asChild?: boolean;
  };

const BUTTON_VARIANTS = ["primary", "secondary", "outline", "ghost", "destructive", "link"] as const;
const BUTTON_SIZES = ["sm", "md", "lg", "icon"] as const;
const BUTTON_SHAPES = ["default", "pill"] as const;

/** A miscased or unknown option from the wire matches no cva variant and would render unstyled; normalize it or fall back. */
function normalizeOption<T extends string>(value: unknown, known: readonly T[], fallback: T): T {
  const normalized = typeof value === "string" ? value.trim().toLowerCase() : "";
  return (known as readonly string[]).includes(normalized) ? (normalized as T) : fallback;
}

/** An action a person can take. Give one without text, such as an icon, an `aria-label`. */
export function Button({ variant, size, shape, loading = false, asChild = false, type = "button", disabled, className, children, ...props }: ButtonProps) {
  const Comp = asChild ? Slot : "button";
  const off = disabled || loading;
  const state = asChild
    ? off && {
        "aria-disabled": true,
        tabIndex: -1,
        onClickCapture: (event: MouseEvent) => {
          event.preventDefault();
          event.stopPropagation();
        },
      }
    : { type, disabled: off };
  return (
    <Comp aria-busy={loading || undefined} className={cn(buttonVariants({ variant: normalizeOption(variant, BUTTON_VARIANTS, "primary"), size: normalizeOption(size, BUTTON_SIZES, "md"), shape: normalizeOption(shape, BUTTON_SHAPES, "default") }), className)} {...props} {...state}>
      {loading && <Spinner size="sm" aria-hidden />}
      <Slottable>{children}</Slottable>
    </Comp>
  );
}

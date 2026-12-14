import type { ComponentProps } from "react";
import * as SeparatorPrimitive from "@radix-ui/react-separator";
import { cn } from "../lib/cn.ts";

export type SeparatorProps = ComponentProps<typeof SeparatorPrimitive.Root>;

/** Horizontal or vertical rule dividing adjacent sections. */
export function Separator({ orientation = "horizontal", decorative = true, className, ...props }: SeparatorProps) {
  // A miscased, padded, or unknown orientation (e.g. from the wire) matched
  // neither Radix value: it rendered the vertical classes while Radix stamped
  // the invalid string into data-/aria-orientation. Normalize before use and
  // fall back to the horizontal default.
  const normalized = typeof orientation === "string" ? orientation.trim().toLowerCase() : orientation;
  const resolved = normalized === "vertical" ? "vertical" : "horizontal";
  return (
    <SeparatorPrimitive.Root
      decorative={decorative}
      orientation={resolved}
      className={cn("shrink-0 bg-border", resolved === "horizontal" ? "h-px w-full" : "h-full w-px", className)}
      {...props}
    />
  );
}

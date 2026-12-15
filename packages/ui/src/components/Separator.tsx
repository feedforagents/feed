import type { ComponentProps } from "react";
import * as SeparatorPrimitive from "@radix-ui/react-separator";
import { cn } from "../lib/cn.ts";

export type SeparatorProps = ComponentProps<typeof SeparatorPrimitive.Root>;

/** Horizontal or vertical rule dividing adjacent sections. */
export function Separator({ orientation: orientationProp, decorative = true, className, ...props }: SeparatorProps) {
  const orientation = typeof orientationProp === "string" && orientationProp.trim().toLowerCase() === "vertical" ? "vertical" : "horizontal";
  return (
    <SeparatorPrimitive.Root
      decorative={decorative}
      orientation={orientation}
      className={cn("shrink-0 bg-border", orientation === "horizontal" ? "h-px w-full" : "h-full w-px", className)}
      {...props}
    />
  );
}

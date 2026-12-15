import type { ComponentProps } from "react";
import * as SeparatorPrimitive from "@radix-ui/react-separator";
import { cn } from "../lib/cn.ts";

export type SeparatorProps = ComponentProps<typeof SeparatorPrimitive.Root>;

/** Horizontal or vertical rule dividing adjacent sections. */
export function Separator({ orientation = "horizontal", decorative: decorativeProp = true, className, ...props }: SeparatorProps) {
  const decorative = !(decorativeProp === false || (typeof decorativeProp === "string" && decorativeProp.trim().toLowerCase() === "false"));
  return (
    <SeparatorPrimitive.Root
      decorative={decorative}
      orientation={orientation}
      className={cn("shrink-0 bg-border", orientation === "horizontal" ? "h-px w-full" : "h-full w-px", className)}
      {...props}
    />
  );
}

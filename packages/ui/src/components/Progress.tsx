import type { ComponentProps } from "react";
import * as ProgressPrimitive from "@radix-ui/react-progress";
import { cn } from "../lib/cn.ts";

export type ProgressProps = Omit<ComponentProps<typeof ProgressPrimitive.Root>, "children"> & {
  /** How much is done, from 0 to `max`; leave out while the amount is unknown. */
  value?: number | null;
  /** The value that means done. */
  max?: number;
};

/** A bar for work whose length is known. Name it with `aria-label`. */
export function Progress({ value, max = 100, className, ...props }: ProgressProps) {
  const effectiveMax = Number.isFinite(max) && max > 0 ? max : 100;
  const fraction =
    value == null || Number.isNaN(value) || Number.isNaN(max)
      ? null
      : value === Number.POSITIVE_INFINITY
        ? 1
        : value === Number.NEGATIVE_INFINITY
          ? 0
          : max > 0
            ? Math.min(Math.max(value / max, 0), 1)
            : value > 0
              ? 1
              : 0;
  const done = fraction === null ? null : fraction * effectiveMax;
  return (
    <ProgressPrimitive.Root value={done} max={effectiveMax} className={cn("h-2 w-full overflow-hidden rounded-lg bg-secondary", className)} {...props}>
      <ProgressPrimitive.Indicator
        className={cn("size-full origin-left bg-primary transition-transform", done === null && "animate-pulse")}
        style={fraction === null ? undefined : { transform: `scaleX(${fraction})` }}
      />
    </ProgressPrimitive.Root>
  );
}

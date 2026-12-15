import type { ComponentProps } from "react";
import * as TooltipPrimitive from "@radix-ui/react-tooltip";
import { cn } from "../lib/cn.ts";
import { popover } from "../lib/overlay.ts";

export type TooltipProviderProps = ComponentProps<typeof TooltipPrimitive.Provider>;
export type TooltipProps = ComponentProps<typeof TooltipPrimitive.Root>;
export type TooltipContentProps = ComponentProps<typeof TooltipPrimitive.Content>;

/** Provider managing hover delay and shared tooltip timing. */
export function TooltipProvider({ delayDuration: delayProp = 250, skipDelayDuration: skipProp = 300, ...props }: TooltipProviderProps) {
  const delayDuration = typeof delayProp === "number" && Number.isFinite(delayProp) && delayProp >= 0 ? delayProp : 250;
  const skipDelayDuration = typeof skipProp === "number" && Number.isFinite(skipProp) && skipProp >= 0 ? skipProp : 300;
  return <TooltipPrimitive.Provider delayDuration={delayDuration} skipDelayDuration={skipDelayDuration} {...props} />;
}

/** Accessible hover/focus hint built on Radix Tooltip. */
export function Tooltip(props: TooltipProps) {
  return <TooltipPrimitive.Root {...props} />;
}

/** Element that displays the tooltip on hover or keyboard focus. */
export const TooltipTrigger = TooltipPrimitive.Trigger;

/** Floating tooltip label rendered in a portal. */
export function TooltipContent({ sideOffset: sideProp = 6, alignOffset: alignProp = 0, className, ...props }: TooltipContentProps) {
  const sideOffset = typeof sideProp === "number" && Number.isFinite(sideProp) ? sideProp : 6;
  const alignOffset = typeof alignProp === "number" && Number.isFinite(alignProp) ? alignProp : 0;
  return (
    <TooltipPrimitive.Portal>
      <TooltipPrimitive.Content sideOffset={sideOffset} alignOffset={alignOffset} className={cn(popover, "px-2.5 py-1 text-xs font-medium", className)} {...props} />
    </TooltipPrimitive.Portal>
  );
}

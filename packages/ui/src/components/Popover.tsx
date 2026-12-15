import type { ComponentProps } from "react";
import * as PopoverPrimitive from "@radix-ui/react-popover";
import { cn } from "../lib/cn.ts";
import { popover } from "../lib/overlay.ts";

export type PopoverProps = ComponentProps<typeof PopoverPrimitive.Root>;
export type PopoverContentProps = ComponentProps<typeof PopoverPrimitive.Content>;

const normalizeOpen = (value: unknown) =>
  value === undefined ? undefined : value === true || (typeof value === "string" && value.trim().toLowerCase() === "true");

/** Floating content panel anchored to a trigger element. */
export function Popover({ open, defaultOpen, modal, ...props }: PopoverProps) {
  return <PopoverPrimitive.Root open={normalizeOpen(open)} defaultOpen={normalizeOpen(defaultOpen)} modal={normalizeOpen(modal)} {...props} />;
}

/** Trigger that toggles the popover. */
export const PopoverTrigger = PopoverPrimitive.Trigger;

/** Optional virtual or custom positioning anchor. */
export const PopoverAnchor = PopoverPrimitive.Anchor;

/** Control that closes the popover. */
export const PopoverClose = PopoverPrimitive.Close;

/** Floating card rendered inside a portal. */
export function PopoverContent({ align = "center", sideOffset = 6, className, ...props }: PopoverContentProps) {
  return (
    <PopoverPrimitive.Portal>
      <PopoverPrimitive.Content align={align} sideOffset={sideOffset} className={cn(popover, "w-72 p-4 outline-none", className)} {...props} />
    </PopoverPrimitive.Portal>
  );
}

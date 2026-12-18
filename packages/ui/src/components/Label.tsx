import type { ComponentProps, ReactNode } from "react";
import * as LabelPrimitive from "@radix-ui/react-label";
import { cn } from "../lib/cn.ts";

export type LabelProps = ComponentProps<typeof LabelPrimitive.Root>;

function hasContent(children: ReactNode): boolean {
  if (Array.isArray(children)) return children.some(hasContent);
  return children !== null && children !== undefined && typeof children !== "boolean" && !(typeof children === "string" && children.trim() === "");
}

/** The name of a control: point `htmlFor` at the control's id, or wrap the control. */
export function Label({ className, children, ...props }: LabelProps) {
  if (!hasContent(children)) return null;
  return (
    <LabelPrimitive.Root
      className={cn("flex items-center gap-2 text-sm font-medium text-foreground has-disabled:opacity-50 peer-disabled:opacity-50", className)}
      {...props}
    >
      {children}
    </LabelPrimitive.Root>
  );
}

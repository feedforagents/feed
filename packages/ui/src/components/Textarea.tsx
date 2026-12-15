import type { ComponentProps } from "react";
import { cn, focusRing } from "../lib/cn.ts";

const normalizeBool = (value: unknown) => value === true || (typeof value === "string" && value.trim().toLowerCase() === "true");

export type TextareaProps = Omit<ComponentProps<"textarea">, "children"> & {
  /** Marks the value as refused, visibly and through `aria-invalid`. */
  invalid?: boolean;
};

/** A text field of several lines that grows with what it holds. Name it with a `Label` or `aria-label`. */
export function Textarea({ invalid = false, readOnly: readOnlyProp, required: requiredProp, className, ...props }: TextareaProps) {
  return (
    <textarea
      readOnly={normalizeBool(readOnlyProp)}
      required={normalizeBool(requiredProp)}
      aria-invalid={invalid || undefined}
      className={cn(
        focusRing,
        "field-sizing-content min-h-9 w-full resize-y rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:focus-visible:ring-destructive",
        className,
      )}
      {...props}
    />
  );
}

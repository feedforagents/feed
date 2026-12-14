import type { ComponentProps } from "react";
import { cn, focusRing } from "../lib/cn.ts";

export type InputProps = Omit<ComponentProps<"input">, "children"> & {
  /** Marks the value as refused, visibly and through `aria-invalid`. */
  invalid?: boolean;
};

const INPUT_TYPES = ["button","checkbox","color","date","datetime-local","email","file","hidden","image","month","number","password","radio","range","reset","search","submit","tel","text","time","url","week"] as const;

/** A single-line text field. Name it with a `Label` or `aria-label`. */
export function Input({ invalid = false, type, className, ...props }: InputProps) {
  const normalized = typeof type === "string" ? type.trim().toLowerCase() : "";
  const inputType = (INPUT_TYPES as readonly string[]).includes(normalized) ? normalized : "text";
  return (
    <input
      type={inputType as InputProps["type"]}
      aria-invalid={invalid || undefined}
      className={cn(
        focusRing,
        "h-9 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:focus-visible:ring-destructive",
        className,
      )}
      {...props}
    />
  );
}

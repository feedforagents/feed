import { type ComponentProps, useState } from "react";
import * as CheckboxPrimitive from "@radix-ui/react-checkbox";
import { cn, focusRing } from "../lib/cn.ts";

export type CheckboxProps = Omit<ComponentProps<typeof CheckboxPrimitive.Root>, "children"> & {
  /** Marks the choice as refused, visibly and through `aria-invalid`. */
  invalid?: boolean;
};

/** A yes-or-no choice. Name it with a `Label` or `aria-label`. */
export function Checkbox({ invalid = false, checked, defaultChecked, onCheckedChange, className, ...props }: CheckboxProps) {
  const [uncontrolledChecked, setUncontrolledChecked] = useState(defaultChecked);
  const mixed = (checked ?? uncontrolledChecked) === "indeterminate";
  return (
    <CheckboxPrimitive.Root
      aria-invalid={invalid || undefined}
      checked={checked}
      defaultChecked={defaultChecked}
      onCheckedChange={(next) => {
        setUncontrolledChecked(next);
        onCheckedChange?.(next);
      }}
      className={cn(
        focusRing,
        "peer inline-flex size-4 shrink-0 items-center justify-center rounded-sm border border-input bg-background disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive data-[state=checked]:border-primary data-[state=checked]:bg-primary data-[state=checked]:text-primary-foreground data-[state=indeterminate]:border-primary data-[state=indeterminate]:bg-primary data-[state=indeterminate]:text-primary-foreground",
        className,
      )}
      {...props}
    >
      <CheckboxPrimitive.Indicator>
        <svg aria-hidden viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="size-3">
          {mixed ? <path d="M3 8h10" /> : <path d="m3 8.5 3.5 3.5 6.5-8" />}
        </svg>
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  );
}

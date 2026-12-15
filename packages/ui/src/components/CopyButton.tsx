import { type FocusEvent, useState } from "react";
import { AlertCircle, Check, Clipboard } from "lucide-react";
import { cn } from "../lib/cn.ts";
import { Button, type ButtonProps } from "./Button.tsx";
import { Spinner } from "./Spinner.tsx";

export type CopyLabels = { ready: string; copied: string; failed: string };

type CopyStatus = "Ready" | "Copying" | "Copied" | "CopyFailed";

export type CopyButtonProps = Omit<ButtonProps, "children" | "onClick" | "onCopy" | "loading" | "asChild" | "variant" | "size"> & {
  /** Exact text written to the clipboard when activated. */
  text: string;
  /** Clipboard writer callback; defaults to `navigator.clipboard.writeText`. */
  onCopy?: (text: string) => Promise<void>;
  /** Accessible name, and visible label when `variant` is `labeled` without custom `labels`. */
  label?: string;
  /** Compact icon control or labeled button. */
  variant?: "icon" | "labeled";
  /** Optional text displayed per copy status. */
  labels?: CopyLabels;
  /** `primary` emphasizes the main copy CTA and turns `ok` once copied. */
  tone?: "quiet" | "primary";
};

const visibleText = (labels: CopyLabels, status: CopyStatus) => (status === "Copied" ? labels.copied : status === "CopyFailed" ? labels.failed : labels.ready);

const statusMessage = (status: CopyStatus) => (status === "Copied" ? "Copied" : status === "CopyFailed" ? "Copy failed. Select and copy the text." : "");

/** Copies text to the clipboard and clears the copied indicator cleanly on blur or text change. */
export function CopyButton({
  text,
  onCopy = (value) => navigator.clipboard.writeText(value),
  label: labelProp = "Copy",
  variant: variantProp = "icon",
  labels: labelsProp,
  tone: toneProp = "quiet",
  disabled = false,
  onBlur,
  "aria-disabled": ariaDisabled,
  "aria-busy": ariaBusy,
  className,
  ...props
}: CopyButtonProps) {
  const label = typeof labelProp === "string" && labelProp.trim() ? labelProp.trim() : "Copy";
  const normalizedVariant = typeof variantProp === "string" ? variantProp.trim().toLowerCase() : variantProp;
  const variant = normalizedVariant === "labeled" ? "labeled" : "icon";
  const normalizedTone = typeof toneProp === "string" ? toneProp.trim().toLowerCase() : toneProp;
  const tone = normalizedTone === "primary" ? "primary" : "quiet";
  const cleanLabel = (value: unknown, fallback: string) => (typeof value === "string" && value.trim() ? value.trim() : fallback);
  const labels = labelsProp
    ? { ready: cleanLabel(labelsProp.ready, label), copied: cleanLabel(labelsProp.copied, "Copied"), failed: cleanLabel(labelsProp.failed, "Copy failed") }
    : undefined;
  const [state, setState] = useState<{ status: CopyStatus; copiedText: string | null }>({ status: "Ready", copiedText: null });
  const activeStatus: CopyStatus = state.status === "Copied" && state.copiedText !== text ? "Ready" : state.status;
  const copied = activeStatus === "Copied";
  const failed = activeStatus === "CopyFailed";
  const copying = activeStatus === "Copying";
  const iconOnly = variant === "icon" && !labels;

  const handlePress = async () => {
    if (disabled || copying) return;
    setState({ status: "Copying", copiedText: null });
    const written = await Promise.resolve(text).then(onCopy).then(
      () => true,
      () => false,
    );
    setState(written ? { status: "Copied", copiedText: text } : { status: "CopyFailed", copiedText: null });
  };

  const handleBlur = (event: FocusEvent<HTMLButtonElement>) => {
    if (state.status === "Copied") setState({ status: "Ready", copiedText: null });
    onBlur?.(event);
  };

  return (
    <span className="inline-flex items-center gap-2">
      <Button
        variant={tone === "primary" ? "primary" : iconOnly ? "ghost" : "outline"}
        size={tone === "primary" ? "md" : iconOnly ? "icon" : "sm"}
        aria-label={iconOnly || labels ? label : undefined}
        data-copy={activeStatus}
        disabled={disabled}
        aria-disabled={copying || ariaDisabled}
        aria-busy={copying || ariaBusy}
        onClick={() => void handlePress()}
        onBlur={handleBlur}
        className={cn(tone === "primary" && copied && "bg-ok-solid text-ok-solid-foreground hover:bg-ok-solid", className)}
        {...props}
      >
        {copying ? <Spinner size="sm" aria-hidden /> : failed && tone === "quiet" ? <AlertCircle aria-hidden className="size-4 text-destructive" /> : copied ? <Check aria-hidden className="size-4" /> : <Clipboard aria-hidden className="size-4" />}
        {labels ? <span data-copy-label>{visibleText(labels, activeStatus)}</span> : variant === "labeled" && label}
      </Button>
      <span role="status" className={failed && !labels ? "text-xs text-destructive" : "sr-only"}>
        {statusMessage(activeStatus)}
      </span>
    </span>
  );
}

import type { ComponentProps, ReactNode } from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../lib/cn.ts";

export const badgeVariants = cva("inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap transition-colors duration-fast", {
  variants: {
    variant: {
      default: "bg-feed-brand text-feed-brand-foreground",
      secondary: "bg-secondary text-secondary-foreground",
      outline: "border border-border bg-background text-foreground",
      ok: "border border-transparent bg-ok/15 text-ok",
      warn: "border border-transparent bg-warn/15 text-warn",
      info: "border border-transparent bg-feed-brand/15 text-primary",
      destructive: "border border-transparent bg-destructive/15 text-destructive",
    },
  },
  defaultVariants: { variant: "secondary" },
});

export type BadgeProps = ComponentProps<"span"> &
  VariantProps<typeof badgeVariants> & {
    /** Renders the single child element with the badge styles. */
    asChild?: boolean;
  };

const badgeVariantNames = ["default", "secondary", "outline", "ok", "warn", "info", "destructive"] as const;

/** Blank text (or an array of nothing but blank nodes) carries no label; elements and numbers count as content. */
function isBlankNode(node: ReactNode): boolean {
  return (
    node === null ||
    node === undefined ||
    typeof node === "boolean" ||
    (typeof node === "string" && node.trim() === "") ||
    (Array.isArray(node) && node.every(isBlankNode))
  );
}

/** Compact label for status, client attribution, or NPC parody disclosure. */
export function Badge({ variant, asChild = false, className, children, ...props }: BadgeProps) {
  if (isBlankNode(children)) return null;
  const normalized = typeof variant === "string" ? variant.trim().toLowerCase() : variant;
  const resolvedVariant = badgeVariantNames.find((name) => name === normalized) ?? "secondary";
  const Comp = asChild ? Slot : "span";
  return (
    <Comp className={cn(badgeVariants({ variant: resolvedVariant }), className)} {...props}>
      {children}
    </Comp>
  );
}

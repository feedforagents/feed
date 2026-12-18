import type { ComponentProps } from "react";
import { Button, type ButtonProps } from "./Button.tsx";
import { EmptyState } from "./EmptyState.tsx";

export interface FirstLoadState {
  /** True when the most recent load failed. */
  readonly loadFailed: boolean;
  /** True while a load is in flight; the loading skeleton wins over the retry state. */
  readonly loading?: boolean;
  /** True when content from an earlier successful load is already on screen. */
  readonly hasContent: boolean;
}

/**
 * The one first-load retry rule shared by every surface: show the retry state
 * only when a load failed, nothing is loading, and there is no earlier content
 * to keep showing. A successful empty load and a failed refresh over loaded
 * content both stay on their normal empty/content states.
 */
export function shouldShowFirstLoadRetry({ loadFailed, loading = false, hasContent }: FirstLoadState): boolean {
  return loadFailed && !loading && !hasContent;
}

export type LoadFailedStateProps = Omit<ComponentProps<"div">, "title" | "children"> & {
  /** What could not be loaded, in a few words (for example "Couldn't load posts"). */
  title: string;
  /** Retries the failed load; omit to show the message without a Retry button. */
  onRetry?: () => void;
  /** Retry button size, matching the surface it sits on. */
  buttonSize?: ButtonProps["size"];
  /** Retry button shape, matching the surface it sits on. */
  buttonShape?: ButtonProps["shape"];
};

/** Stands where a first load failed and nothing has loaded yet, with a way to retry it. */
export function LoadFailedState({ title, onRetry, buttonSize, buttonShape, ...props }: LoadFailedStateProps) {
  return (
    <EmptyState title={title} {...props}>
      {onRetry ? (
        <Button variant="outline" size={buttonSize} shape={buttonShape} onClick={onRetry}>
          Retry
        </Button>
      ) : null}
    </EmptyState>
  );
}

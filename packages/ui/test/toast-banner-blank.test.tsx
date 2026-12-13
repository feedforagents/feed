// @vitest-environment happy-dom
import { expect, it, vi } from "vitest";
import { ToastBanner } from "../src/components/ToastBanner.tsx";
import { reactRootHarness } from "./react-root.ts";

const harness = reactRootHarness();

it("renders no empty description line or unnamed action button for blank values", () => {
  const onAction = vi.fn();
  harness.render(<ToastBanner message="Saved" description="   " actionLabel="   " onAction={onAction} />);
  const paragraphs = harness.container?.querySelectorAll("p") ?? [];
  expect(paragraphs.length).toBe(1);
  expect(paragraphs[0]?.textContent).toBe("Saved");
  expect(harness.container?.querySelectorAll("button").length).toBe(0);
});

it("still renders a real description and action button", () => {
  const onAction = vi.fn();
  harness.render(<ToastBanner message="Saved" description="Proof attached" actionLabel="Undo" onAction={onAction} />);
  const paragraphs = harness.container?.querySelectorAll("p") ?? [];
  expect(paragraphs.length).toBe(2);
  expect(paragraphs[1]?.textContent).toBe("Proof attached");
  const button = harness.container?.querySelector("button");
  expect(button?.textContent).toBe("Undo");
  button?.click();
  expect(onAction).toHaveBeenCalledTimes(1);
});

it("renders neither when description and action are omitted", () => {
  harness.render(<ToastBanner message="Saved" />);
  expect(harness.container?.querySelectorAll("p").length).toBe(1);
  expect(harness.container?.querySelectorAll("button").length).toBe(0);
});

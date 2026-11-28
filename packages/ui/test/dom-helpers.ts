import { act } from "react";
import { expect } from "vitest";
import type { reactRootHarness } from "./react-root.ts";

type Harness = ReturnType<typeof reactRootHarness>;

export function setAmount(harness: Harness, value: string): void {
  const input = harness.container?.querySelector<HTMLInputElement>("input[type='number']");
  expect(input, "amount input").not.toBeNull();
  if (!input) return;
  const descriptor = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value");
  act(() => {
    descriptor?.set?.bind(input)(value);
    input.dispatchEvent(new window.Event("input", { bubbles: true }));
  });
}

export function buttonByText(text: string): HTMLButtonElement | undefined {
  return [...document.querySelectorAll("button")].find((b) => b.textContent?.trim() === text);
}

export function clickButton(text: string): void {
  const button = buttonByText(text);
  expect(button, `button "${text}"`).toBeDefined();
  act(() => {
    button?.click();
  });
}

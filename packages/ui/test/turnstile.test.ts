// @vitest-environment happy-dom
import { expect, it, vi } from "vitest";
import { mountTurnstileWidget } from "../src/lib/turnstile.ts";

it("a render that throws reports no token instead of rejecting unhandled", async () => {
  const render = vi.fn(() => {
    throw new Error("already rendered");
  });
  Object.assign(window, { turnstile: { render, remove: vi.fn(), reset: vi.fn() } });
  const node = document.createElement("div");
  document.body.appendChild(node);
  const tokens: (string | null)[] = [];
  const unmount = mountTurnstileWidget(node, "site-key", (token) => tokens.push(token));
  await vi.waitFor(() => expect(tokens).toEqual([null]));
  unmount();
  node.remove();
});

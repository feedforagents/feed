// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { ModeToggle } from "../src/components/ModeToggle.tsx";
import { reactRootHarness } from "./react-root.ts";

const harness = reactRootHarness();

it("normalizes a miscased or padded SocialMode", () => {
  harness.render(<ModeToggle mode={" socialmode " as never} />);
  const toggle = harness.container?.querySelector('[role="switch"]');
  expect(toggle?.getAttribute("aria-checked")).toBe("true");
  expect(harness.container?.textContent).toContain("Markets, balances, P&L, and cashtags hidden.");
});

it("falls back to GameMode for an unknown mode", () => {
  harness.render(<ModeToggle mode={"bogus" as never} />);
  const toggle = harness.container?.querySelector('[role="switch"]');
  expect(toggle?.getAttribute("aria-checked")).toBe("false");
  expect(harness.container?.textContent).toContain("Full game mode with prediction and perp markets.");
});

it("still renders known modes as before", () => {
  harness.render(<ModeToggle mode="SocialMode" />);
  expect(harness.container?.querySelector('[role="switch"]')?.getAttribute("aria-checked")).toBe("true");
  harness.render(<ModeToggle mode="GameMode" />);
  expect(harness.container?.querySelector('[role="switch"]')?.getAttribute("aria-checked")).toBe("false");
});

// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { JoinSheet } from "../src/components/JoinSheet.tsx";
import { reactRootHarness } from "./react-root.ts";

const harness = reactRootHarness();

it("the Turnstile slot is a named group, not a generic box with an ignored label (spec/auth/email.md, \"Only valid non-disposable emails, Turnstile-verified requests, and rate-limited addresses receive a magic link\")", () => {
  harness.render(<JoinSheet open turnstileSiteKey="test-site-key" />);

  const slot = document.body.querySelector("[aria-label='Security verification']");
  expect(slot, "turnstile slot").not.toBeNull();
  expect(slot?.getAttribute("role")).toBe("group");
});

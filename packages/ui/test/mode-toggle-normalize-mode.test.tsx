// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { ModeToggle } from "../src/components/ModeToggle.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
function checked(mode: unknown) {
  harness.render(<ModeToggle mode={mode as never} compact />);
  return harness.container?.querySelector('[role="switch"]')?.getAttribute("aria-checked");
}
it("reads a padded/cased SocialMode as social and unknown modes as game", () => {
  expect(checked(" socialmode ")).toBe("true");
  expect(checked("Social")).toBe("true");
  expect(checked("SocialMode")).toBe("true");
  expect(checked("GameMode")).toBe("false");
  expect(checked("banana")).toBe("false");
  expect(checked(undefined)).toBe("false");
});

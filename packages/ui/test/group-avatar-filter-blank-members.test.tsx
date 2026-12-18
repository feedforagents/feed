// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { GroupAvatar } from "../src/components/Avatar.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
it("a blank GroupAvatar member does not take a cluster slot", () => {
  harness.render(<GroupAvatar members={[{ name: "  " }, { name: "Ada" }]} />);
  const text = harness.container?.textContent ?? "";
  expect(text).toContain("A");
  expect(text).not.toContain("?");
});

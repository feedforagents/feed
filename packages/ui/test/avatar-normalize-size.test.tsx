// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { Avatar, GroupAvatar } from "../src/components/Avatar.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
it("normalizes a miscased or padded Avatar size", () => {
  harness.render(<Avatar name="Ada" size={" LG " as never} />);
  expect(harness.container?.firstElementChild?.className).toContain("size-16");
});
it("falls back to md for an unknown Avatar or GroupAvatar size", () => {
  harness.render(<Avatar name="Ada" size={"bogus" as never} />);
  expect(harness.container?.firstElementChild?.className).toContain("size-10");
  harness.render(<GroupAvatar members={[{ name: "Ada" }, { name: "Bob" }]} size={"bogus" as never} />);
  expect(harness.container?.firstElementChild?.className).toContain("size-10");
});
it("keeps a valid Avatar size", () => {
  harness.render(<Avatar name="Ada" size="xs" />);
  expect(harness.container?.firstElementChild?.className).toContain("size-6");
});

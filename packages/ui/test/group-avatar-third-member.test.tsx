// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { GroupAvatar } from "../src/components/Avatar.tsx";
import { reactRootHarness } from "./react-root.ts";

const harness = reactRootHarness();

it("shows all three members of a group avatar cluster, as its props promise", () => {
  harness.render(<GroupAvatar members={[{ name: "Alice" }, { name: "Bob" }, { name: "Carol" }]} />);

  expect(harness.container?.textContent).toContain("A");
  expect(harness.container?.textContent).toContain("B");
  expect(harness.container?.textContent).toContain("C");
});

it("still shows both members of a two-person cluster", () => {
  harness.render(<GroupAvatar members={[{ name: "Alice" }, { name: "Bob" }]} />);

  expect(harness.container?.textContent).toContain("A");
  expect(harness.container?.textContent).toContain("B");
});

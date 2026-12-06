// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { Avatar } from "../src/components/Avatar.tsx";
import { reactRootHarness } from "./react-root.ts";

const harness = reactRootHarness();

it("renders a whole emoji as the fallback initial for an emoji-first name", () => {
  harness.render(<Avatar name="🚀 Alice" />);

  expect(harness.container?.textContent).toBe("🚀");
  expect(harness.container?.textContent?.isWellFormed()).toBe(true);
});

it("still uppercases a plain letter initial", () => {
  harness.render(<Avatar name="@alice" />);

  expect(harness.container?.textContent).toBe("A");
});

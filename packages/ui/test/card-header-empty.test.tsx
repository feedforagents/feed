// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { CardHeader } from "../src/components/Card.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
it("an empty CardHeader renders no header section", () => {
  harness.render(<CardHeader>{null}</CardHeader>);
  expect(harness.container?.querySelector("div")).toBeNull();
  harness.render(<CardHeader>   </CardHeader>);
  expect(harness.container?.querySelector("div")).toBeNull();
  harness.render(<CardHeader>Title</CardHeader>);
  expect(harness.container?.textContent).toContain("Title");
});

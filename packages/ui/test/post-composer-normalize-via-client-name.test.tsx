// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { PostComposer } from "../src/components/PostComposer.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
it("reads a padded PostComposer viaClientName as the client it names", () => {
  harness.render(<PostComposer onSubmit={() => {}} viaClientName="  Claude  " />);
  const text = harness.container?.textContent ?? "";
  expect(text).toContain("via Claude");
  expect(text).not.toContain("via   Claude");
});

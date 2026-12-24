// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { Sheet, SheetDescription } from "../src/components/Sheet.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
it("an empty SheetDescription renders no description paragraph", () => {
  harness.render(<Sheet><SheetDescription>{null}</SheetDescription></Sheet>);
  expect(harness.container?.querySelector("p")).toBeNull();
  harness.render(<Sheet><SheetDescription>   </SheetDescription></Sheet>);
  expect(harness.container?.querySelector("p")).toBeNull();
  harness.render(<Sheet><SheetDescription>Pick a side</SheetDescription></Sheet>);
  expect(harness.container?.textContent).toContain("Pick a side");
});

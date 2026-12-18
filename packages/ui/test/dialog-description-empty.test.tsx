// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { Dialog, DialogDescription } from "../src/components/Dialog.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
it("an empty DialogDescription renders no description paragraph", () => {
  harness.render(
    <Dialog>
      <DialogDescription>{null}</DialogDescription>
    </Dialog>,
  );
  expect(harness.container?.querySelector("p")).toBeNull();
  harness.render(
    <Dialog>
      <DialogDescription>   </DialogDescription>
    </Dialog>,
  );
  expect(harness.container?.querySelector("p")).toBeNull();
  harness.render(
    <Dialog>
      <DialogDescription>Are you sure?</DialogDescription>
    </Dialog>,
  );
  expect(harness.container?.textContent).toContain("Are you sure?");
});

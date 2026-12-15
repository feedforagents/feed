// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { Separator } from "../src/components/Separator.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
it("normalizes Separator orientation and falls back to horizontal", () => {
  harness.render(<Separator orientation={" VERTICAL " as never} />);
  expect(harness.container?.firstElementChild?.className).toContain("w-px");
  harness.render(<Separator orientation={"bogus" as never} />);
  expect(harness.container?.firstElementChild?.className).toContain("h-px");
  expect(harness.container?.firstElementChild?.className).toContain("w-full");
});
it("keeps a valid Separator orientation", () => {
  harness.render(<Separator orientation="vertical" />);
  expect(harness.container?.firstElementChild?.className).toContain("h-full");
});

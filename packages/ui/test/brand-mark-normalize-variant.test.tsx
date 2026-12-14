// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { BrandMark } from "../src/components/BrandMark.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
it("normalizes BrandMark variant and falls back to logo", () => {
  harness.render(<BrandMark variant={" ICON " as never} />);
  expect(harness.container?.querySelector("svg")?.getAttribute("viewBox")).toBe("0 0 100 100");
  harness.render(<BrandMark variant={"bogus" as never} />);
  expect(harness.container?.querySelector("svg")?.getAttribute("viewBox")).toBe("0 0 353 108");
});
it("keeps a valid BrandMark variant", () => {
  harness.render(<BrandMark variant="domain" />);
  expect(harness.container?.querySelector("svg")?.getAttribute("viewBox")).toBe("0 0 549 108");
});

// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { Table, TableCaption } from "../src/components/Table.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
it("falls back to Table for a blank region label and trims a padded one", () => {
  harness.render(<Table label="   "><tbody /></Table>);
  expect(harness.container?.querySelector("[role=region]")?.getAttribute("aria-label")).toBe("Table");
  harness.render(<Table label=" Positions "><tbody /></Table>);
  expect(harness.container?.querySelector("[role=region]")?.getAttribute("aria-label")).toBe("Positions");
});
it('reads visuallyHidden "true" as hidden and "false" as visible', () => {
  harness.render(<table><TableCaption visuallyHidden={" TRUE " as never}>Cap</TableCaption></table>);
  expect(harness.container?.querySelector("caption")?.getAttribute("class")).toContain("sr-only");
  harness.render(<table><TableCaption visuallyHidden={"false" as never}>Cap</TableCaption></table>);
  expect(harness.container?.querySelector("caption")?.getAttribute("class")).not.toContain("sr-only");
});

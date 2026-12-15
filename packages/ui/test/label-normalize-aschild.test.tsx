// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { Label } from "../src/components/Label.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
it('reads Label asChild "false" as a label element and "true" as the child', () => {
  harness.render(<Label asChild={"false" as never}><span>Name</span></Label>);
  expect(harness.container?.querySelector("label")?.textContent).toBe("Name");
  harness.render(<Label asChild={" TRUE " as never}><span>Name</span></Label>);
  expect(harness.container?.querySelector("label")).toBeNull();
  expect(harness.container?.querySelector("span")?.textContent).toBe("Name");
  harness.render(<Label asChild><span>Name</span></Label>);
  expect(harness.container?.querySelector("label")).toBeNull();
  harness.render(<Label>Name</Label>);
  expect(harness.container?.querySelector("label")?.textContent).toBe("Name");
});

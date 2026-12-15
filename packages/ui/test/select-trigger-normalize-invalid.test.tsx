// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { Select, SelectTrigger, SelectValue } from "../src/components/Select.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
it('reads invalid "false" as valid and "true" as invalid', () => {
  harness.render(<Select><SelectTrigger invalid={"false" as never}><SelectValue placeholder="Pick" /></SelectTrigger></Select>);
  expect(harness.container?.querySelector("button")?.getAttribute("aria-invalid")).toBeNull();
  harness.render(<Select><SelectTrigger invalid={" TRUE " as never}><SelectValue placeholder="Pick" /></SelectTrigger></Select>);
  expect(harness.container?.querySelector("button")?.getAttribute("aria-invalid")).toBe("true");
  harness.render(<Select><SelectTrigger invalid><SelectValue placeholder="Pick" /></SelectTrigger></Select>);
  expect(harness.container?.querySelector("button")?.getAttribute("aria-invalid")).toBe("true");
});

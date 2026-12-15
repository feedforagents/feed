// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { CardDescription, CardTitle } from "../src/components/Card.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
it("falls back to Untitled for a blank CardTitle and omits a blank CardDescription", () => {
  harness.render(<><CardTitle>   </CardTitle><CardDescription>  </CardDescription></>);
  expect(harness.container?.querySelector("h3")?.textContent).toBe("Untitled");
  expect(harness.container?.querySelector("p")).toBeNull();
});
it("keeps a valid CardTitle and CardDescription", () => {
  harness.render(<><CardTitle>Usage</CardTitle><CardDescription>Last 30 days</CardDescription></>);
  expect(harness.container?.querySelector("h3")?.textContent).toBe("Usage");
  expect(harness.container?.querySelector("p")?.textContent).toBe("Last 30 days");
});

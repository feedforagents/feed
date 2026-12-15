// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { Button } from "../src/components/Button.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
it('reads loading "false" as idle and "true" as busy', () => {
  harness.render(<Button loading={"false" as never}>Save</Button>);
  const idle = harness.container?.querySelector("button");
  expect(idle?.getAttribute("aria-busy")).toBeNull();
  expect(idle?.hasAttribute("disabled")).toBe(false);
  harness.render(<Button loading={" TRUE " as never}>Save</Button>);
  const busy = harness.container?.querySelector("button");
  expect(busy?.getAttribute("aria-busy")).toBe("true");
  expect(busy?.hasAttribute("disabled")).toBe(true);
  harness.render(<Button loading>Save</Button>);
  expect(harness.container?.querySelector("button")?.getAttribute("aria-busy")).toBe("true");
  harness.render(<Button>Save</Button>);
  expect(harness.container?.querySelector("button")?.getAttribute("aria-busy")).toBeNull();
});

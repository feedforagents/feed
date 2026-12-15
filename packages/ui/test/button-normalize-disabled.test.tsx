// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { Button } from "../src/components/Button.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
it('reads disabled "false" as enabled and "true" as disabled', () => {
  harness.render(<Button disabled={"false" as never}>Go</Button>);
  expect(harness.container?.querySelector("button")?.hasAttribute("disabled")).toBe(false);
  harness.render(<Button disabled={" TRUE " as never}>Go</Button>);
  expect(harness.container?.querySelector("button")?.hasAttribute("disabled")).toBe(true);
  harness.render(<Button disabled>Go</Button>);
  expect(harness.container?.querySelector("button")?.hasAttribute("disabled")).toBe(true);
  harness.render(<Button>Go</Button>);
  expect(harness.container?.querySelector("button")?.hasAttribute("disabled")).toBe(false);
});

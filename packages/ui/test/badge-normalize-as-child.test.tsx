// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { Badge } from "../src/components/Badge.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
it('reads asChild "false" as a span wrapper and "true" as the child element', () => {
  harness.render(<Badge asChild={"false" as never}><a href="/x">New</a></Badge>);
  expect(harness.container?.querySelector("span > a")?.textContent).toBe("New");
  harness.render(<Badge asChild={" TRUE " as never}><a href="/x">New</a></Badge>);
  expect(harness.container?.querySelector("span")).toBeNull();
  expect(harness.container?.querySelector("a")?.className).toContain("rounded-full");
  harness.render(<Badge asChild><a href="/x">New</a></Badge>);
  expect(harness.container?.querySelector("span")).toBeNull();
  harness.render(<Badge>New</Badge>);
  expect(harness.container?.querySelector("span")?.textContent).toBe("New");
});

// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { Card } from "../src/components/Card.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
it('reads asChild "false" as a div wrapper and "true" as the child element', () => {
  harness.render(<Card asChild={"false" as never}><a href="/x">Open</a></Card>);
  expect(harness.container?.querySelector("div > a")?.textContent).toBe("Open");
  harness.render(<Card asChild={" TRUE " as never}><a href="/x">Open</a></Card>);
  expect(harness.container?.querySelector("div")).toBeNull();
  expect(harness.container?.querySelector("a")?.className).toContain("rounded-lg");
  harness.render(<Card asChild><a href="/x">Open</a></Card>);
  expect(harness.container?.querySelector("div")).toBeNull();
  harness.render(<Card><span>Body</span></Card>);
  expect(harness.container?.querySelector("div > span")?.textContent).toBe("Body");
});

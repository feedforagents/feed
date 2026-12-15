// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { Button } from "../src/components/Button.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
it('reads asChild "false" as a real button and "true" as the child element', () => {
  harness.render(<Button asChild={"false" as never}>Save</Button>);
  expect(harness.container?.querySelector("button")?.textContent).toContain("Save");
  harness.render(
    <Button asChild={" TRUE " as never}>
      <a href="/go">Go</a>
    </Button>,
  );
  expect(harness.container?.querySelector("button")).toBeNull();
  expect(harness.container?.querySelector("a")?.getAttribute("href")).toBe("/go");
  harness.render(
    <Button asChild>
      <a href="/go">Go</a>
    </Button>,
  );
  expect(harness.container?.querySelector("a")).not.toBeNull();
  harness.render(<Button>Save</Button>);
  expect(harness.container?.querySelector("button")).not.toBeNull();
});

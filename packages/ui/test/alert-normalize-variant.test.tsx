// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { Alert } from "../src/components/Alert.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
it("normalizes Alert variant and falls back to info", () => {
  harness.render(<Alert variant={" WARN " as never}>Careful</Alert>);
  let el = harness.container?.querySelector('[role="alert"]');
  expect(el).not.toBeNull();
  expect(el?.className).toContain("border-warn");
  harness.render(<Alert variant={"bogus" as never}>Hello</Alert>);
  el = harness.container?.querySelector('[role="status"]');
  expect(el).not.toBeNull();
  expect(el?.className).toContain("border-info");
});
it("keeps a valid Alert variant", () => {
  harness.render(<Alert variant="ok">Done</Alert>);
  const el = harness.container?.querySelector('[role="status"]');
  expect(el?.className).toContain("border-ok");
});

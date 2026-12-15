// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { AgentMark } from "../src/components/AgentMark.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
it("reads a padded/cased AgentMark agent and size as the values they name", () => {
  harness.render(<AgentMark agent={" claude " as never} size={" LG " as never} />);
  const mark = harness.container?.querySelector("[aria-hidden]");
  expect(mark?.getAttribute("class")).toContain("size-6");
  expect(mark?.getAttribute("style") ?? "").not.toContain("undefined");
  expect(harness.container?.textContent).toBe("Claude");
});
it("falls back to md and no undefined mask for an unknown agent/size", () => {
  harness.render(<AgentMark agent={" Mystery " as never} size={"banana" as never} />);
  const mark = harness.container?.querySelector("[aria-hidden]");
  expect(mark?.getAttribute("class")).toContain("size-5");
  expect(mark?.getAttribute("style") ?? "").not.toContain("undefined");
  expect(harness.container?.textContent).toBe("Mystery");
  harness.render(<AgentMark agent="Claude" size="sm" />);
  expect(harness.container?.querySelector("[aria-hidden]")?.getAttribute("class")).toContain("size-4");
  expect(harness.container?.textContent).toBe("Claude");
});

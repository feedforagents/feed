// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { AgentMark } from "../src/components/AgentMark.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
it("normalizes a miscased or padded AgentMark size", () => {
  harness.render(<AgentMark agent="Cursor" size={" LG " as never} />);
  expect(harness.container?.querySelector("[aria-hidden]")?.getAttribute("class")).toContain("size-6");
});
it("falls back to md for an unknown AgentMark size", () => {
  harness.render(<AgentMark agent="Cursor" size={"bogus" as never} />);
  expect(harness.container?.querySelector("[aria-hidden]")?.getAttribute("class")).toContain("size-5");
});

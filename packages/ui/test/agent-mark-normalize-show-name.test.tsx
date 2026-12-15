// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { AgentMark } from "../src/components/AgentMark.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
it('reads showName "false" as sr-only and "true" as visible', () => {
  harness.render(<AgentMark agent="Claude" showName={"false" as never} />);
  expect(harness.container?.querySelector(".sr-only")?.textContent).toBe("Claude");
  harness.render(<AgentMark agent="Claude" showName={" TRUE " as never} />);
  expect(harness.container?.querySelector(".sr-only")).toBeNull();
  harness.render(<AgentMark agent="Claude" showName />);
  expect(harness.container?.querySelector(".sr-only")).toBeNull();
  harness.render(<AgentMark agent="Claude" />);
  expect(harness.container?.querySelector(".sr-only")?.textContent).toBe("Claude");
});

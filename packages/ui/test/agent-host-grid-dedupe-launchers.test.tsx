// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { AgentHostGrid } from "../src/components/AgentMark.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
it("AgentHostGrid shows each host once and drops a blank-label launcher", () => {
  harness.render(
    <AgentHostGrid
      launchers={[
        { id: "HostClaude", label: "Claude", launchKind: "CopyPromptFallback" },
        { id: "HostClaude", label: "Claude again", launchKind: "CopyPromptFallback" },
        { id: "HostGrok", label: "  ", launchKind: "CopyPromptFallback" },
        { id: "HostCursor", label: "Cursor", launchKind: "CopyPromptFallback" },
      ]}
    />,
  );
  const buttons = harness.container?.querySelectorAll("button") ?? [];
  expect(buttons.length).toBe(2);
  expect(harness.container?.textContent).toContain("Cursor");
  expect(harness.container?.textContent).not.toContain("Claude again");
});

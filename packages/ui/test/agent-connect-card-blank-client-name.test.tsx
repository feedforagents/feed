// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { AgentConnectCard } from "../src/components/AgentConnectCard.tsx";
import { reactRootHarness } from "./react-root.ts";

const harness = reactRootHarness();

function renderHeading(clientName: string) {
  harness.render(
    <AgentConnectCard
      grant={{
        grantId: "grant-1",
        clientName,
        scopes: { read: true, socialWrite: false, messages: false, trade: false },
        connectedAt: "Dec 1",
        lastUsedAt: "Dec 2",
      }}
    />,
  );
  return harness.container?.querySelector("h3")?.textContent;
}

it("falls back to the default client name for blank values", () => {
  expect(renderHeading("   ")).toBe("AI Agent");
  expect(renderHeading("")).toBe("AI Agent");
});

it("keeps a real client name, including its padding", () => {
  expect(renderHeading("  Claude  ")).toBe("  Claude  ");
  expect(renderHeading("Claude")).toBe("Claude");
});

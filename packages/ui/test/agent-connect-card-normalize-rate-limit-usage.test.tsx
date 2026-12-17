// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { AgentConnectCard } from "../src/components/AgentConnectCard.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
it("reads AgentConnectCard rateLimits used and limit as whole counts", () => {
  harness.render(
    <AgentConnectCard
      grant={{
        grantId: "g1",
        clientName: "Claude",
        scopes: { read: true, socialWrite: false, messages: false, trade: false },
        connectedAt: "today",
        lastUsedAt: "now",
      }}
      rateLimits={[{ label: "Posts / hr", used: 3.9, limit: Number.NaN }]}
    />,
  );
  const text = harness.container?.textContent ?? "";
  expect(text).toContain("3 / 0");
  expect(text).not.toContain("3.9");
  expect(text).not.toContain("NaN");
});

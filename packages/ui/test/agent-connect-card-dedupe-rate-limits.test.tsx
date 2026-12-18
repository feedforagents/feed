// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { AgentConnectCard } from "../src/components/AgentConnectCard.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
it("AgentConnectCard shows each rate limit once and drops a blank-label meter", () => {
  harness.render(
    <AgentConnectCard
      grant={{
        grantId: "g1",
        clientName: "Ada",
        scopes: { read: true, socialWrite: false, messages: false, trade: false },
        connectedAt: "today",
        lastUsedAt: "now",
      }}
      rateLimits={[
        { label: "Posts / hr", used: 3, limit: 10 },
        { label: " Posts / hr ", used: 9, limit: 10 },
        { label: "  ", used: 1, limit: 5 },
        { label: "Trades / hr", used: 2, limit: 20 },
      ]}
    />,
  );
  const terms = harness.container?.querySelectorAll("dt") ?? [];
  expect(terms.length).toBe(2);
  expect(harness.container?.textContent).toContain("Trades / hr");
  expect(harness.container?.textContent).not.toContain("9 / 10");
});

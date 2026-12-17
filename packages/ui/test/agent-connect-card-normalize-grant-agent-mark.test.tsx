// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { AgentConnectCard } from "../src/components/AgentConnectCard.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
it("reads an AgentConnectCard grant agentMark cased or padded as the mark it names", () => {
  harness.render(
    <AgentConnectCard
      grant={{
        grantId: "g1",
        clientName: "Client",
        agentMark: " claude " as never,
        scopes: { read: true, socialWrite: false, messages: false, trade: false },
        connectedAt: "today",
        lastUsedAt: "now",
      }}
    />,
  );
  const html = harness.container?.innerHTML ?? "";
  expect(html).toContain(">Claude<");
  expect(html).not.toContain('url("undefined")');
});

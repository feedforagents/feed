// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { AgentConnectCard } from "../src/components/AgentConnectCard.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
const grant = (scopes: unknown) => ({ grantId: "g1", clientName: "Ada", scopes, connectedAt: "today", lastUsedAt: "now" }) as never;
it('reads AgentConnectCard grant scope "false" as not granted and "true" as granted', () => {
  harness.render(<AgentConnectCard grant={grant({ read: "false", socialWrite: "false", messages: "false", trade: "false" })} />);
  expect(harness.container?.innerHTML).not.toContain("social:write");
  harness.render(<AgentConnectCard grant={grant({ read: true, socialWrite: " TRUE ", messages: false, trade: false })} />);
  expect(harness.container?.innerHTML).toContain("social:write");
});

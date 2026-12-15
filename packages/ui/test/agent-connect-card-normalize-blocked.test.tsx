// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { AgentConnectCard } from "../src/components/AgentConnectCard.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
const buttons = () => [...(harness.container?.querySelectorAll("button") ?? [])] as HTMLButtonElement[];
it('reads disabled/loading/revoking "false" as unblocked and "true" as blocked', () => {
  harness.render(<AgentConnectCard disabled={"false" as never} loading={"false" as never} revoking={"false" as never} />);
  expect(buttons().length).toBeGreaterThan(0);
  expect(buttons().every((b) => !b.disabled)).toBe(true);
  harness.render(<AgentConnectCard disabled={" TRUE " as never} />);
  expect(buttons().some((b) => b.disabled)).toBe(true);
  harness.render(<AgentConnectCard loading />);
  expect(buttons().some((b) => b.disabled)).toBe(true);
  harness.render(<AgentConnectCard />);
  expect(buttons().every((b) => !b.disabled)).toBe(true);
});
it('reads a scope "false" as not granted', () => {
  const grant = { grantId: "g1", clientName: "Claude", scopes: { read: "false" as never, socialWrite: true, messages: false, trade: " TRUE " as never }, connectedAt: "today", lastUsedAt: "now" };
  harness.render(<AgentConnectCard grant={grant} />);
  const group = harness.container?.querySelector('[aria-label="Granted scopes"]');
  expect(group?.textContent).toContain("social:write");
  expect(group?.textContent).toContain("trade");
  expect(group?.textContent).not.toContain("read");
});

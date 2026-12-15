// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { NotificationRow } from "../src/components/NotificationRow.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
const base = { id: "n1", kind: "GroupInvite" as const, title: "Invite", timestamp: "1h" };
it('reads NotificationRow read/invitePending "false" as unread and actionless, "true" as pending', () => {
  harness.render(<NotificationRow notification={{ ...base, read: "false" as never, invitePending: "false" as never }} />);
  expect(harness.container?.textContent).toContain("Unread");
  expect(harness.container?.textContent).not.toContain("Accept");
  harness.render(<NotificationRow notification={{ ...base, read: true, invitePending: " TRUE " as never }} />);
  expect(harness.container?.textContent).not.toContain("Unread");
  expect(harness.container?.textContent).toContain("Accept");
  harness.render(<NotificationRow notification={{ ...base, read: false }} />);
  expect(harness.container?.textContent).toContain("Unread");
  expect(harness.container?.textContent).not.toContain("Accept");
});

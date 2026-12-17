// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { NotificationRow } from "../src/components/NotificationRow.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
const base = { id: "n1", title: "Invite", timestamp: "1h", read: true, invitePending: true };
it('reads NotificationRow kind cased or padded as the kind it names', () => {
  harness.render(<NotificationRow notification={{ ...base, kind: " groupinvite " } as never} />);
  expect(harness.container?.textContent).toContain("Accept");
  harness.render(<NotificationRow notification={{ ...base, kind: "sideways" } as never} />);
  expect(harness.container?.textContent).toContain("Invite");
  expect(harness.container?.textContent).not.toContain("Accept");
});

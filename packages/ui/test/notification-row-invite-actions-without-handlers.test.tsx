// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { NotificationRow } from "../src/components/NotificationRow.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
it("a pending invite with no handlers shows no dead Accept or Decline buttons", () => {
  harness.render(
    <NotificationRow
      notification={{ id: "n1", kind: "GroupInvite", title: "Invited you", timestamp: "now", read: false, invitePending: true }}
    />,
  );
  const text = harness.container?.textContent ?? "";
  expect(text).toContain("Invited you");
  expect(text).not.toContain("Accept");
  expect(text).not.toContain("Decline");
});

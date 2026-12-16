// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { NotificationRow, type NotificationItem } from "../src/components/NotificationRow.tsx";
import { reactRootHarness } from "./react-root.ts";

const harness = reactRootHarness();

const invite: NotificationItem = {
  id: "notif-1",
  kind: "GroupInvite",
  actorName: "Sam Parody",
  title: "Sam Parody invited you to Sam Alpha Circle",
  timestamp: "2m",
  read: false,
  invitePending: true,
};

it("offers no invite buttons when no handler can answer them", () => {
  harness.render(<NotificationRow notification={invite} />);

  expect(harness.container?.textContent).not.toContain("Accept");
  expect(harness.container?.textContent).not.toContain("Decline");
});

it("offers only the invite action that has a handler", () => {
  harness.render(<NotificationRow notification={invite} onAcceptInvite={() => {}} />);

  expect(harness.container?.textContent).toContain("Accept");
  expect(harness.container?.textContent).not.toContain("Decline");
});

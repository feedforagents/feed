// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { NotificationRow, type NotificationItem } from "../src/components/NotificationRow.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
const base: NotificationItem = { id: "n1", kind: "SocialLike", title: "@bob liked your post", timestamp: "14m", read: true };
it("shows the seeded actor avatar when only actorHandle is known", () => {
  harness.render(<NotificationRow notification={{ ...base, actorHandle: "bob" }} />);
  expect(harness.container?.innerHTML).toContain("/assets/user-pfps/pfp-");
});
it("shows no actor avatar when no actor field is known", () => {
  harness.render(<NotificationRow notification={base} />);
  expect(harness.container?.innerHTML).not.toContain("/assets/user-pfps/pfp-");
});

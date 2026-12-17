// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { ChatThread } from "../src/components/ChatThread.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
it("reads ChatThread member and unread counts as whole counts", () => {
  harness.render(<ChatThread chatType="UserGroup" title="Group" memberCount={3.9} unreadCount={2.7} messages={[]} />);
  const text = harness.container?.textContent ?? "";
  expect(text).toContain("3 members");
  expect(text).toContain("2 unread");
  expect(text).not.toContain("3.9");
  expect(text).not.toContain("2.7");
});

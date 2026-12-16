// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { ChatThread } from "../src/components/ChatThread.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
const messages = (flag: unknown) => [{ id: "m1", senderName: "Ada", senderHandle: "ada", timestamp: "now", content: "hi", isNpc: flag, isOwn: flag, reactions: [{ emoji: "🔥", count: 1, reacted: flag }] }] as never;
it('reads ChatThread owner/message/reaction "false" flags as off', () => {
  harness.render(<ChatThread chatType="UserGroup" title="G" messages={messages("false")} isGroupOwner={"false" as never} members={[{ accountId: "a1", displayName: "Ada", handle: "ada", isOwner: "false" as never }]} onRenameGroup={() => {}} onReact={() => {}} />);
  expect(harness.container?.innerHTML).not.toContain("Manage group");
  expect(harness.container?.innerHTML).not.toContain("flex-row-reverse");
  expect(harness.container?.innerHTML).not.toContain("Verified character");
  expect(harness.container?.innerHTML).toContain('aria-pressed="false"');
  harness.render(<ChatThread chatType="UserGroup" title="G" messages={messages(" TRUE ")} isGroupOwner={"true" as never} onRenameGroup={() => {}} onReact={() => {}} />);
  expect(harness.container?.innerHTML).toContain("Manage group");
  expect(harness.container?.innerHTML).toContain("flex-row-reverse");
  expect(harness.container?.innerHTML).toContain('aria-pressed="true"');
});

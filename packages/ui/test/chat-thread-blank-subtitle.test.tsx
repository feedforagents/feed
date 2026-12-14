// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { ChatThread } from "../src/components/ChatThread.tsx";
import { reactRootHarness } from "./react-root.ts";

const harness = reactRootHarness();

function renderThread(subtitle?: string, memberCount?: number) {
  harness.render(
    <ChatThread
      chatType="UserGroup"
      title="Builders"
      subtitle={subtitle}
      memberCount={memberCount}
      messages={[
        {
          id: "m1",
          senderName: "Ada",
          senderHandle: "ada",
          timestamp: "09:00",
          content: "hello",
        },
      ]}
    />,
  );
  return [...(harness.container?.querySelectorAll("header p") ?? [])].map((node) => node.textContent);
}

it("treats a blank subtitle as absent beside the member count", () => {
  expect(renderThread("   ", 3)).toEqual(["3 members"]);
  expect(renderThread("", 3)).toEqual(["3 members"]);
});

it("renders no subtitle line for a blank subtitle without a member count", () => {
  expect(renderThread("   ")).toEqual([]);
});

it("keeps a real subtitle, including its padding", () => {
  expect(renderThread("  3 online  ", 5)).toEqual(["  3 online   · 5 members"]);
});

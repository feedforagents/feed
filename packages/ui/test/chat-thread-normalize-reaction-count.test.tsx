// @vitest-environment happy-dom
import { expect, it } from "vitest";
import { ChatThread } from "../src/components/ChatThread.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
it("reads ChatThread reaction counts as whole counts", () => {
  harness.render(
    <ChatThread
      chatType="Direct"
      title="Ada"
      messages={[
        {
          id: "m1",
          senderName: "Ada",
          senderHandle: "ada",
          timestamp: "now",
          content: "hi",
          reactions: [
            { emoji: "fire", count: 2.9 },
            { emoji: "eyes", count: Number.NaN },
          ],
        },
      ]}
    />,
  );
  const text = harness.container?.textContent ?? "";
  expect(text).toContain("fire2");
  expect(text).toContain("eyes0");
  expect(text).not.toContain("2.9");
  expect(text).not.toContain("NaN");
});

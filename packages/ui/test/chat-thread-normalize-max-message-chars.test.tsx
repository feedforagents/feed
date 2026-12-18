// @vitest-environment happy-dom
import { act } from "react";
import { expect, it } from "vitest";
import { ChatThread } from "../src/components/ChatThread.tsx";
import { reactRootHarness } from "./react-root.ts";
const harness = reactRootHarness();
it("reads a non-finite ChatThread maxMessageChars as the default limit", () => {
  harness.render(
    <ChatThread
      chatType="Direct"
      title="Ada"
      messages={[]}
      maxMessageChars={Number.NaN}
      onSendMessage={() => {}}
    />,
  );
  const textarea = harness.container?.querySelector("textarea");
  const setter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, "value")?.set;
  act(() => {
    setter?.call(textarea, "x".repeat(501));
    textarea?.dispatchEvent(new window.Event("input", { bubbles: true }));
  });
  const send = harness.container?.querySelector('button[aria-label="Send message"]') as HTMLButtonElement | null;
  expect(send?.disabled).toBe(true);
});

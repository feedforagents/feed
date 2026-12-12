import { afterEach, describe, expect, it } from "bun:test";
import { ChatThread } from "../src/components/ChatThread";
import { buttonByText, clickButton, ensureDom } from "./dom-helpers";
import { renderInAct, unmountRoot } from "./react-root";

afterEach(async () => {
  await unmountRoot();
});

describe("ChatThread trimmed length limit", () => {
  it("allows sending a message that is exactly at the limit once trimmed", async () => {
    const { container } = ensureDom();
    const sent: string[] = [];
    await renderInAct(
      <ChatThread
        chatType="Direct"
        title="Peer"
        messages={[]}
        onSendMessage={(text) => {
          sent.push(text);
        }}
      />,
    );
    const textarea = container.querySelector("textarea");
    expect(textarea).not.toBeNull();
    const message = "a".repeat(500);
    const valueSetter = Object.getOwnPropertyDescriptor(
      HTMLTextAreaElement.prototype,
      "value",
    )?.set;
    await renderInAct(() => {
      valueSetter?.call(textarea, `${message}\n`);
      textarea?.dispatchEvent(new Event("input", { bubbles: true }));
    });
    const sendButton = buttonByText(container, "Send");
    expect(sendButton.disabled).toBe(false);
    await clickButton(sendButton);
    expect(sent).toEqual([message]);
  });
});

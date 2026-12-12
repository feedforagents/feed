// @vitest-environment happy-dom
import { act } from "react";
import { expect, it, vi } from "vitest";
import { ChatThread } from "../src/components/ChatThread.tsx";
import { PostComposer } from "../src/components/PostComposer.tsx";
import { reactRootHarness } from "./react-root.ts";

const harness = reactRootHarness();

function button(label: string): HTMLButtonElement {
  const found = [...(harness.container?.querySelectorAll("button") ?? [])].find(
    (candidate) => candidate.textContent?.trim() === label || candidate.getAttribute("aria-label") === label,
  );
  expect(found, `button "${label}"`).toBeDefined();
  return found as HTMLButtonElement;
}

it('a post of 280 emoji is within the limit and 281 is over it (spec/social/posts.md, "Creating a post enforces 1..280 length, valid reply/quote targets, block isolation, and shared per-account rate limits")', () => {
  const onSubmit = vi.fn();
  harness.render(<PostComposer value={"😀".repeat(280)} onSubmit={onSubmit} />);
  expect(button("Post").disabled).toBe(false);
  act(() => button("Post").click());
  expect(onSubmit).toHaveBeenCalledWith("😀".repeat(280));

  harness.render(<PostComposer value={"😀".repeat(281)} onSubmit={onSubmit} />);
  expect(button("Post").disabled).toBe(true);
});

it('a chat message of 500 emoji is within the limit and 501 is over it (spec/social/messaging.md, "Story: Direct messages, chat messages, and reactions")', () => {
  harness.render(<ChatThread chatType="Direct" title="bob" messages={[]} onSendMessage={() => {}} />);
  const textarea = harness.container?.querySelector("textarea");
  expect(textarea).not.toBeNull();
  const setDraft = (value: string) => {
    const descriptor = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, "value");
    act(() => {
      descriptor?.set?.bind(textarea)(value);
      textarea?.dispatchEvent(new window.Event("input", { bubbles: true }));
    });
  };

  setDraft("😀".repeat(500));
  expect(button("Send message").disabled).toBe(false);

  setDraft("😀".repeat(501));
  expect(button("Send message").disabled).toBe(true);
});

// @vitest-environment happy-dom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { expect, it } from "vitest";
import { ChatsScreen } from "../src/web/screens/ChatsScreen.tsx";
import { setStoreState } from "../src/web/store-core.ts";
import {
  flush,
  installAppTestLifecycle,
  installMockNetwork,
  makeViewerSession,
  stubFetchByUrl,
} from "./app-test-helpers.tsx";

const opened: Root[] = [];
installAppTestLifecycle(opened);

const viewer = makeViewerSession({ accountId: "viewer-1", handle: "viewer", displayName: "Viewer" });

function ownedGroup(id: string, title: string) {
  return {
    id,
    chatType: "UserGroup" as const,
    title,
    subtitle: "2 members",
    memberCount: 2,
    unreadCount: 0,
    lastMessagePreview: null,
    lastMessageAt: null,
    peerAvatarUrl: null,
    peerHandle: null,
    members: [
      { memberId: "viewer-1", memberKind: "user" as const, handle: "viewer", displayName: "Viewer", avatarUrl: null, role: "owner" as const },
      { memberId: "bob-1", memberKind: "user" as const, handle: "bob", displayName: "Bob", avatarUrl: null, role: "member" as const },
    ],
    isOwner: true,
    isBlocked: false,
  };
}

function chatButton(container: HTMLElement, title: string): HTMLButtonElement {
  const found = [...container.querySelectorAll("button")].find((button) => button.textContent?.includes(title));
  if (!found) throw new Error(`chat button "${title}" not found`);
  return found;
}

function inviteButton(container: HTMLElement): HTMLButtonElement {
  const found = [...container.querySelectorAll("button")].find((button) => button.textContent?.trim() === "Invite");
  if (!found) throw new Error("invite button not found");
  return found;
}

function inviteInput(): HTMLInputElement {
  const found = document.querySelector<HTMLInputElement>("#group-invite-handle");
  if (!found) throw new Error("invite input not found");
  return found;
}

async function setValue(el: HTMLInputElement, value: string): Promise<void> {
  const descriptor = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value");
  act(() => {
    descriptor?.set?.bind(el)(value);
    el.dispatchEvent(new Event("input", { bubbles: true }));
  });
  await flush();
}

async function mountGroups(chats: ReadonlyArray<ReturnType<typeof ownedGroup>>): Promise<HTMLElement> {
  const container = document.body.appendChild(document.createElement("div"));
  const root = createRoot(container);
  opened.push(root);
  await act(() => Promise.resolve(root.render(<ChatsScreen />)));
  await flush();
  act(() => {
    setStoreState({ viewer, chats, selectedChatId: null, chatMessages: [], alphaInvites: [], chatsLoading: false });
  });
  await flush();
  return container;
}

async function openInviteDialog(container: HTMLElement, title: string): Promise<void> {
  await act(() => Promise.resolve(chatButton(container, title).click()));
  await flush();
  await act(() => Promise.resolve(inviteButton(container).click()));
  await flush();
}

it('an invite draft belongs to the group it was typed for (spec/social/messaging.md, "Story: Direct messages, chat messages, and reactions")', async () => {
  installMockNetwork(() => undefined);

  const container = await mountGroups([ownedGroup("group-a", "Garden club"), ownedGroup("group-b", "Market watch")]);

  expect(container.textContent).toContain("Garden club");

  await openInviteDialog(container, "Garden club");
  await setValue(inviteInput(), "@bob");
  expect(inviteInput().value).toBe("@bob");

  const close = document.querySelector<HTMLButtonElement>('[role="dialog"] button[aria-label="Close"]');
  if (!close) throw new Error("close button not found");
  await act(() => Promise.resolve(close.click()));
  await flush();

  await openInviteDialog(container, "Market watch");
  expect(inviteInput().value).toBe("");
});

it('clearing the invite search drops the suggestions of a search still in flight (spec/social/messaging.md, "Story: Create groups, invite to alpha groups, respond to invites, and leave")', async () => {
  const held: Array<(res: Response) => void> = [];
  stubFetchByUrl((url) =>
    url.pathname === "/api/users/search"
      ? new Promise<Response>((resolve) => { held.push(resolve); })
      : Promise.resolve(Response.json({})));

  const container = await mountGroups([ownedGroup("group-a", "Garden club")]);

  await openInviteDialog(container, "Garden club");
  await setValue(inviteInput(), "al");
  await setValue(inviteInput(), "");
  expect(held).toHaveLength(1);

  await act(async () => {
    held[0]?.(Response.json({ items: [{ id: "albert-1", kind: "user", handle: "albert", displayName: "Albert Trader" }] }));
    await flush();
  });
  await flush();

  expect(inviteInput().value).toBe("");
  expect(document.querySelector('[role="dialog"]')?.textContent).not.toContain("@albert");
});

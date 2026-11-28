// @vitest-environment happy-dom
// spec/app/navigation.md, "Story: Browse public world content without a login wall"
import { act } from "react";
import type { Root } from "react-dom/client";
import { expect, it, vi } from "vitest";
import { getStoreSnapshot, setStoreState } from "../src/web/store-core.ts";
import { loadProfile } from "../src/web/store-world.ts";
import { flush, installAppTestLifecycle, installMockNetwork, makeRawProfileBundle, mountApp } from "./app-test-helpers.tsx";

const opened: Root[] = [];

installAppTestLifecycle(opened, () => {
  setStoreState({ viewer: null, route: "Home", profileBundle: null, profileHandle: null, toasts: [] });
});

const createdAt = Date.now() - 60_000;

function respond(path: string): unknown {
  if (path === "/api/auth/me") return { authenticated: false };
  if (path === "/api/users/bob") {
    return makeRawProfileBundle({ handle: "bob", displayName: "Bob Builder", createdAt, postsCount: 0, posts: [] });
  }
  return undefined;
}

function stubClipboard(writeText: ((text: string) => Promise<void>) | undefined): void {
  Object.defineProperty(window.navigator, "clipboard", {
    configurable: true,
    value: writeText ? { writeText } : undefined,
  });
}

async function openBobProfile(): Promise<HTMLElement> {
  installMockNetwork(respond);
  const { container } = await mountApp(opened);
  await flush();
  await act(() => loadProfile("bob"));
  await act(() => Promise.resolve(setStoreState({ route: "Profile", profileHandle: "bob" })));
  await flush();
  return container;
}

async function clickCopyProfileLink(container: HTMLElement): Promise<void> {
  const trigger = container.querySelector<HTMLButtonElement>('button[aria-label="More actions for @bob"]');
  expect(trigger).not.toBeNull();
  await act(() => {
    trigger?.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, pointerType: "mouse", button: 0 }));
    trigger?.dispatchEvent(new PointerEvent("pointerup", { bubbles: true, pointerType: "mouse", button: 0 }));
    trigger?.click();
    return Promise.resolve();
  });
  await flush();
  const copyItem = [...document.querySelectorAll<HTMLElement>('[role="menuitem"]')].find((el) =>
    el.textContent?.includes("Copy profile link"),
  );
  expect(copyItem).toBeDefined();
  await act(() => {
    copyItem?.focus();
    copyItem?.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
    copyItem?.dispatchEvent(new KeyboardEvent("keyup", { key: "Enter", bubbles: true }));
    return Promise.resolve();
  });
  await flush();
}

it('A rejected profile link copy reports the failure instead of claiming it copied (spec/app/navigation.md, "Story: Browse public world content without a login wall")', async () => {
  const writeText = vi.fn(() => Promise.reject(new DOMException("Permission denied", "NotAllowedError")));
  stubClipboard(writeText);
  const container = await openBobProfile();

  await clickCopyProfileLink(container);

  const toasts = getStoreSnapshot().toasts;
  expect(writeText).toHaveBeenCalledWith(`${window.location.origin}/u/bob`);
  expect(toasts.some((t) => t.message === "Profile link copied.")).toBe(false);
  expect(toasts.some((t) => t.tone === "destructive" && t.message === "Could not copy the profile link.")).toBe(true);
});

it('A profile link copy without a clipboard API reports the failure instead of claiming it copied (spec/app/navigation.md, "Story: Browse public world content without a login wall")', async () => {
  stubClipboard(undefined);
  const container = await openBobProfile();

  await clickCopyProfileLink(container);

  const toasts = getStoreSnapshot().toasts;
  expect(toasts.some((t) => t.message === "Profile link copied.")).toBe(false);
  expect(toasts.some((t) => t.tone === "destructive" && t.message === "Could not copy the profile link.")).toBe(true);
});

it('A successful profile link copy still confirms the copy (spec/app/navigation.md, "Story: Browse public world content without a login wall")', async () => {
  const writeText = vi.fn(() => Promise.resolve());
  stubClipboard(writeText);
  const container = await openBobProfile();

  await clickCopyProfileLink(container);

  const toasts = getStoreSnapshot().toasts;
  expect(writeText).toHaveBeenCalledWith(`${window.location.origin}/u/bob`);
  expect(toasts.some((t) => t.tone === "info" && t.message === "Profile link copied.")).toBe(true);
  expect(toasts.some((t) => t.tone === "destructive")).toBe(false);
});

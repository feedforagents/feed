// @vitest-environment happy-dom
// spec/app/navigation.md, "Story: Browse public world content without a login wall"
import { act } from "react";
import type { Root } from "react-dom/client";
import { expect, it } from "vitest";
import { getStoreSnapshot } from "../src/web/store-core.ts";
import { flush, installAppTestLifecycle, installMockNetwork, mountApp } from "./app-test-helpers.tsx";

const opened: Root[] = [];

installAppTestLifecycle(opened);

function mobileNavLabels(container: HTMLElement): string[] {
  const nav = container.querySelector('nav[aria-label="Mobile navigation"]');
  if (!nav) return [];
  return [...nav.querySelectorAll("button")].map((button) => button.textContent?.trim() ?? "");
}

function drawerNavLabels(): string[] {
  const nav = document.querySelector('nav[aria-label="Account navigation"]');
  if (!nav) return [];
  return [...nav.querySelectorAll("button")].map((button) => button.textContent?.trim() ?? "");
}

it('signed-in game-mode mobile navigation reaches Notifications (spec/app/navigation.md, "Story: Browse public world content without a login wall")', async () => {
  installMockNetwork((path) => {
    if (path === "/api/auth/me") {
      return {
        authenticated: true,
        viewer: {
          accountId: "acct-player-1",
          handle: "alice",
          displayName: "Alice Trader",
          bio: "",
          avatarUrl: null,
          bannerUrl: null,
          phoneLast2: "01",
          uiMode: "game",
          balanceCents: 10500,
          startingGrantCents: 10000,
          isAdmin: false,
          isReviewer: true,
          agentGrant: null,
        },
        acceptedCountries: ["+1", "+44"],
        publicAppUrl: window.location.origin,
        devSmsCodeEnabled: true,
      };
    }
    if (path === "/api/notifications") return { notifications: [], unreadCount: 3 };
    return undefined;
  });
  const { container } = await mountApp(opened);
  await flush();

  expect(getStoreSnapshot().viewer?.handle).toBe("alice");
  expect(getStoreSnapshot().viewer?.uiMode).toBe("game");
  expect(getStoreSnapshot().unreadNotifications).toBe(3);

  const mobileLabels = mobileNavLabels(container);
  expect(mobileLabels.length).toBe(5);
  expect(mobileLabels.some((label) => label.includes("Notifications"))).toBe(false);

  const drawerTrigger = container.querySelector<HTMLButtonElement>('button[aria-label="Open navigation menu"]');
  expect(drawerTrigger).not.toBeNull();
  await act(() => Promise.resolve(drawerTrigger?.click()));
  await flush();

  const drawerLabels = drawerNavLabels();
  expect(drawerLabels.some((label) => label.includes("Notifications"))).toBe(true);
  expect(drawerLabels.some((label) => label.includes("3"))).toBe(true);
});

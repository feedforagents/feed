// @vitest-environment happy-dom
// spec/app/navigation.md, "Story: Switch between Game mode and Social mode"
import { act } from "react";
import type { Root } from "react-dom/client";
import { expect, it } from "vitest";
import { setPlayMode } from "../src/web/store-auth.ts";
import { getStoreSnapshot, hasAtRiskOpenPositions, setStoreState } from "../src/web/store-core.ts";
import { loadPositionsSilent } from "../src/web/store-world.ts";
import { decodePositions } from "../src/web/types.ts";
import {
  flush,
  installAppTestLifecycle,
  installStubEventSource,
  makeViewerSession,
  mountApp,
  stubFetchByUrl,
} from "./app-test-helpers.tsx";

const opened: Root[] = [];
const mockState = { modeSaveFails: true };
let marketsCalls = 0;
const heldMarkets: { resolve: ((response: Response) => void) | null } = { resolve: null };

installAppTestLifecycle(opened, () => {
  mockState.modeSaveFails = true;
  marketsCalls = 0;
  heldMarkets.resolve = null;
  setStoreState({ viewer: null, positions: [], route: "Home", settingsTab: "profile", toasts: [] });
});

function installNetwork(options: { marketsFails?: boolean; socialOpenCount?: number; holdFirstMarkets?: boolean } = {}): void {
  stubFetchByUrl((url) => {
    const path = url.pathname;
    if (path === "/api/auth/me") {
      return Promise.resolve(
        Response.json({
          authenticated: true,
          viewer: makeViewerSession({ uiMode: "social", balanceCents: 10500, startingGrantCents: 10000 }),
          acceptedCountries: ["+1"],
          publicAppUrl: window.location.origin,
          devSmsCodeEnabled: true,
        }),
      );
    }
    if (path === "/api/auth/mode") {
      return Promise.resolve(
        mockState.modeSaveFails
          ? Response.json({ message: "Mode save failed" }, { status: 500 })
          : Response.json({ ok: true }),
      );
    }
    if (path === "/api/feed" || path === "/api/posts") return Promise.resolve(Response.json({ items: [], nextCursor: null }));
    if (path === "/api/chats") return Promise.resolve(Response.json({ chats: [] }));
    if (path === "/api/chats/invites") return Promise.resolve(Response.json({ invites: [] }));
    if (path === "/api/notifications") return Promise.resolve(Response.json({ items: [], unreadCount: 0 }));
    if (path === "/api/moderation/blocks" || path === "/api/moderation/mutes") return Promise.resolve(Response.json({ items: [] }));
    if (path === "/api/skills/hosts") {
      return Promise.resolve(Response.json({ skillUrl: `${window.location.origin}/SKILL.md`, mcpUrl: `${window.location.origin}/mcp`, hosts: [] }));
    }
    if (path === "/api/markets") {
      marketsCalls += 1;
      if (options.holdFirstMarkets && marketsCalls === 1) {
        return new Promise<Response>((resolve) => {
          heldMarkets.resolve = resolve;
        });
      }
      if (options.marketsFails) return Promise.resolve(Response.json({ message: "Markets unavailable" }, { status: 500 }));
      return Promise.resolve(Response.json({
        predictions: [],
        perps: [],
        positions: {
          predictionPositions: [],
          perpPositions: [],
          ...(options.socialOpenCount !== undefined ? { openPositionCount: options.socialOpenCount } : {}),
        },
      }));
    }
    if (path === "/api/trending") return Promise.resolve(Response.json({ trending: [] }));
    if (path === "/api/articles") return Promise.resolve(Response.json({ articles: [] }));
    return Promise.resolve(Response.json({}));
  });
  installStubEventSource();
}

function atRiskRainPosition() {
  return decodePositions({
    predictionPositions: [
      {
        marketId: "mkt-rain",
        side: "yes",
        shares: 1500,
        costBasisCents: 800,
        estimatedValueCents: 850,
        question: "Will it rain tomorrow?",
        yesPriceBps: 5700,
        noPriceBps: 4300,
        settledAt: null,
      },
    ],
  });
}

async function mountSettingsWithAtRiskPosition(): Promise<HTMLElement> {
  installNetwork();
  const { container } = await mountApp(opened);
  await flush();
  const positions = atRiskRainPosition();
  act(() => {
    setStoreState({
      route: "Settings",
      settingsTab: "appearance",
      viewer: makeViewerSession({ uiMode: "social", balanceCents: 10500, startingGrantCents: 10000 }),
      positions,
      toasts: [],
    });
  });
  await flush();
  return container;
}

function viewMarketsButton(container: HTMLElement): HTMLButtonElement {
  const button = [...container.querySelectorAll("button")].find((b) => b.textContent?.includes("View markets"));
  if (!button) {
    const s = getStoreSnapshot();
    throw new Error(
      `View markets button not found; route=${s.route} tab=${s.settingsTab} mode=${s.viewer?.uiMode ?? "null"} positions=${s.positions.length} text=${(container.textContent ?? "").slice(0, 400)}`,
    );
  }
  return button;
}

it('stays in Settings when returning to Game mode fails to save (spec/app/navigation.md, "Story: Switch between Game mode and Social mode")', async () => {
  const container = await mountSettingsWithAtRiskPosition();
  act(() => {
    viewMarketsButton(container).click();
  });
  await flush();
  const s = getStoreSnapshot();
  expect({
    route: s.route,
    uiMode: s.viewer?.uiMode ?? null,
    toastMessages: s.toasts.map((t) => t.message),
  }).toEqual({
    route: "Settings",
    uiMode: "social",
    toastMessages: ["Mode save failed"],
  });
});

it('opens Markets when returning to Game mode saves (spec/app/navigation.md, "Story: Switch between Game mode and Social mode")', async () => {
  mockState.modeSaveFails = false;
  const container = await mountSettingsWithAtRiskPosition();
  act(() => {
    viewMarketsButton(container).click();
  });
  await flush();
  const s = getStoreSnapshot();
  expect(s.route).toBe("Markets");
  expect(s.viewer?.uiMode).toBe("game");
});

it('a Social-mode markets reply with open positions keeps the at-risk notice visible (spec/app/navigation.md, "Story: Switch between Game mode and Social mode")', async () => {
  installNetwork({ socialOpenCount: 2 });
  const { container } = await mountApp(opened);
  await flush();
  act(() => {
    setStoreState({
      viewer: makeViewerSession({ uiMode: "social", balanceCents: 10500, startingGrantCents: 10000 }),
      positions: [],
      toasts: [],
    });
  });
  await act(() => loadPositionsSilent());
  await flush();
  const s = getStoreSnapshot();
  expect(s.socialOpenPositionCount).toBe(2);
  expect(hasAtRiskOpenPositions(s)).toBe(true);
  expect(container.textContent).toContain("Open positions active");
});

it('switching to Social mode keeps the last Game-mode positions list when open positions exist (spec/app/navigation.md, "Story: Switch between Game mode and Social mode")', async () => {
  mockState.modeSaveFails = false;
  installNetwork({ socialOpenCount: 2 });
  await mountApp(opened);
  await flush();
  const positions = atRiskRainPosition();
  act(() => {
    setStoreState({
      viewer: makeViewerSession({ uiMode: "game", balanceCents: 10500, startingGrantCents: 10000 }),
      positions,
      toasts: [],
    });
  });
  await flush();
  await act(() => setPlayMode("social"));
  await flush();
  const s = getStoreSnapshot();
  expect(s.viewer?.uiMode).toBe("social");
  expect(s.positions).toEqual(positions);
  expect(s.socialOpenPositionCount).toBe(2);
  expect(hasAtRiskOpenPositions(s)).toBe(true);
});

it('switching to Game mode after a Social boot surfaces a failed positions reload instead of an empty list (spec/app/navigation.md, "Story: Switch between Game mode and Social mode")', async () => {
  mockState.modeSaveFails = false;
  installNetwork({ marketsFails: true, socialOpenCount: 2 });
  await mountApp(opened);
  await flush();
  act(() => {
    setStoreState({
      viewer: makeViewerSession({ uiMode: "social", balanceCents: 10500, startingGrantCents: 10000 }),
      positions: [],
      socialOpenPositionCount: 2,
      toasts: [],
    });
  });
  await flush();
  await act(() => setPlayMode("game"));
  await flush();
  const s = getStoreSnapshot();
  expect(s.viewer?.uiMode).toBe("game");
  expect(s.positions).toEqual([]);
  expect(s.socialOpenPositionCount).toBe(2);
  expect(hasAtRiskOpenPositions(s)).toBe(true);
  expect(s.toasts.map((t) => t.message)).toContain("Couldn't load your open positions.");
});

it('a Social-mode silent positions reply that lands after switching to Game mode keeps the open positions (spec/app/navigation.md, "Story: Switch between Game mode and Social mode")', async () => {
  mockState.modeSaveFails = false;
  installNetwork({ marketsFails: true, socialOpenCount: 2, holdFirstMarkets: true });
  await mountApp(opened);
  await flush();
  const positions = atRiskRainPosition();
  act(() => {
    setStoreState({
      viewer: makeViewerSession({ uiMode: "social", balanceCents: 10500, startingGrantCents: 10000 }),
      positions,
      socialOpenPositionCount: 2,
      toasts: [],
    });
  });
  await flush();
  const silent = loadPositionsSilent();
  await flush();
  expect(marketsCalls).toBe(1);
  expect(heldMarkets.resolve).not.toBeNull();
  await act(() => setPlayMode("game"));
  await flush();
  const switched = getStoreSnapshot();
  expect(switched.viewer?.uiMode).toBe("game");
  expect(switched.positions).toEqual(positions);
  expect(switched.socialOpenPositionCount).toBe(2);
  await act(async () => {
    heldMarkets.resolve?.(
      Response.json({
        predictions: [],
        perps: [],
        positions: { predictionPositions: [], perpPositions: [], openPositionCount: 2 },
      }),
    );
    await silent;
  });
  await flush();
  const s = getStoreSnapshot();
  expect(s.positions).toEqual(positions);
  expect(s.socialOpenPositionCount).toBe(2);
  expect(hasAtRiskOpenPositions(s)).toBe(true);
  expect(s.toasts.map((t) => t.message)).not.toContain("Couldn't load your open positions.");
});

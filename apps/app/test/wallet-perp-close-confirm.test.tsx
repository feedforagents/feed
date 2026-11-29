// @vitest-environment happy-dom
// spec/markets/spotPerp.md, "Story: Open and close perpetuals up to 20x leverage"
import { act } from "react";
import type { Root } from "react-dom/client";
import { expect, it, vi } from "vitest";
import { setStoreState } from "../src/web/store-core.ts";
import { decodePositions } from "../src/web/types.ts";
import {
  findButtonByText,
  flush,
  installWalletAppTestLifecycle,
  mountWalletWithPositions,
  requestUrl,
} from "./app-test-helpers.tsx";

const opened: Root[] = [];

installWalletAppTestLifecycle(opened);

function rawPerpPosition(overrides: Record<string, unknown> = {}): Record<string, unknown> {
  return {
    id: "pos-perp-1",
    ticker: "SAMALT",
    side: "long",
    sizeCents: 25000,
    marginCents: 5000,
    leverage: 5,
    entryPriceCents: 10000,
    markPriceCents: 10000,
    liquidationPriceCents: 8250,
    status: "open",
    ...overrides,
  };
}

function mountWalletWithPerp(overrides: Record<string, unknown> = {}): Promise<HTMLElement> {
  return mountWalletWithPositions(opened, { perpPositions: [rawPerpPosition(overrides)] });
}

function recordCloseRequests(): string[] {
  const closes: string[] = [];
  const inner = globalThis.fetch;
  vi.stubGlobal("fetch", (input: RequestInfo | URL, init?: RequestInit) => {
    const path = requestUrl(input).pathname;
    if (path.includes("/perp/positions/") && path.endsWith("/close")) {
      closes.push(path);
    }
    return inner(input, init);
  });
  return closes;
}

async function openCloseDialog(container: HTMLElement): Promise<void> {
  const closeButton = [...container.querySelectorAll<HTMLButtonElement>("button")].find(
    (b) => b.textContent?.trim() === "Close",
  );
  if (!closeButton) throw new Error(`wallet Close button not found; text=${(container.textContent ?? "").slice(0, 400)}`);
  act(() => {
    closeButton.click();
  });
  await flush();
  expect(document.body.textContent).toContain("Confirm Close $SAMALT");
}

async function confirmClose(): Promise<void> {
  const confirm = findButtonByText("Confirm Trade");
  if (!confirm) throw new Error("Confirm Trade button not found");
  act(() => {
    confirm.click();
  });
  await flush();
}

function replaceLivePosition(overrides: Record<string, unknown>): void {
  act(() => {
    setStoreState({ positions: decodePositions({ perpPositions: [rawPerpPosition(overrides)] }) });
  });
}

it("closes the confirmed wallet perp position while it is unchanged apart from its mark price", async () => {
  const container = await mountWalletWithPerp();
  const closes = recordCloseRequests();
  await openCloseDialog(container);
  replaceLivePosition({ markPriceCents: 10100 });
  await flush();
  await confirmClose();
  expect(closes).toEqual(["/api/markets/perp/positions/pos-perp-1/close"]);
});

it("does not close a wallet perp position whose size changed while the confirmation was open", async () => {
  const container = await mountWalletWithPerp();
  const closes = recordCloseRequests();
  await openCloseDialog(container);
  replaceLivePosition({ sizeCents: 50000, marginCents: 10000 });
  await flush();
  await confirmClose();
  expect(closes).toEqual([]);
});

it("does not close a wallet perp position whose side flipped while the confirmation was open", async () => {
  const container = await mountWalletWithPerp();
  const closes = recordCloseRequests();
  await openCloseDialog(container);
  replaceLivePosition({ side: "short" });
  await flush();
  await confirmClose();
  expect(closes).toEqual([]);
});

it("does not close a replacement wallet perp position after the confirmed one was replaced", async () => {
  const container = await mountWalletWithPerp();
  const closes = recordCloseRequests();
  await openCloseDialog(container);
  replaceLivePosition({ id: "pos-perp-2" });
  await flush();
  await confirmClose();
  expect(closes).toEqual([]);
});

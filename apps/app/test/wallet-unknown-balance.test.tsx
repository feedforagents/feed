// @vitest-environment happy-dom
// spec/app/navigation.md, "Story: Switch between Game mode and Social mode"
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { expect, it } from "vitest";
import { setStoreState } from "../src/web/store-core.ts";
import { WalletScreen } from "../src/web/screens/GameScreens.tsx";
import { flush, installAppTestLifecycle, makeViewerSession } from "./app-test-helpers.tsx";

const opened: Root[] = [];

installAppTestLifecycle(opened, () => {
  setStoreState({
    viewer: null,
    viewerBalanceKnown: false,
    economy: null,
    economyLoading: false,
  });
});

async function mountWalletScreen(): Promise<HTMLElement> {
  const container = document.body.appendChild(document.createElement("div"));
  const root = createRoot(container);
  opened.push(root);
  await act(() => Promise.resolve(root.render(<WalletScreen />)));
  await flush();
  return container;
}

it('shows skeletons instead of a fake zero balance when the economy is unavailable and the balance is unknown (spec/app/navigation.md, "Story: Switch between Game mode and Social mode")', async () => {
  setStoreState({
    viewer: makeViewerSession({ balanceCents: 0, startingGrantCents: 0, uiMode: "game" }),
    viewerBalanceKnown: false,
    economy: null,
    economyLoading: false,
  });
  const container = await mountWalletScreen();
  expect(container.querySelector('[aria-busy="true"]')).not.toBeNull();
  expect(container.textContent ?? "").not.toContain("0 pts");
  expect(container.textContent ?? "").not.toContain("Starting capital: 0 pts");
});

it('shows the real viewer balance when the economy is unavailable but the balance is known (spec/app/navigation.md, "Story: Switch between Game mode and Social mode")', async () => {
  setStoreState({
    viewer: makeViewerSession({ balanceCents: 10500, startingGrantCents: 10000, uiMode: "game" }),
    viewerBalanceKnown: true,
    economy: null,
    economyLoading: false,
  });
  const container = await mountWalletScreen();
  expect(container.querySelector('[aria-busy="true"]')).toBeNull();
  expect(container.textContent ?? "").toContain("Cash (Spendable)105 pts");
});

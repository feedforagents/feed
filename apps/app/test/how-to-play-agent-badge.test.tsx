// @vitest-environment happy-dom
// spec/app/navigation.md, "Story: Browse public world content without a login wall"
import { act } from "react";
import type { Root } from "react-dom/client";
import { expect, it } from "vitest";
import { setStoreState } from "../src/web/store-core.ts";
import { flush, installAppTestLifecycle, installMockNetwork, makeViewerSession, mountApp } from "./app-test-helpers.tsx";

const opened: Root[] = [];

installAppTestLifecycle(opened, () => {
  setStoreState({ viewer: null, route: "Home" });
});

const connectedGrant = {
  grantId: "grant-1",
  clientName: "Claude",
  scopes: { read: true, socialWrite: true, messages: true, trade: false },
  connectedAt: "Dec 4, 2026",
  lastUsedAt: "Dec 4, 2026",
};

async function openHowToPlay(container: HTMLElement, viewer: ReturnType<typeof makeViewerSession> | null) {
  await act(() =>
    Promise.resolve(setStoreState({ viewer, route: "HowToPlay" })),
  );
  await flush();
  expect(container.textContent).toContain("Play from Your Own AI Agent");
}

it("How to Play hides the active-agent badge when no agent is connected", async () => {
  installMockNetwork(() => undefined);
  const { container } = await mountApp(opened);
  await flush();

  await openHowToPlay(container, makeViewerSession({ agentGrant: null }));
  expect(container.textContent).not.toContain("1 active agent");

  await openHowToPlay(container, null);
  expect(container.textContent).not.toContain("1 active agent");
});

it("How to Play shows the active-agent badge when an agent grant is connected", async () => {
  installMockNetwork(() => undefined);
  const { container } = await mountApp(opened);
  await flush();

  await openHowToPlay(container, makeViewerSession({ agentGrant: connectedGrant }));
  expect(container.textContent).toContain("1 active agent");
});

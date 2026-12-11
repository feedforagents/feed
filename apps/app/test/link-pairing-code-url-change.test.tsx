// @vitest-environment happy-dom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { expect, it } from "vitest";
import { LinkScreen } from "../src/web/screens/AuthScreens.tsx";
import { setStoreState } from "../src/web/store-core.ts";
import { flush, installAppTestLifecycle, installMockNetwork } from "./app-test-helpers.tsx";

const opened: Root[] = [];
installAppTestLifecycle(opened);

function pairingInput(container: HTMLElement): HTMLInputElement {
  const found = container.querySelector<HTMLInputElement>("#device-user-code");
  if (!found) throw new Error("pairing code input not found");
  return found;
}

it('the pairing code follows the /link URL when history moves to another pairing link (spec/auth/oauth.md, "Story: Authorize headless agents through RFC 8628 device flow at `/link`")', async () => {
  installMockNetwork(() => undefined);
  setStoreState({ viewer: null, deviceLookup: null, linkError: null, linkStatus: null });

  window.history.replaceState(null, "", "/link?userCode=aaaa-1111");
  const container = document.body.appendChild(document.createElement("div"));
  const root = createRoot(container);
  opened.push(root);
  await act(() => Promise.resolve(root.render(<LinkScreen />)));
  await flush();
  expect(pairingInput(container).value).toBe("AAAA-1111");

  window.history.pushState(null, "", "/link?userCode=bbbb-2222");
  await act(() => Promise.resolve(root.render(<LinkScreen />)));
  await flush();
  expect(pairingInput(container).value).toBe("BBBB-2222");
});

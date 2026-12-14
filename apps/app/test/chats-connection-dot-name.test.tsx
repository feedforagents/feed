// @vitest-environment happy-dom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { expect, it } from "vitest";
import { ChatsScreen } from "../src/web/screens/ChatsScreen.tsx";
import { setStoreState } from "../src/web/store-core.ts";
import { flush, installAppTestLifecycle, installMockNetwork } from "./app-test-helpers.tsx";

const opened: Root[] = [];
installAppTestLifecycle(opened);

it("the chat connection dot exposes its Connected/Reconnecting name (spec/social/messaging.md)", async () => {
  installMockNetwork(() => undefined);

  const container = document.body.appendChild(document.createElement("div"));
  const root = createRoot(container);
  opened.push(root);
  await act(() => Promise.resolve(root.render(<ChatsScreen />)));
  await flush();

  act(() => {
    setStoreState({ sseConnected: true, chats: [], chatsLoading: false });
  });
  await flush();
  // Naming a generic <span> is prohibited in ARIA, so the label only
  // reaches assistive tech when the dot carries a naming role.
  expect(container.querySelector('[role="img"][aria-label="Connected"]')).not.toBeNull();

  act(() => {
    setStoreState({ sseConnected: false });
  });
  await flush();
  expect(container.querySelector('[role="img"][aria-label="Reconnecting"]')).not.toBeNull();
  expect(container.querySelector('[aria-label="Connected"]')).toBeNull();
});

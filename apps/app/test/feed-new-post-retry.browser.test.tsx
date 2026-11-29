import { act } from "react";
import type { Root } from "react-dom/client";
import { expect, it } from "vitest";
import { page, userEvent } from "vitest/browser";
import { eventSources, findButtonByText, installAppTestLifecycle, installMockNetwork, makeRawPost, mountApp } from "./app-test-helpers.tsx";
import { reconnectRealtime } from "../src/web/store.ts";

const opened: Root[] = [];
installAppTestLifecycle(opened);
it('Retries showing new posts after a temporary feed failure (spec/app/navigation.md, "Story: Browse public world content without a login wall")', async () => {
  const now = Date.now();
  const posts = Array.from({ length: 26 }, (_, i) => makeRawPost(now - i * 1000 - 1000, {
    id: `neighborhood-${i + 1}`,
    content: `Neighborhood update ${i + 1}`,
  }));
  const newPost = makeRawPost(now, { id: "neighborhood-new", content: "New neighborhood update" });
  let refreshes = 0;
  let phase: "initial" | "offline" | "recovered" = "initial";
  installMockNetwork((path, url) => {
    if (path === "/api/auth/me") return { authenticated: false, viewer: null };
    if (path !== "/api/feed") return undefined;
    if (url.searchParams.has("cursor")) return { items: posts.slice(25), nextCursor: null };
    if (phase !== "initial") refreshes++;
    if (phase === "offline") return Response.json({ message: "Temporary refresh failure" }, { status: 503 });
    return {
      items: phase === "recovered" ? [newPost, ...posts.slice(0, 24)] : posts.slice(0, 25),
      nextCursor: "neighborhood-next",
    };
  });

  await mountApp(opened);
  await act(async () => { await userEvent.click(page.getByRole("button", { name: "Load more", exact: true })); });
  await expect.element(page.getByText("Neighborhood update 26", { exact: true })).toBeInTheDocument();
  await act(() => reconnectRealtime());
  const stream = eventSources.at(-1);
  if (!stream) throw new Error("No simulated local event stream");
  await act(() => stream.dispatchEvent(new MessageEvent("post.created", {
    data: JSON.stringify({ type: "post.created", postId: "neighborhood-new" }),
  })));
  const showNew = page.getByRole("button", { name: "Show 1 new post", exact: true });
  await expect.element(showNew).toBeEnabled();
  phase = "offline";
  await act(async () => { await userEvent.click(showNew); });
  await expect.poll(() => refreshes).toBe(1);
  await expect.element(page.getByText("Neighborhood update 26", { exact: true })).toBeInTheDocument();
  await expect.element(page.getByText("Temporary refresh failure", { exact: true })).toBeInTheDocument();
  const retry = findButtonByText("Show 1 new post");
  expect(retry, "The retry control remains after the refresh has failed").toBeDefined();
  expect(retry?.disabled).toBe(false);
  phase = "recovered";
  await act(async () => { await userEvent.click(showNew); });
  await expect.element(page.getByText("New neighborhood update", { exact: true })).toBeInTheDocument();
  await expect.element(showNew).not.toBeInTheDocument();
});

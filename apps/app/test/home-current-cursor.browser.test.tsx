// spec/app/navigation.md, "Story: Browse public world content without a login wall"
import { act } from "react";
import type { Root } from "react-dom/client";
import { expect, it, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { installAppTestLifecycle, installMockNetwork, makeRawPost, mountApp } from "./app-test-helpers.tsx";

const opened: Root[] = [];
installAppTestLifecycle(opened);

it('Lets readers load the current Home page while a previous cursor is still pending (spec/app/navigation.md, "Story: Browse public world content without a login wall")', async () => {
  const oldLead = makeRawPost(Date.now(), { id: "old-lead", content: "Original neighborhood headline" });
  const newLead = makeRawPost(Date.now(), { id: "new-lead", content: "Refreshed neighborhood headline" });
  const oldPage = makeRawPost(Date.now() - 60000, { id: "old-page", content: "Old cursor only" });
  const newPage = makeRawPost(Date.now() - 45000, { id: "new-page", content: "More from the refreshed feed" });
  let refreshed = false;
  let firstCursorStarted = false;
  let newCursorStarted = false;
  let releaseOldPage: () => void = () => undefined;
  const holdOldPage = new Promise<Response>((resolve) => {
    releaseOldPage = () => resolve(Response.json({ items: [oldPage], nextCursor: null }));
  });
  let releaseNewPage: () => void = () => undefined;
  const holdNewPage = new Promise<Response>((resolve) => {
    releaseNewPage = () => resolve(Response.json({ items: [newPage], nextCursor: null }));
  });
  installMockNetwork((path) => {
    if (path === "/api/auth/me") return { authenticated: false, viewer: null };
    if (path !== "/api/feed") return undefined;
    return refreshed
      ? { items: [newLead], nextCursor: "new-page" }
      : { items: [oldLead], nextCursor: "old-page" };
  });
  const fixtureFetch = globalThis.fetch;
  vi.stubGlobal("fetch", (input: RequestInfo | URL, init?: RequestInit) => {
    const url = new URL(input instanceof Request ? input.url : input.toString(), location.origin);
    if (url.pathname === "/api/feed" && url.searchParams.get("cursor") === "old-page") {
      firstCursorStarted = true;
      return holdOldPage;
    }
    if (url.pathname === "/api/feed" && url.searchParams.get("cursor") === "new-page") {
      newCursorStarted = true;
      return holdNewPage;
    }
    return fixtureFetch(input, init);
  });

  try {
    await mountApp(opened);
    const main = page.getByRole("main");
    await expect.element(main.getByText("Original neighborhood headline", { exact: true })).toBeInTheDocument();
    await act(() => userEvent.click(main.getByRole("button", { name: "Load more", exact: true })));
    expect(firstCursorStarted).toBe(true);
    await act(() => userEvent.click(page.getByRole("button", { name: "Explore", exact: true }).first()));
    await expect.element(main.getByLabelText("Search Feed")).toBeInTheDocument();
    refreshed = true;
    await act(() => userEvent.click(page.getByRole("button", { name: "Home", exact: true }).first()));
    await expect.element(main.getByText("Refreshed neighborhood headline", { exact: true })).toBeInTheDocument();
    const more = main.getByRole("button", { name: "Load more", exact: true });
    await expect.element(more, { timeout: 1500 }).toBeEnabled();
    await act(() => userEvent.click(more));
    expect(newCursorStarted).toBe(true);
    await expect.element(more).toBeDisabled();
    await act(async () => {
      releaseOldPage();
      await holdOldPage;
    });
    await expect.element(more).toBeDisabled();
    await expect.element(main.getByText("Old cursor only", { exact: true })).not.toBeInTheDocument();
    await act(async () => {
      releaseNewPage();
      await holdNewPage;
    });
    await expect.element(main.getByText("More from the refreshed feed", { exact: true })).toBeInTheDocument();
  } finally {
    await act(async () => {
      releaseOldPage();
      releaseNewPage();
      await Promise.all([holdOldPage, holdNewPage]);
    });
  }
  await expect.element(page.getByRole("main").getByText("Old cursor only", { exact: true })).not.toBeInTheDocument();
});

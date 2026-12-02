// @vitest-environment happy-dom
import { act } from "react";
import type { Root } from "react-dom/client";
import { afterEach, expect, it, vi } from "vitest";
import { reconnectRealtime } from "../src/web/store.ts";
import { eventSources, findButtonByText, flush, installAppTestLifecycle, installMockNetwork, makeRawPost, mountApp } from "./app-test-helpers.tsx";

const opened: Root[] = [];
installAppTestLifecycle(opened);
afterEach(() => vi.restoreAllMocks());

it('Keeps new Feed posts reachable after a failed refresh (spec/app/navigation.md, "Story: Browse public world content without a login wall")', async () => {
  const createdAt = Date.UTC(2026, 8, 30, 15, 5);
  const now = createdAt + 86_400_000;
  const localDate = new Intl.DateTimeFormat("sv-SE", {
    year: "numeric", month: "2-digit", day: "2-digit",
  }).format(createdAt);
  const recent = "Posted 23 hours and 59 minutes ago";
  const boundary = "Posted exactly 24 hours ago";
  const older = "Posted 24 hours and one minute ago";
  const undated = "Post with no timestamp";
  const missing = makeRawPost(0, { id: "undated", content: undated });
  delete missing.createdAt;
  vi.spyOn(Date, "now").mockReturnValue(now);
  const stale = makeRawPost(now - 1000, { id: "seed-old", content: "First neighborhood update" });
  const fresh = makeRawPost(Date.now(), { id: "seed-new", content: "New neighborhood update" });
  const label = "Show 1 new post";
  let requests = 0;
  let phase: "initial" | "offline" | "recovered" = "initial";

  const ageFixtures = [
    makeRawPost(createdAt + 60_000, { id: "recent", content: recent }),
    makeRawPost(createdAt, { id: "boundary", content: boundary }),
    makeRawPost(createdAt - 60_000, { id: "older", content: older }),
    missing,
  ];
  installMockNetwork(path => {
    if (path === "/api/auth/me") return { authenticated: false, viewer: null };
    if (path !== "/api/feed") return undefined;
    requests += 1;
    if (phase === "offline") return Response.json({ message: "Temporary refresh failure" }, { status: 503 });
    return { items: phase === "recovered" ? [fresh, stale, ...ageFixtures] : [stale, ...ageFixtures], nextCursor: null };
  });

  const { container } = await mountApp(opened);
  await flush();
  expect(document.body.textContent).toContain("First neighborhood update");
  const timestamp = (content: string) => {
    const card = [...container.querySelectorAll("article")].find(article => article.textContent?.includes(content));
    expect(card, `Feed card for ${content}`).toBeDefined();
    const stamp = [...(card?.querySelectorAll("span") ?? [])].find(span => /^· (\d+h|\d{4}-\d{2}-\d{2}|just now)$/.test(span.textContent ?? ""));
    return stamp?.textContent?.slice(2);
  };
  expect([timestamp(recent), timestamp(boundary), timestamp(older), timestamp(undated)]).toEqual([
    "23h", localDate, localDate, "just now",
  ]);

  act(() => reconnectRealtime());
  await flush();
  const stream = eventSources.at(-1);
  if (!stream) throw new Error("No simulated local event stream");
  vi.stubGlobal("scrollY", 240);
  await act(() => stream.dispatchEvent(new MessageEvent("post.created", {
    data: JSON.stringify({ type: "post.created", postId: "seed-new" }),
  })));

  const showNew = findButtonByText(label);
  expect(showNew).toBeDefined();
  phase = "offline";
  const before = requests;
  await act(() => Promise.resolve(showNew?.click()));
  await flush();
  expect(requests).toBe(before + 1);
  expect(document.body.textContent).toContain("First neighborhood update");
  expect(document.body.textContent).not.toContain("New neighborhood update");

  const retry = findButtonByText(label);
  expect(retry, "The retry control remains after the refresh has failed").toBeDefined();
  expect(retry?.disabled).toBe(false);
  phase = "recovered";
  await act(() => Promise.resolve(retry?.click()));
  await flush();
  expect(requests).toBe(before + 2);
  expect(document.body.textContent).toContain("New neighborhood update");
  expect(findButtonByText(label)).toBeUndefined();
});

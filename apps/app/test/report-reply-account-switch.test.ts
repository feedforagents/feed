// @vitest-environment happy-dom
// spec/social/moderation.md, "Story: Block, mute, follow, and report users or posts"
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { getStoreSnapshot, setStoreState } from "../src/web/store-core.ts";
import { submitReport } from "../src/web/store-world.ts";
import { makeViewerSession, stubFetchByUrl } from "./app-test-helpers.tsx";

const alice = makeViewerSession({ displayName: "Alice" });
const carol = makeViewerSession({ accountId: "carol", handle: "carol", displayName: "Carol" });

beforeEach(() => {
  setStoreState({ viewer: alice, statusMessage: null, errorMessage: null, toasts: [] });
});

afterEach(() => {
  vi.unstubAllGlobals();
});

it("drops a report reply that lands after an account switch", async () => {
  let resolveReport!: (res: Response) => void;
  const pending = new Promise<Response>((resolve) => { resolveReport = resolve; });
  stubFetchByUrl((url, init) => {
    if (url.pathname === "/api/reports" && (init?.method ?? "GET") === "POST") return pending;
    return Promise.resolve(Response.json({}, { status: 404 }));
  }, "http://localhost");

  const submitted = submitReport("post", "post-a", "spam");
  setStoreState({ viewer: carol, statusMessage: null, errorMessage: null, toasts: [] });
  resolveReport(Response.json({ id: "report-1", status: "open" }));

  await expect(submitted).resolves.toBe(false);
  expect(getStoreSnapshot().statusMessage).toBeNull();
  expect(getStoreSnapshot().errorMessage).toBeNull();
});

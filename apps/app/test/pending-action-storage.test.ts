// @vitest-environment happy-dom
// spec/app/onboarding.md, "Story: Queue gated actions in the JoinSheet and dismiss the first-visit explainer"
import { beforeEach, expect, test } from "vitest";
import { readPersistedPendingAction } from "../src/web/store-core.ts";

const KEY = "feed:pending-action";
const perp = { kind: "trade_perp", ticker: "BTC", side: "long", marginPts: 10, leverage: 5, label: "open $BTC long perp" };

beforeEach(() => {
  localStorage.clear();
});

test("a fresh, well-formed persisted pending action is read back for replay after sign-in", () => {
  localStorage.setItem(KEY, JSON.stringify({ savedAt: Date.now(), action: perp }));
  expect(readPersistedPendingAction()).toEqual(perp);
  localStorage.setItem(KEY, JSON.stringify({ savedAt: Date.now(), action: { kind: "navigate", path: "/chats", label: "open Chats" } }));
  expect(readPersistedPendingAction()).toEqual({ kind: "navigate", path: "/chats", label: "open Chats" });
});

test("a persisted pending action stamped in the future does not outlive its TTL", () => {
  localStorage.setItem(KEY, JSON.stringify({ savedAt: Date.now() + 24 * 60 * 60 * 1000, action: perp }));
  expect(readPersistedPendingAction()).toBeNull();
  expect(localStorage.getItem(KEY)).toBeNull();
});

test("a persisted pending action whose fields do not match its kind is not replayed", () => {
  const malformed: unknown[] = [
    { ...perp, marginPts: "10" },
    { ...perp, leverage: null },
    { kind: "trade_prediction", marketId: "m1", action: "Buy", side: "maybe", amountPts: 5, label: "buy" },
    { kind: "like", postId: "p1", currentlyLiked: "yes", label: "like this post" },
    { kind: "navigate", path: "https://example.com/", label: "go" },
    { kind: "wire_money", label: "x" },
  ];
  for (const action of malformed) {
    localStorage.setItem(KEY, JSON.stringify({ savedAt: Date.now(), action }));
    expect(readPersistedPendingAction()).toBeNull();
    expect(localStorage.getItem(KEY)).toBeNull();
  }
});

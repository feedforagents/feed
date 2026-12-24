// @vitest-environment happy-dom
// spec/app/onboarding.md, "Story: Queue gated actions in the JoinSheet and dismiss the first-visit explainer"
import { beforeEach, describe, expect, it } from "vitest";
import { readPersistedPendingAction } from "../src/web/store-core.ts";

const KEY = "feed:pending-action";
const ACTION = { kind: "navigate", path: "/markets", label: "open markets" };

beforeEach(() => {
  localStorage.clear();
});

describe("persisted pending action expiry", () => {
  it('discards a pending action saved in the future (spec/app/onboarding.md, "Story: Queue gated actions in the JoinSheet and dismiss the first-visit explainer")', () => {
    localStorage.setItem(
      KEY,
      JSON.stringify({ savedAt: Date.now() + 60_000, action: ACTION }),
    );
    expect(readPersistedPendingAction()).toBeNull();
    expect(localStorage.getItem(KEY)).toBeNull();
  });

  it('keeps a fresh pending action (spec/app/onboarding.md, "Story: Queue gated actions in the JoinSheet and dismiss the first-visit explainer")', () => {
    localStorage.setItem(
      KEY,
      JSON.stringify({ savedAt: Date.now(), action: ACTION }),
    );
    expect(readPersistedPendingAction()).toEqual(ACTION);
  });
});

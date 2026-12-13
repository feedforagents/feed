// @vitest-environment happy-dom
// spec/app/onboarding.md, "Story: Queue gated actions in the JoinSheet and dismiss the first-visit explainer"
import { beforeEach, describe, expect, it } from "vitest";
import { getStoreSnapshot, setStoreState } from "../src/web/store-core.ts";
import { storeActions } from "../src/web/store.ts";
import { parseLocation } from "../src/web/routes.ts";

beforeEach(() => {
  setStoreState({
    viewer: null,
    pendingAction: null,
    joinSheetOpen: false,
    joinError: null,
  });
});

describe("route params with trailing punctuation", () => {
  it("reads side=no! as NO and tab=profile! as the profile tab", () => {
    expect(parseLocation("/markets/predictions/mkt-1", "?side=no!").marketSide).toBe("NO");
    expect(parseLocation("/settings", "?tab=profile!").settingsTab).toBe("profile");
    expect(parseLocation("/markets/predictions/mkt-1", "?side=no1").marketSide).toBeNull();
    expect(parseLocation("/settings", "?tab=profile2").settingsTab).toBeNull();
  });
});

describe("signed-out prediction quick trade", () => {
  it('queues the market destination when a signed-out visitor taps BUY NO (spec/app/onboarding.md, "Story: Queue gated actions in the JoinSheet and dismiss the first-visit explainer")', () => {
    storeActions.openPredictionQuickTrade("mkt-1", "no");
    const s = getStoreSnapshot();
    expect(s.joinSheetOpen).toBe(true);
    expect(s.pendingAction).toEqual({
      kind: "navigate",
      path: "/markets/predictions/mkt-1?side=no",
      label: "trade NO on this market",
    });
  });

  it('queues the YES side when a signed-out visitor taps BUY YES (spec/app/onboarding.md, "Story: Queue gated actions in the JoinSheet and dismiss the first-visit explainer")', () => {
    storeActions.openPredictionQuickTrade("mkt-2", "yes");
    const s = getStoreSnapshot();
    expect(s.joinSheetOpen).toBe(true);
    expect(s.pendingAction).toEqual({
      kind: "navigate",
      path: "/markets/predictions/mkt-2?side=yes",
      label: "trade YES on this market",
    });
  });
});

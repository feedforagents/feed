// spec/app/navigation.md, "Route navigation respects public visibility, mode hiding, and auth gates"
import { describe, expect, it } from "vitest";
import { parseLocation } from "../src/web/routes.ts";

describe("parseLocation perp tickers", () => {
  it("reads the cashtag spelling of a perp ticker as the market it names", () => {
    for (const [pathname, search] of [
      ["/markets/perps/$BTC", ""],
      ["/markets/perps/%24btc", ""],
      ["/markets/perps/$$BTC", ""],
      ["/markets", "?ticker=$BTC"],
      ["/markets", "?ticker=%24btc"],
    ] as const) {
      const parsed = parseLocation(pathname, search);
      expect(parsed.route).toBe("Markets");
      expect(parsed.queryTicker).toBe("BTC");
      expect(parsed.marketId).toBe("BTC");
      expect(parsed.marketKind).toBe("perp");
    }
  });

  it("reads a bare cashtag prefix as no ticker at all", () => {
    for (const [pathname, search] of [
      ["/markets/perps/$", ""],
      ["/markets/perps/$%20BTC", ""],
      ["/markets", "?ticker=$"],
      ["/markets", "?ticker=%24"],
    ] as const) {
      const parsed = parseLocation(pathname, search);
      expect(parsed.route).toBe("Markets");
      expect(parsed.queryTicker).toBeNull();
      expect(parsed.marketId).toBeNull();
      expect(parsed.marketKind).toBeNull();
    }
  });

  it("keeps the plain ticker spelling as it was", () => {
    const parsed = parseLocation("/markets/perps/btc", "");
    expect(parsed.queryTicker).toBe("BTC");
    expect(parsed.marketId).toBe("BTC");
    expect(parsed.marketKind).toBe("perp");
  });
});

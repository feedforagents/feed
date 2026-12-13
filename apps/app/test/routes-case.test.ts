// @vitest-environment happy-dom
// spec/app/navigation.md, "Route navigation respects public visibility, mode hiding, and auth gates"
import { describe, expect, it } from "vitest";
import { parseLocation } from "../src/web/routes.ts";

describe("parseLocation static segment case", () => {
  it("reads a capitalised static route as the route it names, canonicalising to lower case", () => {
    const explore = parseLocation("/Explore", "?q=ai");
    expect(explore.route).toBe("Explore");
    expect(explore.exploreQuery).toBe("ai");
    expect(explore.canonicalPath).toBe("/explore?q=ai");
    expect(explore.replaceCanonical).toBe(true);

    expect(parseLocation("/MARKETS", "").route).toBe("Markets");
    expect(parseLocation("/LeaderBoard", "").route).toBe("Leaderboard");
    expect(parseLocation("/Settings", "?tab=profile").settingsTab).toBe("profile");
    expect(parseLocation("/FEED", "").route).toBe("Home");
    expect(parseLocation("/OAuth/Authorize", "").route).toBe("OAuthConsent");
  });

  it("reads a capitalised dynamic prefix while keeping the id's own case", () => {
    const post = parseLocation("/Post/AbC123", "");
    expect(post.route).toBe("PostDetail");
    expect(post.postId).toBe("AbC123");
    expect(post.canonicalPath).toBe("/post/AbC123");
    expect(post.replaceCanonical).toBe(true);

    const perp = parseLocation("/Markets/Perps/btc", "");
    expect(perp.route).toBe("Markets");
    expect(perp.queryTicker).toBe("BTC");
    expect(perp.canonicalPath).toBe("/markets/perps/btc");

    const profile = parseLocation("/U/Alice", "");
    expect(profile.route).toBe("Profile");
    expect(profile.profileHandle).toBe("Alice");
    expect(profile.canonicalPath).toBe("/u/Alice");
  });

  it("leaves already-canonical and unknown paths as before", () => {
    const explore = parseLocation("/explore", "");
    expect(explore.canonicalPath).toBe("/explore");
    expect(explore.replaceCanonical).toBe(false);
    expect(parseLocation("/post/AbC123", "").replaceCanonical).toBe(false);
    const unknown = parseLocation("/Nope", "");
    expect(unknown.route).toBe("Home");
    expect(unknown.canonicalPath).toBe("/");
    expect(unknown.replaceCanonical).toBe(true);
  });
});

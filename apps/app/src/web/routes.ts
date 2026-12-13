// spec/app/navigation.md, "Route navigation respects public visibility, mode hiding, and auth gates"
import type { AppNavRoute } from "@repo/ui";
import type { AppRoute, PublicTarget } from "../../gen/app__navigation.ts";

export type SettingsTabId = "profile" | "appearance" | "agent" | "privacy" | "account";

export interface ParsedLocation {
  readonly route: AppRoute;
  readonly profileHandle: string | null;
  readonly postId: string | null;
  readonly articleId: string | null;
  readonly trendingTag: string | null;
  readonly exploreQuery: string | null;
  readonly queryTicker: string | null;
  readonly marketId: string | null;
  readonly marketKind: "prediction" | "perp" | null;
  readonly marketSide: "YES" | "NO" | null;
  readonly walletView: boolean;
  readonly settingsTab: SettingsTabId | null;
  readonly chatId: string | null;
  readonly emailMagicToken: string | null;
  readonly canonicalPath: string;
  readonly replaceCanonical: boolean;
}

function decodePart(raw: string): string {
  try {
    return decodeURIComponent(raw).trim();
  } catch {
    return raw.trim();
  }
}

export function routeToPath(route: AppRoute, options?: {
  readonly profileHandle?: string | null;
  readonly postId?: string | null;
  readonly articleId?: string | null;
  readonly walletView?: boolean;
}): string {
  switch (route) {
    case "Home":
      return "/";
    case "Explore":
      return options?.articleId ? `/article/${encodeURIComponent(options.articleId)}` : "/explore";
    case "Markets":
      return options?.walletView ? "/wallet" : "/markets";
    case "Leaderboard":
      return "/leaderboard";
    case "PostDetail":
      return options?.postId ? `/post/${encodeURIComponent(options.postId)}` : "/";
    case "Chats":
      return "/chats";
    case "Notifications":
      return "/notifications";
    case "Profile":
      return options?.profileHandle ? `/u/${encodeURIComponent(options.profileHandle)}` : "/profile";
    case "Settings":
      return "/settings";
    case "HowToPlay":
      return "/how-to-play";
    case "Link":
      return "/link";
    case "OAuthConsent":
      return "/oauth/authorize";
    case "AuthEmail":
      return "/auth/email";
    case "Admin":
      return "/admin";
  }
}

export function toAppNavRoute(route: AppRoute, options?: { readonly walletView?: boolean }): AppNavRoute {
  if (route === "Markets" && options?.walletView) {
    return "Wallet";
  }
  switch (route) {
    case "Home":
    case "Explore":
    case "Markets":
    case "Leaderboard":
    case "Chats":
    case "Notifications":
    case "Profile":
    case "Settings":
    case "HowToPlay":
      return route;
    case "PostDetail":
    case "AuthEmail":
    case "Admin":
      return "Home";
    case "Link":
    case "OAuthConsent":
      return "Settings";
  }
}

export function toPublicTarget(route: AppRoute): PublicTarget | null {
  switch (route) {
    case "Home":
    case "Explore":
    case "PostDetail":
      return "ViewFeed";
    case "Profile":
      return "ViewProfile";
    case "Markets":
      return "ViewMarket";
    case "Leaderboard":
      return "ViewLeaderboard";
    case "HowToPlay":
      return "ViewHowToPlay";
    case "Chats":
    case "Notifications":
    case "Settings":
    case "Link":
    case "OAuthConsent":
    case "AuthEmail":
    case "Admin":
      return null;
  }
}

function parseSettingsTab(raw: string | null): SettingsTabId | null {
  if (raw === "profile" || raw === "appearance" || raw === "agent" || raw === "privacy" || raw === "account") {
    return raw;
  }
  if (raw === "moderation") return "privacy";
  return null;
}

export function parseLocation(pathname: string, search: string): ParsedLocation {
  const cleanPath = pathname.replace(/\/+$/u, "") || "/";
  // Static route segments are read case-insensitively ("/Explore" is the
  // Explore route, not an unknown path that falls back home); a dynamic
  // final segment (post/article/market id, handle) keeps its own case.
  const lowerPath = cleanPath.toLowerCase();
  const lastSlash = cleanPath.lastIndexOf("/");
  const dynamicPrefix = /^\/(?:post|comment|article|trending|markets\/perps|markets\/predictions|u\/id|u|actors|orgs|profile)\//iu;
  const canonicalBasePath = dynamicPrefix.test(cleanPath)
    ? `${cleanPath.slice(0, lastSlash).toLowerCase()}${cleanPath.slice(lastSlash)}`
    : lowerPath;
  const staticCaseDiffers = canonicalBasePath !== cleanPath;
  const params = new URLSearchParams(search);
  const exploreQuery = params.get("q");
  const settingsTab = parseSettingsTab(params.get("tab"));

  const base: ParsedLocation = {
    route: "Home",
    profileHandle: null,
    postId: null,
    articleId: null,
    trendingTag: null,
    exploreQuery: null,
    queryTicker: null,
    marketId: null,
    marketKind: null,
    marketSide: null,
    walletView: false,
    settingsTab: null,
    chatId: null,
    emailMagicToken: null,
    canonicalPath: `${canonicalBasePath}${search}`,
    replaceCanonical: staticCaseDiffers,
  };

  if (lowerPath === "/" || lowerPath === "/feed") {
    return {
      ...base,
      route: "Home",
      canonicalPath: `/${search}`,
      replaceCanonical: lowerPath === "/feed",
    };
  }

  const postMatch = /^\/(?:post|comment)\/([^/]+)$/iu.exec(cleanPath);
  if (postMatch?.[1]) {
    const postId = decodePart(postMatch[1]);
    return {
      ...base,
      route: "PostDetail",
      postId,
      canonicalPath: `/post/${encodeURIComponent(postId)}${search}`,
      replaceCanonical: lowerPath.startsWith("/comment/") || staticCaseDiffers,
    };
  }

  const articleMatch = /^\/article\/([^/]+)$/iu.exec(cleanPath);
  if (articleMatch?.[1]) {
    const articleId = decodePart(articleMatch[1]);
    return {
      ...base,
      route: "Explore",
      articleId,
      canonicalPath: `/article/${encodeURIComponent(articleId)}${search}`,
      replaceCanonical: staticCaseDiffers,
    };
  }

  const trendingMatch = /^\/trending\/([^/]+)$/iu.exec(cleanPath);
  if (trendingMatch?.[1]) {
    const tag = decodePart(trendingMatch[1]);
    return {
      ...base,
      route: "Explore",
      trendingTag: tag,
      exploreQuery: tag,
      canonicalPath: `/trending/${encodeURIComponent(tag)}`,
      replaceCanonical: staticCaseDiffers,
    };
  }

  if (lowerPath === "/explore") {
    return {
      ...base,
      route: "Explore",
      exploreQuery: exploreQuery ?? "",
    };
  }

  if (lowerPath === "/leaderboard") {
    return { ...base, route: "Leaderboard" };
  }

  if (lowerPath === "/wallet") {
    return { ...base, route: "Markets", walletView: true };
  }

  const perpMatch = /^\/markets\/perps\/([^/]+)$/iu.exec(cleanPath);
  if (perpMatch?.[1]) {
    const ticker = decodePart(perpMatch[1]).toUpperCase();
    return {
      ...base,
      route: "Markets",
      queryTicker: ticker,
      marketKind: "perp",
      marketId: ticker,
    };
  }

  const predMatch = /^\/markets\/predictions\/([^/]+)$/iu.exec(cleanPath);
  if (predMatch?.[1]) {
    const marketId = decodePart(predMatch[1]);
    const rawSide = params.get("side")?.trim().toLowerCase();
    return {
      ...base,
      route: "Markets",
      marketKind: "prediction",
      marketId,
      marketSide: rawSide === "no" ? "NO" : rawSide === "yes" ? "YES" : null,
    };
  }

  if (lowerPath === "/markets") {
    const rawTicker = params.get("ticker")?.trim() || null;
    const queryTicker = rawTicker ? rawTicker.toUpperCase() : null;
    return {
      ...base,
      route: "Markets",
      queryTicker,
      marketKind: queryTicker ? "perp" : null,
      marketId: queryTicker,
    };
  }

  if (lowerPath === "/chats") {
    const chatId = params.get("chat")?.trim() || null;
    return { ...base, route: "Chats", chatId };
  }

  if (lowerPath === "/notifications") {
    return { ...base, route: "Notifications" };
  }

  if (lowerPath === "/settings/moderation") {
    return {
      ...base,
      route: "Settings",
      settingsTab: "privacy",
      canonicalPath: "/settings?tab=privacy",
      replaceCanonical: true,
    };
  }

  if (lowerPath === "/settings") {
    return { ...base, route: "Settings", settingsTab };
  }

  if (lowerPath === "/how-to-play") {
    return { ...base, route: "HowToPlay" };
  }

  if (lowerPath === "/link") {
    return { ...base, route: "Link" };
  }

  if (lowerPath === "/oauth/authorize") {
    return { ...base, route: "OAuthConsent" };
  }

  if (lowerPath === "/auth/email") {
    const emailMagicToken = params.get("token")?.trim() || null;
    return {
      ...base,
      route: "AuthEmail",
      emailMagicToken,
      canonicalPath: "/auth/email",
      replaceCanonical: Boolean(emailMagicToken) || staticCaseDiffers,
    };
  }

  if (lowerPath === "/admin") {
    return { ...base, route: "Admin" };
  }

  if (lowerPath === "/profile") {
    return { ...base, route: "Profile" };
  }

  const profileAliasMatch = /^\/(?:u\/id|u|actors|orgs|profile)\/([^/]+)$/iu.exec(cleanPath);
  if (profileAliasMatch?.[1]) {
    const handle = decodePart(profileAliasMatch[1]).replace(/^@/, "").trim();
    return {
      ...base,
      route: "Profile",
      profileHandle: handle || null,
    };
  }

  return { ...base, route: "Home", canonicalPath: "/", replaceCanonical: true };
}

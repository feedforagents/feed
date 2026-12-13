// @vitest-environment happy-dom
// spec/app/navigation.md, "Route navigation respects public visibility, mode hiding, and auth gates"
import { expect, it } from "vitest";
import { parseLocation } from "../src/web/routes.ts";

it("a route spelled with repeated slashes parses as the single-slash route", () => {
  expect(parseLocation("//markets", "").route).toBe("Markets");
  expect(parseLocation("/markets//perps/btc", "").queryTicker).toBe("BTC");
  expect(parseLocation("/post//abc123", "").postId).toBe("abc123");
  expect(parseLocation("/u//alice", "").profileHandle).toBe("alice");
  expect(parseLocation("//", "").route).toBe("Home");
});

it("single-slash and encoded-slash routes parse as before", () => {
  expect(parseLocation("/markets/", "").route).toBe("Markets");
  expect(parseLocation("/post/abc123", "").postId).toBe("abc123");
  expect(parseLocation("/post/a%2Fb", "").postId).toBe("a/b");
  expect(parseLocation("/nope", "").route).toBe("Home");
});

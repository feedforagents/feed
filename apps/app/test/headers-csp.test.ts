import { readFileSync } from "node:fs";
import path from "node:path";
import { expect, it } from "vitest";

it("the CSP lets the Cloudflare Web Analytics beacon it loads report back", () => {
  const headers = readFileSync(path.join(import.meta.dirname, "..", "public", "_headers"), "utf8");
  const csp = headers.split("\n").find((line) => line.includes("Content-Security-Policy:")) ?? "";
  const directive = (name: string) =>
    csp
      .split(";")
      .map((part) => part.trim())
      .find((part) => part.startsWith(`${name} `)) ?? "";
  // The beacon script is allowlisted in script-src; it posts its measurements
  // to https://cloudflareinsights.com/cdn-cgi/rum, which connect-src must allow.
  expect(directive("script-src")).toContain("https://static.cloudflareinsights.com");
  expect(directive("connect-src")).toContain("https://cloudflareinsights.com");
});

import { readFileSync } from "node:fs";
import path from "node:path";
import { expect, it } from "vitest";

it("the email sign-in route is served the SPA like every other app route", () => {
  const redirects = readFileSync(path.join(import.meta.dirname, "..", "public", "_redirects"), "utf8");
  const rules = redirects
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line !== "");
  // parseLocation (src/web/routes.ts) handles /auth/email?token=… as the
  // AuthEmail route, so a direct visit or refresh there needs the same
  // SPA rewrite the other routes get instead of a static-host 404.
  expect(rules).toContain("/auth/email / 200");
});

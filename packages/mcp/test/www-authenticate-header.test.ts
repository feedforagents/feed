import { expect, test } from "vitest";
import { buildWwwAuthenticateHeader } from "../src/tool-catalog.ts";

test("a quote or line break in the origin or error cannot break out of the challenge", () => {
  const header = buildWwwAuthenticateHeader('https://feed.fun", error="pwned', {
    error: 'invalid_token"\r\nSet-Cookie: session=evil',
  });
  expect(header).not.toContain("\r");
  expect(header).not.toContain("\n");
  expect(header).toContain('error="invalid_token\\"  Set-Cookie: session=evil"');
  expect(() => new Response(null, { headers: { "www-authenticate": header } })).not.toThrow();
});

test("an ordinary challenge is unchanged", () => {
  expect(buildWwwAuthenticateHeader("https://feed.fun", { error: "invalid_token", scope: "trade" })).toBe(
    'Bearer resource_metadata="https://feed.fun/.well-known/oauth-protected-resource", error="invalid_token", scope="trade"',
  );
});

// spec/app/index.md, "Story: Browse, switch modes, and sign in through the JoinSheet"
import { afterEach, expect, it, vi } from "vitest";
import { requestJson } from "../src/web/api.ts";

afterEach(() => {
  vi.unstubAllGlobals();
});

it("a capitalized Content-Type or Accept header does not duplicate the lowercase one", async () => {
  let sentHeaders: Record<string, string> = {};
  vi.stubGlobal("fetch", async (_url: string, init: { headers: Record<string, string> }) => {
    sentHeaders = init.headers;
    return new Response(JSON.stringify({ ok: true }), { status: 200 });
  });
  const result = await requestJson("/api/example", {
    method: "POST",
    body: { hello: "world" },
    headers: { "Content-Type": "text/plain", Accept: "text/html" },
    parse: (raw) => raw,
  });
  expect(result.ok).toBe(true);
  expect(sentHeaders).toEqual({ "content-type": "application/json", accept: "text/html" });
  expect(new Headers(sentHeaders).get("content-type")).toBe("application/json");
});

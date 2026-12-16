// @vitest-environment happy-dom
import { afterEach, expect, it, vi } from "vitest";
import { requestJson } from "../src/web/api.ts";

afterEach(() => vi.unstubAllGlobals());

it("a blank nested error code and message do not hide the top-level ones", async () => {
  vi.stubGlobal("fetch", () =>
    Promise.resolve(new Response(JSON.stringify({ error: { code: "", message: "  " }, code: "rate_limited", message: "Slow down" }), { status: 429 })),
  );
  await expect(requestJson("/api/feed", { parse: (raw) => raw })).resolves.toEqual({
    ok: false,
    status: 429,
    code: "rate_limited",
    message: "Slow down",
  });
});

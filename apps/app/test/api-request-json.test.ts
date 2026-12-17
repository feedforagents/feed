// spec/app/index.md, "Story: Browse, switch modes, and sign in through the JoinSheet"
import { afterEach, expect, it, vi } from "vitest";
import { requestJson } from "../src/web/api.ts";

afterEach(() => vi.unstubAllGlobals());

it("a payload the decoder rejects is an invalid response carrying its HTTP status, not a network failure", async () => {
  vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify({ unexpected: true }), { status: 200 })));
  const result = await requestJson("/api/auth/me", {
    parse: () => {
      throw new Error("decodeAuthMe: authenticated must be boolean");
    },
  });
  expect(result).toEqual({
    ok: false,
    status: 200,
    code: "invalid_response",
    message: "decodeAuthMe: authenticated must be boolean",
  });
});

it("a fetch that itself fails is still a network failure with no status", async () => {
  vi.stubGlobal("fetch", vi.fn(async () => {
    throw new Error("offline");
  }));
  const result = await requestJson("/api/auth/me", { parse: (raw) => raw });
  expect(result).toEqual({ ok: false, status: 0, code: "network_error", message: "offline" });
});

import { afterEach, expect, it, vi } from "vitest";
import { passThrough, requestJson } from "../src/web/api.ts";

afterEach(() => vi.unstubAllGlobals());

it("a 200 HTML body is an invalid response, not a successful empty payload", async () => {
  vi.stubGlobal("fetch", () =>
    Promise.resolve(new Response("<!doctype html><title>Feed</title>", { status: 200, headers: { "content-type": "text/html" } })),
  );
  await expect(requestJson("/api/auth/me", { parse: passThrough })).resolves.toEqual({
    ok: false,
    status: 200,
    code: "invalid_response",
    message: "Request failed (200)",
  });
});

it("a parse failure on a 200 is an invalid response, not a network error", async () => {
  vi.stubGlobal("fetch", () => Promise.resolve(Response.json({ ok: true })));
  const parse = () => {
    throw new Error("bad shape");
  };
  await expect(requestJson("/api/posts", { method: "POST", body: {}, parse })).resolves.toEqual({
    ok: false,
    status: 200,
    code: "invalid_response",
    message: "Request failed (200)",
  });
});

it("JSON success, empty success, and text errors keep their results", async () => {
  vi.stubGlobal("fetch", () => Promise.resolve(Response.json({ ok: true })));
  await expect(requestJson("/api/x", { parse: passThrough })).resolves.toEqual({ ok: true, status: 200, data: { ok: true } });
  vi.stubGlobal("fetch", () => Promise.resolve(new Response(null, { status: 204 })));
  await expect(requestJson("/api/x", { parse: passThrough })).resolves.toEqual({ ok: true, status: 204, data: null });
  vi.stubGlobal("fetch", () => Promise.resolve(new Response("boom", { status: 500 })));
  await expect(requestJson("/api/x", { parse: passThrough })).resolves.toEqual({
    ok: false,
    status: 500,
    code: "http_500",
    message: "boom",
  });
});

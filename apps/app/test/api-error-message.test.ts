// spec/app/index.md, "Story: Browse, switch modes, and sign in through the JoinSheet"
import { afterEach, expect, it, vi } from "vitest";
import { passThrough, requestJson } from "../src/web/api.ts";

afterEach(() => {
  vi.unstubAllGlobals();
});

function stubFetch(status: number, body: string, contentType: string): void {
  vi.stubGlobal(
    "fetch",
    vi.fn(() => Promise.resolve(new Response(body, { status, headers: { "content-type": contentType } }))),
  );
}

it("a non-JSON HTML error page is not surfaced verbatim as the error message", async () => {
  stubFetch(
    502,
    "<!DOCTYPE html><html><head><title>502 Bad Gateway</title></head><body><h1>502 Bad Gateway</h1><p>cloudflare</p></body></html>",
    "text/html",
  );
  const res = await requestJson("/api/auth/me", { parse: passThrough });
  expect(res.ok).toBe(false);
  if (!res.ok) {
    expect(res.status).toBe(502);
    expect(res.code).toBe("http_502");
    expect(res.message).toBe("Request failed (502)");
  }
});

it("a JSON error body still surfaces its code and message", async () => {
  stubFetch(429, JSON.stringify({ code: "rate_limited", message: "Slow down." }), "application/json");
  const res = await requestJson("/api/auth/me", { parse: passThrough });
  expect(res.ok).toBe(false);
  if (!res.ok) {
    expect(res.code).toBe("rate_limited");
    expect(res.message).toBe("Slow down.");
  }
});

it("a short plain-text error body is still surfaced as the message", async () => {
  stubFetch(503, "Service temporarily unavailable", "text/plain");
  const res = await requestJson("/api/auth/me", { parse: passThrough });
  expect(res.ok).toBe(false);
  if (!res.ok) {
    expect(res.message).toBe("Service temporarily unavailable");
  }
});

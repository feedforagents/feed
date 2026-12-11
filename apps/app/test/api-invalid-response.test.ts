// spec/app/index.md, "Story: Browse, switch modes, and sign in through the JoinSheet"
import { afterEach, expect, it, vi } from "vitest";
import { passThrough, requestJson } from "../src/web/api.ts";

afterEach(() => {
  vi.unstubAllGlobals();
});

function stubFetch(status: number, body: string, contentType = "application/json"): void {
  vi.stubGlobal(
    "fetch",
    vi.fn(() =>
      Promise.resolve(new Response(body === "" ? null : body, { status, headers: { "content-type": contentType } })),
    ),
  );
}

it("a non-JSON success body is an invalid response, not decoded data", async () => {
  stubFetch(200, "<!DOCTYPE html><html><body>Sign in</body></html>", "text/html");
  const res = await requestJson("/api/notifications", { parse: passThrough });
  expect(res.ok).toBe(false);
  if (!res.ok) {
    expect(res.status).toBe(200);
    expect(res.code).toBe("invalid_response");
    expect(res.message).not.toContain("<html>");
  }
});

it("a decoder failure on a success body is an invalid response, not a network error", async () => {
  stubFetch(200, JSON.stringify({ unexpected: true }));
  const res = await requestJson("/api/notifications", {
    parse: () => {
      throw new Error("decoder exploded");
    },
  });
  expect(res.ok).toBe(false);
  if (!res.ok) {
    expect(res.status).toBe(200);
    expect(res.code).toBe("invalid_response");
    expect(res.message).not.toContain("decoder exploded");
  }
});

it("a JSON success body still decodes, and an empty success body still parses as null", async () => {
  stubFetch(200, JSON.stringify({ unread: 3 }));
  const json = await requestJson("/api/notifications", { parse: passThrough });
  expect(json).toEqual({ ok: true, status: 200, data: { unread: 3 } });

  stubFetch(204, "");
  const empty = await requestJson("/api/notifications", { parse: passThrough });
  expect(empty).toEqual({ ok: true, status: 204, data: null });
});

it("a transport failure is still a network error with status 0", async () => {
  vi.stubGlobal(
    "fetch",
    vi.fn(() => Promise.reject(new Error("socket closed"))),
  );
  const res = await requestJson("/api/notifications", { parse: passThrough });
  expect(res.ok).toBe(false);
  if (!res.ok) {
    expect(res.status).toBe(0);
    expect(res.code).toBe("network_error");
  }
});

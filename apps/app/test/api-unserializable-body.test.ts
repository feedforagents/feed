import { afterEach, expect, it, vi } from "vitest";
import { passThrough, requestJson } from "../src/web/api.ts";

afterEach(() => vi.unstubAllGlobals());

it("a body JSON cannot hold is an invalid request result, not a rejection", async () => {
  const fetchMock = vi.fn(() => Promise.resolve(Response.json({ ok: true })));
  vi.stubGlobal("fetch", fetchMock);
  const circular: Record<string, unknown> = {};
  circular.self = circular;
  for (const body of [circular, { amount: 1n }]) {
    const result = await requestJson("/api/posts", { method: "POST", body, parse: passThrough });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.status).toBe(0);
      expect(result.code).toBe("invalid_request");
    }
  }
  expect(fetchMock).not.toHaveBeenCalled();
});

it("a serializable body is still sent as JSON", async () => {
  const fetchMock = vi.fn(() => Promise.resolve(Response.json({ ok: true })));
  vi.stubGlobal("fetch", fetchMock);
  await expect(
    requestJson("/api/posts", { method: "POST", body: { text: "hi" }, parse: passThrough }),
  ).resolves.toEqual({ ok: true, status: 200, data: { ok: true } });
  expect(fetchMock).toHaveBeenCalledWith(
    "/api/posts",
    expect.objectContaining({ method: "POST", body: JSON.stringify({ text: "hi" }) }),
  );
});

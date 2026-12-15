import { expect, it } from "vitest";
import { requestJson } from "../src/web/api.ts";

it("read a padded API error code and message as the values they name", async () => {
  const original = globalThis.fetch;
  globalThis.fetch = (async () => ({
    ok: false,
    status: 429,
    text: async () => JSON.stringify({ code: " rate_limited ", message: " Slow down " }),
  })) as typeof fetch;
  try {
    const result = await requestJson("/x", { parse: (raw) => raw });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.code).toBe("rate_limited");
      expect(result.message).toBe("Slow down");
    }
  } finally {
    globalThis.fetch = original;
  }
});

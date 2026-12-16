import { expect, it } from "vitest";
import { decodeAuthMe } from "../src/web/types.ts";

it("reads a turnstile site key sent as turnstile_site_key", () => {
  const data = decodeAuthMe({ turnstile_site_key: "k-1" });
  expect(data.turnstileSiteKey).toBe("k-1");
});

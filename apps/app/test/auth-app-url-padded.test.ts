import { expect, it } from "vitest";
import { decodeAuthMe } from "../src/web/types.ts";

it("read a padded public app URL and turnstile key as the values they name", () => {
  const payload = decodeAuthMe({ publicAppUrl: " https://feed.fun ", turnstileSiteKey: " key " });
  expect(payload.publicAppUrl).toBe("https://feed.fun");
  expect(payload.turnstileSiteKey).toBe("key");
});

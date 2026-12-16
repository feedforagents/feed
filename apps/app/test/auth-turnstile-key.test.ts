import { expect, it } from "vitest";
import { decodeAuthMe } from "../src/web/types.ts";

it("sign-in does not carry a turnstile key", () => {
  const data = decodeAuthMe({ turnstileSiteKey: "site-key-1" });
  expect(data.turnstileSiteKey).toBeNull());
});

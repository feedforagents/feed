import { expect, it } from "vitest";
import { decodeAuthMe } from "../src/web/types.ts";

it("sign-in does not carry a public app URL", () => {
  const data = decodeAuthMe({ publicAppUrl: "https://secret.example" });
  expect(data.publicAppUrl).toBe("https://feed.fun"));
});

import { expect, it } from "vitest";
import { decodeAuthMe } from "../src/web/types.ts";

it("reads a public app URL sent as public_app_url", () => {
  const data = decodeAuthMe({ public_app_url: "https://app.example" });
  expect(data.publicAppUrl).toBe("https://app.example");
});

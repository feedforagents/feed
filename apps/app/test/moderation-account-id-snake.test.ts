import { expect, it } from "vitest";
import { decodeModerationList } from "../src/web/types.ts";

it("reads a moderation account id sent as account_id", () => {
  const data = decodeModerationList([{ handle: "alpha", account_id: "u-9" }]);
  expect(data[0]?.id).toBe("u-9");
});

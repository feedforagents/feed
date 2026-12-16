import { expect, it } from "vitest";
import { decodeFollowList } from "../src/web/types.ts";

it("reads a follow list account id sent as account_id", () => {
  const data = decodeFollowList([{ handle: "alpha", account_id: "u-9" }]);
  expect(data[0]?.id).toBe("u-9");
});

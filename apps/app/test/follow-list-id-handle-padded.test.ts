import { expect, it } from "vitest";
import { decodeFollowList } from "../src/web/types.ts";

it("read a padded follow-list id and handle as the bare values", () => {
  const entries = decodeFollowList([{ id: " acct1 ", handle: " farhan " }]);
  expect(entries[0]?.id).toBe("acct1");
  expect(entries[0]?.handle).toBe("farhan");
});

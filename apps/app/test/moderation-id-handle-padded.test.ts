import { expect, it } from "vitest";
import { decodeModerationList } from "../src/web/types.ts";

it("read a padded moderation id and handle as the bare values", () => {
  const list = decodeModerationList([{ id: " acct1 ", handle: " farhan " }]);
  expect(list[0]?.id).toBe("acct1");
  expect(list[0]?.handle).toBe("farhan");
});

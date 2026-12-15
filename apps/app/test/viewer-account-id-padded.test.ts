import { expect, it } from "vitest";
import { decodeViewer } from "../src/web/types.ts";

it("read a padded viewer account id as the bare id", () => {
  expect(decodeViewer({ accountId: " acct1 ", handle: "farhan" })?.accountId).toBe("acct1");
});

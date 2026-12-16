import { expect, it } from "vitest";
import { decodeProfileBundle } from "../src/web/types.ts";

it("reads a profile account id sent as account_id", () => {
  const data = decodeProfileBundle({ profile: { account_id: "u-9", handle: "alpha" } }, null);
  expect(data?.id).toBe("u-9");
});

import { expect, it } from "vitest";
import { decodeProfileBundle } from "../src/web/types.ts";

it("reads a profile posts cursor sent as next_cursor", () => {
  const data = decodeProfileBundle({ profile: { id: "u-9", handle: "alpha" }, next_cursor: "cur-2" }, null);
  expect(data?.postsNextCursor).toBe("cur-2"));
});

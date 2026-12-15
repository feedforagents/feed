import { expect, it } from "vitest";
import { decodeProfileBundle } from "../src/web/types.ts";

it("read a padded profile posts cursor as the bare cursor", () => {
  const bundle = decodeProfileBundle({ profile: { id: "u1", handle: "ada" }, nextCursor: " cur-2 " }, null);
  expect(bundle?.postsNextCursor).toBe("cur-2");
});

import { expect, it } from "vitest";
import { decodeProfileBundle } from "../src/web/types.ts";

it("reads a profile parody flag sent as is_parody", () => {
  const data = decodeProfileBundle({ profile: { id: "u-9", handle: "alpha", is_parody: true } }, null);
  expect(data?.summary.isNpcParody).toBe(true));
});

import { expect, it } from "vitest";
import { decodeAlphaInvites, decodeChats } from "../src/web/types.ts";

it("read a padded chat and alpha invite tier as the tier it names", () => {
  expect(decodeChats([{ id: "c1", tier: " gold " }], "me")[0]?.subtitle).toBe("Tier gold");
  expect(decodeAlphaInvites([{ id: "i1", tier: " gold ", status: "pending" }])[0]?.tier).toBe("gold");
});

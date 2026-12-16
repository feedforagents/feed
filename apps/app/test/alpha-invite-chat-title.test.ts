import { expect, it } from "vitest";
import { decodeAlphaInvites } from "../src/web/types.ts";

it("an alpha invite does not carry a chat title", () => {
  const data = decodeAlphaInvites([{ id: "inv-1", chatTitle: "Secret" }]);
  expect(data[0]?.chatTitle).toBe("Alpha Group");
});

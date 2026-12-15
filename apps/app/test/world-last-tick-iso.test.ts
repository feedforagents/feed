import { expect, it } from "vitest";
import { decodeWorldStatus } from "../src/web/types.ts";

it("read a world last-tick time sent as an ISO timestamp", () => {
  const status = decodeWorldStatus({ lastTickAt: "2023-11-14T22:13:20.000Z" });
  expect(status?.lastTickAt).toBe(1_700_000_000_000);
});

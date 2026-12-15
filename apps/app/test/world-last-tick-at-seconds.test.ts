import { expect, it } from "vitest";
import { decodeWorldStatus } from "../src/web/types.ts";

it("read a world last-tick time in seconds as milliseconds", () => {
  expect(decodeWorldStatus({ lastTickAt: 1_700_000_000 })?.lastTickAt).toBe(1_700_000_000_000);
  expect(decodeWorldStatus({ lastTickAt: 1_700_000_000_000 })?.lastTickAt).toBe(1_700_000_000_000);
});

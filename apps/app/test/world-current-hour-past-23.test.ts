import { expect, it } from "vitest";
import { decodeWorldStatus } from "../src/web/types.ts";

it("a world current hour past 23 reads at 23", () => {
  expect(decodeWorldStatus({ currentHour: 25 })?.currentHour).toBe(23);
});

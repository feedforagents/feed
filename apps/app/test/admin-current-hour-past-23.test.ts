import { expect, it } from "vitest";
import { decodeAdminStatus } from "../src/web/types.ts";

it("an admin current hour past 23 reads at 23", () => {
  expect(decodeAdminStatus({ worldState: { currentHour: 25 } }).currentHour).toBe(23);
});

import { expect, it } from "vitest";
import { decodeAdminStatus } from "../src/web/types.ts";

it("admin current day and hour that are negative or fractional read as whole numbers", () => {
  const status = decodeAdminStatus({ currentDay: -2, currentHour: 3.5 });
  expect(status.currentDay).toBe(1);
  expect(status.currentHour).toBe(3);
});

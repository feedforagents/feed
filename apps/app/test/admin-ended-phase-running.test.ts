import { expect, it } from "vitest";
import { decodeAdminStatus } from "../src/web/types.ts";

it("an admin world in an ended phase does not read as running", () => {
  const data = decodeAdminStatus({ worldState: { phase: "ended", gameRunning: true } });
  expect(data.gameRunning).toBe(false);
});

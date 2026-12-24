import { expect, it } from "vitest";
import { decodeWorldStatus } from "../src/web/types.ts";

it("a world in an ended phase does not read as running", () => {
  const data = decodeWorldStatus({ phase: "ended", gameRunning: true });
  expect(data?.gameRunning).toBe(false);
});

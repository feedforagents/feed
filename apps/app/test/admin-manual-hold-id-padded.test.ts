import { expect, it } from "vitest";
import { decodeAdminStatus } from "../src/web/types.ts";

it("read a padded manual hold id as the bare id", () => {
  const status = decodeAdminStatus({ manualHolds: [{ id: " h1 ", question: "q" }] });
  expect(status.manualHolds[0]?.id).toBe("h1");
});

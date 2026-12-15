import { expect, it } from "vitest";
import { decodeAdminStatus } from "../src/web/types.ts";

it("read a padded admin hold question as the question it names", () => {
  const status = decodeAdminStatus({ manualHolds: [{ id: "h1", question: " Will it? " }] });
  expect(status.manualHolds[0]?.question).toBe("Will it?");
});

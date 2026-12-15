import { expect, it } from "vitest";
import { decodeDeviceLookup } from "../src/web/types.ts";

it("read a padded device lookup code and client id as the bare values", () => {
  const lookup = decodeDeviceLookup({ userCode: " ABCD-1234 ", clientId: " c1 ", clientName: "Claude" });
  expect(lookup?.userCode).toBe("ABCD-1234");
  expect(lookup?.clientId).toBe("c1");
});

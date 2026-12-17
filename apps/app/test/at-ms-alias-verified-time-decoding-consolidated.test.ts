import { expect, it } from "vitest";
import { decodeAdminUsers, decodeViewer } from "../src/web/types.ts";

const epoch = Date.now() - 48 * 60 * 60 * 1000;

it("reads a viewer phone verified time sent as atMs", () => {
  const data = decodeViewer({ accountId: "a1", handle: "hana", atMs: epoch });
  expect(data?.phoneVerifiedAt).toBe(epoch);
});

it("reads a viewer email verified time sent as at_ms", () => {
  const data = decodeViewer({ accountId: "a1", handle: "hana", at_ms: epoch });
  expect(data?.emailVerifiedAt).toBe(epoch);
});

it("reads an admin user phone verified time sent as atMs", () => {
  const data = decodeAdminUsers([{ accountId: "a1", handle: "hana", atMs: epoch }]);
  expect(data[0]?.phoneVerifiedAt).toBe(epoch);
});

it("reads an admin user email verified time sent as at_ms", () => {
  const data = decodeAdminUsers([{ accountId: "a1", handle: "hana", at_ms: epoch }]);
  expect(data[0]?.emailVerifiedAt).toBe(epoch);
});

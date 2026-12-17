import { expect, it } from "vitest";
import { decodeViewer } from "../src/web/types.ts";

it("reads a viewer name sent as name", () => {
  const data = decodeViewer({ accountId: "a1", handle: "ada", name: "Ada Lovelace" });
  expect(data?.displayName).toBe("Ada Lovelace");
});

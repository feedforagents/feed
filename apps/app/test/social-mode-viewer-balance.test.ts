import { expect, it } from "vitest";
import { decodeViewer } from "../src/web/types.ts";

it("a viewer in social mode does not carry a balance", () => {
  const data = decodeViewer({ accountId: "u1", handle: "a", uiMode: "social", balanceCents: 500 });
  expect(data?.balanceCents).toBe(0);
});

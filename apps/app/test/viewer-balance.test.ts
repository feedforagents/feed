import { expect, it } from "vitest";
import { decodeViewer } from "../src/web/types.ts";

it("a viewer does not carry a balance", () => {
  const data = decodeViewer({ accountId: "a-1", handle: "alpha", balanceCents: 12345 });
  expect(data?.balanceCents).toBe(0));
});

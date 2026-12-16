import { expect, it } from "vitest";
import { decodeViewer } from "../src/web/types.ts";

it("a viewer in social mode does not carry a starting grant", () => {
  const data = decodeViewer({ accountId: "u1", handle: "a", uiMode: "social", startingGrantCents: 10000 });
  expect(data?.startingGrantCents).toBe(0);
});

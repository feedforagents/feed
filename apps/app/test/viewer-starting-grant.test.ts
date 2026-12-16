import { expect, it } from "vitest";
import { decodeViewer } from "../src/web/types.ts";

it("a viewer does not carry a starting grant", () => {
  const data = decodeViewer({ accountId: "a-1", handle: "alpha", startingGrantCents: 777 });
  expect(data?.startingGrantCents).toBe(10000));
});

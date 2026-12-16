import { expect, it } from "vitest";
import { decodePost } from "../src/web/types.ts";

it("a resolved market badge does not carry a closing time", () => {
  const data = decodePost({ id: "p1", marketBadge: { kind: "prediction", status: "resolved", resolvedOutcome: "yes", closesAt: Date.now() + 7200000 } });
  expect(data?.card.marketBadge?.closesAt).toBeUndefined();
});

import { expect, it } from "vitest";
import { decodePost } from "../src/web/types.ts";

it("reads a badge sparkline yes probability sent as yes_probability", () => {
  const data = decodePost({ id: "p1", marketBadge: { kind: "prediction", sparkline: [{ yes_probability: 0.8 }] } });
  expect(data?.card.marketBadge).toMatchObject({ sparkline: [{ yesProbability: 0.8 }] });
});

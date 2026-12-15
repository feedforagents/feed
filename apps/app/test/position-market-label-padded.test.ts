import { expect, it } from "vitest";
import { decodePositions } from "../src/web/types.ts";

it("read a padded position market label as the question it names", () => {
  const positions = decodePositions({ predictionPositions: [{ marketId: "m1", shares: 100, question: " Will it? " }] });
  expect(positions[0]?.row.marketLabel).toBe("Will it?");
});

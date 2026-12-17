import { expect, it } from "vitest";
import { decodeClosedPositions } from "../src/web/types.ts";

it("reads closed positions prediction positions sent as prediction_positions", () => {
  const data = decodeClosedPositions({ prediction_positions: [{ marketId: "m1", question: "Q?" }] });
  expect(data).toHaveLength(1);
  expect(data[0]?.kind).toBe("prediction");
});

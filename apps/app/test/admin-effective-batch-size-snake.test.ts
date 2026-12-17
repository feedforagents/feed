import { expect, it } from "vitest";
import { decodeAdminStatus } from "../src/web/types.ts";

it("reads admin effective batch size sent as effective_batch_size", () => {
  const data = decodeAdminStatus({ spend: { effective_batch_size: 12 } });
  expect(data.spend.effectiveBatchSize).toBe(12);
});

import { expect, it } from "vitest";
import { decodeProfileBundle } from "../src/web/types.ts";

it("reads profile actor metadata sent as actor_meta", () => {
  const data = decodeProfileBundle({ profile: { id: "u-9", handle: "alpha", actor_meta: { tier: "gold" } },  }, null);
  expect(data?.actorMeta?.tier).toBe("gold"));
});

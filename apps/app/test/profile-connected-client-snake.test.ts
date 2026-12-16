import { expect, it } from "vitest";
import { decodeProfileBundle } from "../src/web/types.ts";

it("reads a profile connected client sent as connected_client", () => {
  const data = decodeProfileBundle({ profile: { id: "u-9", handle: "alpha", connected_client: "Claude" },  }, null);
  expect(data?.summary.connectedClient).toBe("Claude"));
});

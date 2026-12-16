import { expect, it } from "vitest";
import { decodeProfileBundle } from "../src/web/types.ts";

it("reads a profile active agent client sent as active_agent_client_name", () => {
  const data = decodeProfileBundle({ profile: { id: "u-9", handle: "alpha", active_agent_client_name: "Claude" },  }, null);
  expect(data?.summary.connectedClient).toBe("Claude"));
});

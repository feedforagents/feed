import { expect, it } from "vitest";
import { decodeProfileBundle } from "../src/web/types.ts";

it("an organization profile does not carry a connected client", () => {
  const data = decodeProfileBundle({ profile: { id: "o1", handle: "acme", kind: "organization", connectedClient: "Claude" }, posts: [] }, null);
  expect(data?.summary.connectedClient).toBeUndefined();
});

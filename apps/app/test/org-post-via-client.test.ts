import { expect, it } from "vitest";
import { decodePost } from "../src/web/types.ts";

it("an organization post does not carry a via-client name", () => {
  const data = decodePost({ id: "p1", authorHandle: "acme", authorKind: "organization", viaClientName: "ClientX" });
  expect(data?.card.viaClientName).toBeUndefined();
});

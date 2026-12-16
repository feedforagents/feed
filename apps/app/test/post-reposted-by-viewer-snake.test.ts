import { expect, it } from "vitest";
import { decodePost } from "../src/web/types.ts";

it("reads a post reposted flag sent as reposted_by_viewer", () => {
  const data = decodePost({ id: "p-1", reposted_by_viewer: true });
  expect(data?.card.reposted).toBe(true);
});

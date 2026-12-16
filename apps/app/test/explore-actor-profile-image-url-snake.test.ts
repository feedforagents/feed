import { expect, it } from "vitest";
import { decodeExplore } from "../src/web/types.ts";

it("reads an explore actor profile image sent as profile_image_url", () => {
  const data = decodeExplore({ search: { actors: [{ username: "alpha", profile_image_url: "https://x/a.png" }] } });
  expect(data.actors[0]?.avatarUrl).toBe("https://x/a.png");
});

import { expect, it } from "vitest";
import { decodeArticle } from "../src/web/types.ts";

it("an article with no organization does not carry an organization avatar", () => {
  const data = decodeArticle({ id: "a1", orgAvatarUrl: "https://img" });
  expect(data?.orgAvatarUrl).toBeUndefined();
});

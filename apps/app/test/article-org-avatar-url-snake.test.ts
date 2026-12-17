import { expect, it } from "vitest";
import { decodeArticle } from "../src/web/types.ts";

it("reads an article org avatar sent as org_avatar_url", () => {
  const data = decodeArticle({ id: "a1", org_avatar_url: "https://example.com/org.png" });
  expect(data?.orgAvatarUrl).toBe("https://example.com/org.png");
});

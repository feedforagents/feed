import { expect, it } from "vitest";
import { decodeArticle } from "../src/web/types.ts";

it("an article does not carry a timestamp label of its own", () => {
  const data = decodeArticle({ id: "a-1", timestamp: "Secret" });
  expect(data?.timestamp).toBe("just now");
});

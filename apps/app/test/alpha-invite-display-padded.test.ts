import { expect, it } from "vitest";
import { decodeAlphaInvites } from "../src/web/types.ts";

it("read a padded alpha invite name, avatar and chat title as the values they name", () => {
  const invites = decodeAlphaInvites([{ id: "i1", actorDisplayName: " Ada ", actorAvatarUrl: " https://example.com/a.png ", chatTitle: " Alpha " }]);
  expect(invites[0]?.actorDisplayName).toBe("Ada");
  expect(invites[0]?.actorAvatarUrl).toBe("https://example.com/a.png");
  expect(invites[0]?.chatTitle).toBe("Alpha");
});

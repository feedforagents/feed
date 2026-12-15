import { expect, it } from "vitest";
import { decodeNotifications } from "../src/web/types.ts";

it("read padded notification ids as the bare ids", () => {
  const payload = decodeNotifications({
    notifications: [{
      id: "n1",
      kind: "chat_message",
      postId: " post1 ",
      marketId: " market1 ",
      chatId: " chat1 ",
      inviteId: " inv1 ",
    }],
  });
  expect(payload.items[0]?.postId).toBe("post1");
  expect(payload.items[0]?.marketId).toBe("market1");
  expect(payload.items[0]?.chatId).toBe("chat1");
  expect(payload.items[0]?.inviteId).toBe("inv1");
});

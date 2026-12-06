import { logout } from "../src/web/store-auth.ts";
import { jsonResponse } from "./deferred-fetch.ts";
import type { installDeferredFetchQueue } from "./deferred-fetch.ts";

export type DeferredFetchQueue = ReturnType<typeof installDeferredFetchQueue>;

async function settle(): Promise<void> {
  for (let i = 0; i < 30; i += 1) {
    await Promise.resolve();
  }
}

export async function signOut(queue: DeferredFetchQueue): Promise<void> {
  const signingOut = logout();
  queue.resolveOldest("POST /api/auth/logout", jsonResponse({}));
  await settle();
  queue.resolveOldest("GET /api/feed?tab=latest&mode=game", jsonResponse({ items: [], nextCursor: null }));
  await signingOut;
  await settle();
}

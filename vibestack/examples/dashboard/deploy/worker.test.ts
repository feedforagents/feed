import * as Cloudflare from "@alchemy.run/cloudflare";
import * as Test from "@alchemy.run/test/Vitest";
import { expect } from "@effect/vitest";
import * as Effect from "effect/Effect";
import * as HttpBody from "effect/http/HttpBody";
import * as HttpClient from "effect/http/HttpClient";
import * as Redacted from "effect/Redacted";
import Stack from "../alchemy.run.ts";

const { test, beforeAll, afterAll, deploy, destroy } = Test.make({
  providers: Cloudflare.providers(),
  dev: true,
});

const stack = beforeAll(deploy(Stack));
afterAll(destroy(Stack));

test(
  "serves inspector page and health check in local workerd",
  Effect.gen(function* () {
    const { url, verified } = yield* stack;
    expect(verified).toBe(true);
    const page = yield* HttpClient.get(url);
    expect(page.status).toBe(200);
    expect(yield* page.text).toContain("Vibestack Dashboard Example");
    const health = yield* HttpClient.get(`${url}/api/health`);
    expect(health.status).toBe(200);
    expect(yield* health.json).toEqual({ ok: true, example: "dashboard" });
  }),
);

test(
  'persists signed-in tracker and project transitions with at-most-once notify dedupe (spec/tracker.md, "Only a project member can edit through the dashboard")',
  Effect.gen(function* () {
    const { url, senderTokens } = yield* stack;
    const base = url.replace(/\/$/, "");
    const room = `test-${Date.now()}`;
    const eventsUrl = `${base}/api/events?room=${encodeURIComponent(room)}`;
    const post = (body: unknown, headers: Record<string, string> = {}) =>
      HttpClient.post(eventsUrl, { body: HttpBody.jsonUnsafe(body), headers });
    const send = (by: keyof typeof senderTokens, body: unknown) =>
      post(body, { authorization: `Bearer ${Redacted.value(senderTokens[by])}` });

    const connect1 = yield* send("ana", {
      target: "projects",
      event: { type: "connect", key: "alpha", sheet: "sheet-1", channel: "#alpha" },
    });
    expect(connect1.status).toBe(200);

    const conflict = yield* send("ana", {
      target: "projects",
      event: { type: "connect", key: "beta", sheet: "sheet-2", channel: "#alpha" },
    });
    expect(conflict.status).toBe(409);

    const unsigned = yield* post({ event: { type: "create" } });
    expect(unsigned.status).toBe(401);
    const forged = yield* post({ event: { type: "create" } }, { authorization: "Bearer forged" });
    expect(forged.status).toBe(401);

    const impersonated = yield* send("clock", { event: { type: "create" }, by: "ana" });
    expect(impersonated.status).toBe(400);
    expect(yield* impersonated.json).toEqual({ ok: false, error: "the sender comes from sign-in, not from the body" });

    const clockCreate = yield* send("clock", { event: { type: "create" } });
    expect(clockCreate.status).toBe(409);

    const create = yield* post(
      { event: { type: "create" } },
      { authorization: `bearer ${Redacted.value(senderTokens.ana)}` },
    );
    expect(create.status).toBe(200);

    const assign = yield* send("ana", { event: { type: "addOwner", id: 1, owner: "ben" } });
    expect(assign.status).toBe(200);

    const status = yield* send("ana", { event: { type: "setStatus", id: 1, status: "Doing" } });
    expect(status.status).toBe(200);

    for (let i = 0; i < 3; i += 1) {
      const tick = yield* send("clock", { event: { type: "tick" } });
      expect(tick.status).toBe(200);
    }

    const first = yield* send("notifier", { event: { type: "notify" } });
    expect(first.status).toBe(200);
    const firstJson = (yield* first.json) as { readonly out: readonly { readonly to: string; readonly by: string }[] };
    expect(firstJson.out.length).toBeGreaterThan(0);
    expect(firstJson.out.every((note) => note.to !== "ana" && note.by === "ana")).toBe(true);

    const second = yield* send("notifier", { event: { type: "notify" } });
    expect(second.status).toBe(200);
    const secondJson = (yield* second.json) as { readonly out: readonly unknown[] };
    expect(secondJson.out).toEqual([]);

    const stateRes = yield* HttpClient.get(`${base}/api/state?room=${encodeURIComponent(room)}`);
    expect(stateRes.status).toBe(200);
    const stateJson = (yield* stateRes.json) as {
      readonly tracker: { readonly tasks: readonly { readonly id: number; readonly status: string; readonly updatedBy: string }[] };
      readonly projects: { readonly entries: readonly { readonly key: string }[] };
    };
    expect(stateJson.tracker.tasks.map(({ id, status, updatedBy }) => ({ id, status, updatedBy }))).toEqual([
      { id: 1, status: "Doing", updatedBy: "ana" },
    ]);
    expect(stateJson.projects.entries.map((entry) => entry.key)).toEqual(["alpha"]);
  }),
);

import { DurableObject } from "cloudflare:workers";
import {
  type Event,
  type Order,
  type Role,
  enabled,
  parseEvent,
  parseSender,
} from "../gen/index.ts";
import { type Sent, balance, replay } from "../src/ledger.ts";
import type { OrderWorkerEnv } from "../alchemy.run.ts";

interface OrderSnapshot {
  readonly id: string;
  readonly order: Order;
  readonly balance: number;
  readonly log: readonly Sent[];
}

type DispatchResult =
  | { readonly ok: true; readonly snapshot: OrderSnapshot }
  | { readonly ok: false; readonly error: string; readonly snapshot: OrderSnapshot };

const jsonHeaders = {
  "content-type": "application/json; charset=utf-8",
  "cache-control": "no-store",
};

const jsonResponse = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: jsonHeaders });

const inspectorHtml = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Vibestack Order Example</title>
    <style>
      body { font-family: system-ui, sans-serif; max-width: 720px; margin: 2rem auto; padding: 0 1rem; line-height: 1.5; }
      pre { background: #111; color: #eee; padding: 1rem; border-radius: 8px; overflow: auto; }
      code { font-family: ui-monospace, monospace; }
    </style>
  </head>
  <body>
    <h1>Vibestack Order Example</h1>
    <p>Verified order state machine running on Cloudflare Workers + SQLite Durable Objects via Alchemy.</p>
    <ul>
      <li><code>GET /api/health</code></li>
      <li><code>GET /api/orders/:id</code></li>
      <li><code>POST /api/orders/:id/events</code> with <code>Authorization: Bearer &lt;token&gt;</code> and <code>{"event":{"type":"addItem","qty":2}}</code>; the token says who sends it</li>
    </ul>
  </body>
</html>`;

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const parseStoredLog = (raw: unknown): Sent[] => {
  if (!Array.isArray(raw)) return [];
  const valid: Sent[] = [];
  for (const item of raw) {
    if (!isRecord(item)) continue;
    const event = parseEvent(item.event);
    const by = parseSender(item.by);
    if (event !== undefined && by !== undefined) valid.push({ event, by });
  }
  return valid;
};

export class OrderBookDO extends DurableObject {
  private readLog(): Sent[] {
    return parseStoredLog(this.ctx.storage.kv.get<unknown>("log"));
  }

  private snapshotOf(id: string, log: readonly Sent[]): OrderSnapshot {
    const order = replay([...log]);
    return { id, order, balance: balance(order), log };
  }

  async getSnapshot(id: string): Promise<OrderSnapshot> {
    return this.snapshotOf(id, this.readLog());
  }

  async dispatch(id: string, event: Event, by: Role): Promise<DispatchResult> {
    const log = this.readLog();
    const current = replay(log);
    if (!enabled(current, event, by)) {
      return {
        ok: false,
        error: `${event.type} is not allowed for a ${current.status} order`,
        snapshot: this.snapshotOf(id, log),
      };
    }
    const nextLog: Sent[] = [...log, { event, by }];
    this.ctx.storage.kv.put("log", nextLog);
    return { ok: true, snapshot: this.snapshotOf(id, nextLog) };
  }
}

const parseOrderPath = (pathname: string): { id: string; events: boolean } | undefined => {
  const match = /^\/api\/orders\/([^/]+)(\/events)?$/.exec(pathname);
  if (!match) return undefined;
  let id: string;
  try {
    id = decodeURIComponent(match[1]);
  } catch {
    return undefined;
  }
  if (id.length === 0) return undefined;
  return { id, events: match[2] === "/events" };
};

let senders: ReadonlyMap<string, Role> | undefined;

const senderOf = (request: Request, env: OrderWorkerEnv): Role | undefined => {
  senders ??= new Map(
    Object.entries(JSON.parse(env.SENDER_TOKENS) as Record<string, unknown>).flatMap(([token, name]) => {
      const role = parseSender(name);
      return role === undefined ? [] : [[token, role] as const];
    }),
  );
  const token = /^Bearer (\S+)$/i.exec(request.headers.get("authorization") ?? "")?.[1];
  return token === undefined ? undefined : senders.get(token);
};

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (request.method === "GET" && url.pathname === "/") {
      return new Response(inspectorHtml, {
        headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" },
      });
    }
    if (request.method === "GET" && url.pathname === "/api/health") {
      return jsonResponse({ ok: true, example: "order" });
    }
    const route = parseOrderPath(url.pathname);
    if (!route) {
      return jsonResponse({ error: "not found" }, 404);
    }
    const stub = env.ORDER_BOOK.getByName(route.id);
    if (!route.events && request.method === "GET") {
      return jsonResponse(await stub.getSnapshot(route.id));
    }
    if (route.events && request.method === "POST") {
      const by = senderOf(request, env);
      if (by === undefined) {
        return jsonResponse({ ok: false, error: "sign in: send Authorization: Bearer <token>" }, 401);
      }
      const body: unknown = await request.json().catch(() => undefined);
      if (!isRecord(body)) {
        return jsonResponse({ ok: false, error: "body must be a JSON object with event" }, 400);
      }
      if ("by" in body) {
        return jsonResponse({ ok: false, error: "the sender comes from sign-in, not from the body" }, 400);
      }
      const event = parseEvent(body.event);
      if (event === undefined) {
        return jsonResponse({ ok: false, error: "not a well-formed event" }, 400);
      }
      const { snapshot, ...outcome } = await stub.dispatch(route.id, event, by);
      return jsonResponse({ ...outcome, ...snapshot }, outcome.ok ? 200 : 409);
    }
    return jsonResponse({ error: "method not allowed" }, 405);
  },
} satisfies ExportedHandler<OrderWorkerEnv>;

import * as Cloudflare from "@alchemy.run/cloudflare";
import * as Alchemy from "alchemy";
import * as Output from "alchemy/Output";
import * as Effect from "effect/Effect";
import * as FetchHttpClient from "effect/http/FetchHttpClient";
import * as HttpBody from "effect/http/HttpBody";
import * as HttpClient from "effect/http/HttpClient";
import * as Redacted from "effect/Redacted";
import * as Schedule from "effect/Schedule";
import { maxActions, type Actor } from "./gen/assistant.ts";
import type { AssistantDO } from "./deploy/worker.ts";

const resolveState = () =>
  process.env.ALCHEMY_STATE_STORE === "cloudflare"
    ? Cloudflare.state({
        ...(process.env.CLOUDFLARE_ACCOUNT_ID ? { accountId: process.env.CLOUDFLARE_ACCOUNT_ID } : {}),
      })
    : Alchemy.localState();

const makeSenderTokens = Effect.all({
  Person: Alchemy.makeRandom("PersonToken"),
  Agent: Alchemy.makeRandom("AgentToken"),
  World: Alchemy.makeRandom("WorldToken"),
} satisfies Record<Actor, unknown>);

type SenderTokens = Effect.Success<typeof makeSenderTokens>;

const assistantWorker = (tokens: SenderTokens) =>
  Cloudflare.Worker("AssistantWorker", {
    main: "./deploy/worker.ts",
    workersDev: true,
    env: {
      ASSISTANT: Cloudflare.DurableObject<AssistantDO>("AssistantDO", {
        className: "AssistantDO",
      }),
      SENDER_TOKENS: Output.all(tokens.Person, tokens.Agent, tokens.World).pipe(
        Output.map(([person, agent, world]) =>
          Redacted.make(
            JSON.stringify({
              [Redacted.value(person)]: "Person",
              [Redacted.value(agent)]: "Agent",
              [Redacted.value(world)]: "World",
            }),
          ),
        ),
      ),
    },
  });

export type AssistantWorkerEnv = Cloudflare.InferEnv<ReturnType<typeof assistantWorker>>;

const requestTextAndJson = (
  url: string,
  method: "GET" | "POST",
  options: { readonly body?: unknown; readonly token?: Redacted.Redacted<string> } = {},
) =>
  Effect.gen(function* () {
    const response =
      method === "GET"
        ? yield* HttpClient.get(url)
        : yield* HttpClient.post(url, {
            body: HttpBody.jsonUnsafe(options.body),
            headers: options.token ? { authorization: `Bearer ${Redacted.value(options.token)}` } : {},
          });
    const text = yield* response.text;
    return { status: response.status, text, data: JSON.parse(text) as unknown };
  }).pipe(Effect.provide(FetchHttpClient.layer));

const VerifyAssistantDeploy = Alchemy.Action(
  "VerifyAssistantDeploy",
  (input: {
    url: string;
    workerName: string;
    personToken: Redacted.Redacted<string>;
    worldToken: Redacted.Redacted<string>;
  }) =>
    Effect.gen(function* () {
      const base = input.url.replace(/\/$/, "");
      const health = yield* requestTextAndJson(`${base}/api/health`, "GET").pipe(
        Effect.filterOrFail(
          (res) => res.status === 200,
          (res) => new Error(`health returned ${res.status}`),
        ),
        Effect.retry({
          schedule: Schedule.exponential("250 millis"),
          times: 12,
        }),
      );
      const secret = "4242-SECRET-CARD-9999";
      const session = `smoke-${Date.now()}`;
      const hearUrl = `${base}/api/hear?session=${encodeURIComponent(session)}`;
      const unsigned = yield* requestTextAndJson(hearUrl, "POST", { body: { said: "begin" } });
      const claimed = yield* requestTextAndJson(hearUrl, "POST", {
        token: input.personToken,
        body: { said: "begin", by: "Person" },
      });
      const crossSender = yield* requestTextAndJson(hearUrl, "POST", {
        token: input.worldToken,
        body: { saveCard: secret },
      });
      const hear = yield* requestTextAndJson(hearUrl, "POST", {
        token: input.personToken,
        body: {
          saveCard: secret,
          said: "begin",
          page: "Genuine",
          bills: [42],
          choices: ["Lookup", "Review", "Speak", "Speak", "Speak", "Speak"],
        },
      });
      const stateRes = yield* requestTextAndJson(
        `${base}/api/state?session=${encodeURIComponent(session)}`,
        "GET",
      );
      if (hear.text.includes(secret) || stateRes.text.includes(secret)) {
        return yield* Effect.fail(new Error("secret card leaked in HTTP response"));
      }
      const stateBody = stateRes.data as {
        readonly budget?: number;
        readonly phase?: string;
        readonly cardSaved?: boolean;
      };
      if (
        unsigned.status !== 401 ||
        claimed.status !== 400 ||
        crossSender.status !== 409 ||
        hear.status !== 200 ||
        stateRes.status !== 200 ||
        stateBody.cardSaved !== true ||
        typeof stateBody.budget !== "number" ||
        stateBody.budget < 0 ||
        stateBody.budget > maxActions ||
        stateBody.phase === "Planning"
      ) {
        return yield* Effect.fail(new Error(`unexpected assistant state: ${stateRes.text}`));
      }
      return {
        verified: true,
        healthStatus: health.status,
        budgetRemaining: stateBody.budget,
        phase: stateBody.phase,
      };
    }),
);

export default Alchemy.Stack(
  "VibestackAssistantExample",
  {
    providers: Cloudflare.providers(),
    state: resolveState(),
  },
  Effect.gen(function* () {
    const senderTokens = yield* makeSenderTokens;
    const worker = yield* assistantWorker(senderTokens).pipe(Alchemy.AdoptPolicy.adopt(true));
    const verification = yield* VerifyAssistantDeploy({
      url: worker.url.as<string>(),
      workerName: worker.workerName,
      personToken: senderTokens.Person,
      worldToken: senderTokens.World,
    });
    return {
      url: worker.url.as<string>(),
      workerName: worker.workerName,
      verified: verification.verified,
      senderTokens,
    };
  }),
);

import { expect, test } from "vitest";
import config from "../vite.config.ts";

type Bypass = (req: { method: string; url: string; headers: { accept: string } }) => string | undefined;

const bypass = (config as { server: { proxy: { "/oauth": { bypass: Bypass } } } }).server.proxy["/oauth"].bypass;
const get = (url: string) => bypass({ method: "GET", url, headers: { accept: "text/html" } });

test("the dev proxy bypass serves the SPA only for the authorize route itself", () => {
  expect(get("/oauth/authorize")).toBe("/index.html");
  expect(get("/oauth/authorize?client_id=x")).toBe("/index.html");
  expect(get("/oauth/authorize/")).toBe("/index.html");
  expect(get("/oauth/authorizeXYZ")).toBeUndefined();
  expect(get("/oauth/authorize-admin")).toBeUndefined();
  expect(get("/oauth/authorize/extra")).toBeUndefined();
});

import assert from "node:assert/strict";
import { once } from "node:events";
import { createServer, type Server } from "node:http";
import { after, before, describe, it } from "node:test";

import {
  closeCmsCache,
  getCmsPage,
  getCmsRedirects,
} from "../server/utils/cms-cache";

const redirects = [{ from: "/old", to: "/new", statusCode: 301 }];

let server: Server;
let requests = 0;
let config: { cmsInternalUrl: string; redisUrl: string };

before(async () => {
  server = createServer((_request, response) => {
    requests += 1;
    response.setHeader("content-type", "application/json");
    const url = new URL(_request.url ?? "/", "http://localhost");
    const content
      = url.pathname === "/pages/resolve"
        ? { page: { title: `Page ${url.searchParams.get("page")}` } }
        : redirects;
    response.end(JSON.stringify(content));
  });

  server.listen(0, "127.0.0.1");
  await once(server, "listening");

  const address = server.address();
  const port = typeof address === "object" && address ? address.port : 0;

  config = {
    cmsInternalUrl: `http://127.0.0.1:${port}`,
    redisUrl: "redis://127.0.0.1:1",
  };
});

after(async () => {
  closeCmsCache();
  await new Promise<void>(resolve => server.close(() => resolve()));
});

describe("CMS cache without Redis", () => {
  it("serves CMS content when Redis is unreachable", async () => {
    assert.deepEqual(await getCmsRedirects(config), redirects);
  });

  it("keeps serving from memory instead of refetching Strapi", async () => {
    const before = requests;

    assert.deepEqual(await getCmsRedirects(config), redirects);
    assert.equal(requests, before);
  });
  it("keeps archive pages in separate cache entries and reuses each snapshot", async () => {
    const before = requests;
    const first = await getCmsPage(config, "uk", "/news", undefined, 1);
    const second = await getCmsPage(config, "uk", "/news", undefined, 2);
    assert.equal(first.page.title, "Page 1");
    assert.equal(second.page.title, "Page 2");
    assert.deepEqual(
      await getCmsPage(config, "uk", "/news", undefined, 1),
      first,
    );
    assert.deepEqual(
      await getCmsPage(config, "uk", "/news", undefined, 2),
      second,
    );
    assert.equal(requests - before, 2);
  });
});

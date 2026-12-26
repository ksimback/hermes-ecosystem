import test from "node:test";
import assert from "node:assert/strict";
import {
  buildStarsResponse,
  createStarsHandler,
  STAR_KEYS,
} from "../api/stars.js";
import { responseRecorder } from "./response-recorder.js";

const repos = [
  { owner: "NousResearch", repo: "hermes-agent", stars: 90 },
  { owner: "example", repo: "tool", stars: 6 },
];
const starData = [
  {
    owner: "NousResearch",
    repo: "hermes-agent",
    stars: 100,
    updatedAt: "2026-07-14T00:00:00Z",
  },
  { owner: "example", repo: "tool", stars: 7, updatedAt: "2026-07-13T00:00:00Z" },
];
const release = {
  version: "v0.18.2",
  tag: "v2026.7.7.2",
  name: "Hermes Agent v0.18.2",
  publishedAt: "2026-07-07T00:00:00Z",
};

const lastGood = buildStarsResponse({
  starData,
  hermesRelease: release,
  atlasStars: 42,
  fetchedAt: "2026-07-14T00:00:00Z",
  source: "github-actions",
  stale: false,
});

const nodes = {
  repo0: { stargazerCount: 120, updatedAt: "2026-07-14T00:00:00Z", pushedAt: null, latestRelease: null },
  repo1: { stargazerCount: 9, updatedAt: "2026-07-14T00:00:00Z", pushedAt: null },
  atlas: { stargazerCount: 43 },
};

function githubReturning(payload) {
  return async () => ({ ok: true, status: 200, json: async () => payload });
}

function request(overrides = {}) {
  return {
    method: "GET",
    query: {},
    headers: {},
    ...overrides,
  };
}

function handler(overrides = {}) {
  return createStarsHandler({
    kvGetImpl: async () => null,
    kvSetImpl: async () => true,
    loadReposImpl: () => repos,
    loadLatestReleaseImpl: () => release,
    env: {},
    now: () => new Date("2026-07-14T12:00:00Z"),
    ...overrides,
  });
}

test("authenticated POST validates and persists current, last-good, and history", async () => {
  const writes = [];
  const run = handler({
    env: { CRON_SECRET: "secret" },
    kvSetImpl: async (...args) => { writes.push(args); return true; },
  });
  const res = responseRecorder();
  await run(request({
    method: "POST",
    query: { cron: "1" },
    headers: { authorization: "Bearer secret" },
    body: { starData, hermesRelease: release, atlasStars: 42 },
  }), res);

  assert.equal(res.statusCode, 200);
  assert.equal(res.body.source, "github-actions");
  assert.equal(res.body.stale, false);
  assert.equal(res.body.fetchedAt, "2026-07-14T12:00:00.000Z");
  assert.equal(res.body.totals.stars, 107);
  assert.deepEqual(writes.map(([key]) => key), [
    STAR_KEYS.current,
    STAR_KEYS.lastGood,
    "stars:history:2026-07-14",
  ]);
});

test("POST ingestion fails closed when any Redis write fails", async () => {
  let write = 0;
  const run = handler({
    env: { CRON_SECRET: "secret" },
    kvSetImpl: async () => { write += 1; return write !== 2; },
  });
  const res = responseRecorder();
  await run(request({
    method: "POST",
    query: { cron: "1" },
    headers: { authorization: "Bearer secret" },
    body: { starData, hermesRelease: release, atlasStars: 42 },
  }), res);
  assert.equal(res.statusCode, 503);
  assert.equal(res.body.stale, true);
});

test("partial GitHub snapshot is persisted but remains explicitly incomplete", async () => {
  const partialData = [starData[0], { ...starData[1], stars: 6, updatedAt: null }];
  const res = responseRecorder();
  await handler({ env: { CRON_SECRET: "secret" } })(request({
    method: "POST",
    query: { cron: "1" },
    headers: { authorization: "Bearer secret" },
    body: {
      starData: partialData,
      hermesRelease: release,
      atlasStars: 42,
      complete: false,
      unavailableRepos: [{ owner: "example", repo: "tool", reason: "deleted" }],
    },
  }), res);
  assert.equal(res.statusCode, 200);
  assert.equal(res.body.stale, false);
  assert.equal(res.body.complete, false);
  assert.deepEqual(res.body.unavailableRepos, [
    { owner: "example", repo: "tool", reason: "deleted" },
  ]);
});

test("missing Vercel GitHub token returns an explicit static stale response", async () => {
  const res = responseRecorder();
  await handler()(request(), res);
  assert.equal(res.statusCode, 200);
  assert.equal(res.body.source, "static");
  assert.equal(res.body.stale, true);
  assert.equal(res.body.fetchedAt, null);
  assert.equal(res.body.totals.updated, null);
  assert.equal(res.headers["Cache-Control"], "no-store");
});

test("last-good fallback is preserved but cannot masquerade as fresh", async () => {
  const res = responseRecorder();
  await handler({
    kvGetImpl: async (key) => key === STAR_KEYS.lastGood ? lastGood : null,
  })(request(), res);
  assert.equal(res.statusCode, 200);
  assert.equal(res.body.source, "last-good");
  assert.equal(res.body.stale, true);
  assert.equal(res.body.fetchedAt, "2026-07-14T00:00:00Z");
  assert.match(res.body.degradedReason, /GITHUB_TOKEN is not configured/);
});

// An expired GITHUB_TOKEN must be distinguishable from a transient outage.
test("last-good fallback names the live-refresh failure that caused it", async () => {
  const res = responseRecorder();
  await handler({
    env: { GITHUB_TOKEN: "expired" },
    kvGetImpl: async (key) => (key === STAR_KEYS.lastGood ? lastGood : null),
    fetchImpl: async () => {
      throw new Error("Bad credentials");
    },
  })(request(), res);
  assert.equal(res.statusCode, 200);
  assert.equal(res.body.source, "last-good");
  assert.equal(res.body.stale, true);
  assert.match(res.body.degradedReason, /Live refresh failed: Bad credentials/);
});

test("authenticated GET refresh surfaces the failure reason in the 503 body", async () => {
  const res = responseRecorder();
  await handler({
    env: { CRON_SECRET: "secret", GITHUB_TOKEN: "expired" },
    fetchImpl: async () => {
      throw new Error("Bad credentials");
    },
  })(request({
    query: { cron: "1" },
    headers: { authorization: "Bearer secret" },
  }), res);
  assert.equal(res.statusCode, 503);
  assert.equal(res.body.stale, true);
  assert.equal(res.body.reason, "Bad credentials");
});

test("refresh and POST routes reject missing authorization", async () => {
  const run = handler({ env: { CRON_SECRET: "secret" } });
  for (const req of [
    request({ query: { cron: "1" } }),
    request({ method: "POST", query: { cron: "1" }, body: {} }),
  ]) {
    const res = responseRecorder();
    await run(req, res);
    assert.equal(res.statusCode, 401);
  }
});

test("a rejected snapshot is answered with 422 and the reason", async () => {
  let writes = 0;
  const res = responseRecorder();
  await handler({
    env: { CRON_SECRET: "secret" },
    kvSetImpl: async () => { writes += 1; return true; },
  })(request({
    method: "POST",
    query: { cron: "1" },
    headers: { authorization: "Bearer secret" },
    body: { starData: [starData[0]], atlasStars: 42 },
  }), res);
  assert.equal(res.statusCode, 422);
  assert.match(res.body.reason, /count mismatch: expected 2, got 1/);
  assert.equal(writes, 0);
});

test("the static fallback names the live-refresh failure", async () => {
  const res = responseRecorder();
  await handler({
    env: { GITHUB_TOKEN: "expired" },
    fetchImpl: async () => { throw new Error("Bad credentials"); },
  })(request(), res);
  assert.equal(res.body.source, "static");
  assert.match(res.body.degradedReason, /Bad credentials/);
});

test("a public GET serves live counts even when they cannot be stored", async () => {
  const run = handler({
    env: { GITHUB_TOKEN: "token", CRON_SECRET: "secret" },
    kvSetImpl: async () => false,
    fetchImpl: githubReturning({ data: nodes }),
  });
  const res = responseRecorder();
  await run(request(), res);
  assert.equal(res.statusCode, 200);
  assert.equal(res.body.source, "github-api");
  assert.equal(res.body.repos["example/tool"].stars, 9);
  assert.match(res.body.degradedReason, /could not be stored/);
  assert.match(res.headers["Cache-Control"], /s-maxage=300/, "the CDN shields GitHub during the outage");

  const cron = responseRecorder();
  await run(request({ query: { cron: "1" }, headers: { authorization: "Bearer secret" } }), cron);
  assert.equal(cron.statusCode, 503, "the scheduled probe still fails");
  assert.match(cron.body.reason, /persistence failed/);
});

test("an unresolved repo is left out of the day's history", async () => {
  const writes = new Map();
  await handler({
    env: { GITHUB_TOKEN: "token" },
    kvSetImpl: async (key, value) => { writes.set(key, value); return true; },
    fetchImpl: githubReturning({
      data: { ...nodes, repo1: null },
      errors: [{ type: "NOT_FOUND", message: "gone", path: ["repo1"] }],
    }),
  })(request(), responseRecorder());
  assert.deepEqual(writes.get("stars:history:2026-07-14").data, { "NousResearch/hermes-agent": 120 });
  assert.equal(writes.get(STAR_KEYS.current).repos["example/tool"].stars, 6);
});

test("last-good survives a catalog change", async () => {
  const added = { owner: "example", repo: "new", stars: 3 };
  const res = responseRecorder();
  await handler({
    loadReposImpl: () => [repos[0], added],
    kvGetImpl: async (key) => (key === STAR_KEYS.lastGood ? lastGood : null),
  })(request(), res);
  assert.equal(res.body.source, "last-good");
  assert.deepEqual(Object.keys(res.body.repos), ["NousResearch/hermes-agent", "example/new"]);
  assert.deepEqual(res.body.totals, { stars: 103, count: 2, updated: "2026-07-14T00:00:00Z" });
  assert.equal(res.body.complete, false);
  assert.deepEqual(res.body.unavailableRepos.map((item) => item.repo), ["new"]);
});

test("a corrupt last-good record is ignored", async () => {
  const res = responseRecorder();
  await handler({
    kvGetImpl: async (key) => (key === STAR_KEYS.lastGood ? { ...lastGood, fetchedAt: "never" } : null),
  })(request(), res);
  assert.equal(res.body.source, "static");
});

test("HEAD is answered like GET; other methods are refused and not cached", async () => {
  const head = responseRecorder();
  await handler()(request({ method: "HEAD" }), head);
  assert.equal(head.statusCode, 200);
  const put = responseRecorder();
  await handler()(request({ method: "PUT" }), put);
  assert.equal(put.statusCode, 405);
  assert.equal(put.headers["Cache-Control"], "no-store");
});

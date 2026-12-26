import test from "node:test";
import assert from "node:assert/strict";
import { probeLiveRefresh, buildProbeReport } from "../scripts/probe-live-refresh.js";

const ENDPOINT = "https://example.test/api/stars?cron=1";

function jsonResponse(body, { ok = true, status = 200 } = {}) {
  return {
    ok,
    status,
    json: async () => body,
    text: async () => JSON.stringify(body),
  };
}

const HEALTHY = {
  source: "github-api",
  stale: false,
  complete: true,
  totals: { count: 216 },
  fetchedAt: "2026-07-29T12:00:00Z",
};

test("probeLiveRefresh requires the cron secret", async () => {
  await assert.rejects(() => probeLiveRefresh({ endpoint: ENDPOINT }), /CRON_SECRET is required/);
});

test("probeLiveRefresh sends the cron secret as a bearer token and returns the snapshot", async () => {
  let seen = null;
  const result = await probeLiveRefresh({
    cronSecret: "s3cret",
    endpoint: ENDPOINT,
    fetchImpl: async (url, init) => {
      seen = { url, init };
      return jsonResponse(HEALTHY);
    },
  });
  assert.equal(seen.url, ENDPOINT);
  assert.equal(seen.init.method, "GET");
  assert.equal(seen.init.headers.Authorization, "Bearer s3cret");
  assert.equal(result.totals.count, 216);
});

// The cron flag bypasses the cache, so anything but a live fetch is a failure.
test("probeLiveRefresh fails on a last-good snapshot", async () => {
  await assert.rejects(
    () =>
      probeLiveRefresh({
        cronSecret: "s",
        endpoint: ENDPOINT,
        fetchImpl: async () =>
          jsonResponse({
            source: "last-good",
            stale: true,
            degradedReason: "Live refresh failed: Bad credentials",
          }),
      }),
    /expected a live snapshot.*got "last-good".*Bad credentials/s
  );
});

test("probeLiveRefresh fails on a 503 from the refresh path", async () => {
  await assert.rejects(
    () =>
      probeLiveRefresh({
        cronSecret: "s",
        endpoint: ENDPOINT,
        fetchImpl: async () => ({
          ok: false,
          status: 503,
          text: async () => '{"error":"Star refresh failed","reason":"Bad credentials"}',
        }),
      }),
    /HTTP 503.*Bad credentials/s
  );
});

test("probeLiveRefresh fails a live snapshot flagged stale", async () => {
  await assert.rejects(
    () =>
      probeLiveRefresh({
        cronSecret: "s",
        endpoint: ENDPOINT,
        fetchImpl: async () => jsonResponse({ ...HEALTHY, stale: true }),
      }),
    /reported stale/
  );
});

test("probeLiveRefresh names unavailable repos when the snapshot is incomplete", async () => {
  await assert.rejects(
    () =>
      probeLiveRefresh({
        cronSecret: "s",
        endpoint: ENDPOINT,
        fetchImpl: async () =>
          jsonResponse({
            ...HEALTHY,
            complete: false,
            unavailableRepos: [{ owner: "gone", repo: "x" }],
          }),
      }),
    /incomplete — unavailable: gone\/x/
  );
});

test("buildProbeReport explains the no-scope fix", () => {
  const body = buildProbeReport({ reason: "HTTP 503", endpoint: ENDPOINT });
  assert.match(body, /HTTP 503/);
  assert.match(body, /no scopes/);
  // Guard the security guidance: public_repo grants write access and must stay
  // called out as the wrong choice.
  assert.match(body, /Do not grant `public_repo`/);
});

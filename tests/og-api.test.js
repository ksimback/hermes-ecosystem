import test from "node:test";
import assert from "node:assert/strict";
import handler from "../api/og.js";
import { responseRecorder } from "./response-recorder.js";

// Redis is not configured here, so the rate limiter fails open.

test("a card renders as an immutable PNG", async () => {
  const res = responseRecorder();
  await handler({ method: "GET", headers: {}, url: "/api/og?title=Hello" }, res);
  assert.equal(res.statusCode, 200);
  assert.equal(res.headers["Content-Type"], "image/png");
  assert.match(res.headers["Cache-Control"], /immutable/);
  assert.equal(res.body.subarray(1, 4).toString(), "PNG");
});

test("errors are not cached", async () => {
  const wrongMethod = responseRecorder();
  await handler({ method: "POST", headers: {}, url: "/api/og" }, wrongMethod);
  assert.equal(wrongMethod.statusCode, 405);
  assert.equal(wrongMethod.headers["Cache-Control"], "no-store");

  const failed = responseRecorder();
  await handler({ method: "GET", headers: { host: "bad host" }, url: "/api/og" }, failed);
  assert.equal(failed.statusCode, 500);
  assert.equal(failed.headers["Cache-Control"], "no-store");
});

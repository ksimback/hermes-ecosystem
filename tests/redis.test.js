import assert from "node:assert/strict";
import net from "node:net";
import test from "node:test";

import { clientIp, kvGet, kvIncrBy } from "../lib/redis.js";

// kvIncrBy must be non-fatal: when Redis is unavailable it returns null rather
// than throwing. This is the contract the chat-usage observability relies on so
// a Redis hiccup can never break the user's response.
test("kvIncrBy returns null when Redis is unavailable", async () => {
  const original = process.env.REDIS_URL;
  delete process.env.REDIS_URL; // getRedis() throws → kvIncrBy swallows → null
  try {
    const result = await kvIncrBy("chat:tokens:test", 42);
    assert.equal(result, null);
  } finally {
    if (original !== undefined) process.env.REDIS_URL = original;
  }
});

test("concurrent reads share one connection attempt, and a failure is not remembered", async () => {
  let connections = 0;
  const server = net.createServer((socket) => {
    connections += 1;
    socket.destroy();
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const original = process.env.REDIS_URL;
  process.env.REDIS_URL = `redis://127.0.0.1:${server.address().port}`;
  try {
    const values = await Promise.all(Array.from({ length: 50 }, (_, i) => kvGet(`key:${i}`)));
    assert.ok(values.every((value) => value === null));
    assert.equal(connections, 1);
    await kvGet("later");
    assert.equal(connections, 2, "a later read tries again");
  } finally {
    if (original === undefined) delete process.env.REDIS_URL;
    else process.env.REDIS_URL = original;
    server.close();
  }
});

test("clientIp prefers the edge-set header over the forwarded list", () => {
  assert.equal(clientIp({ headers: { "x-real-ip": " 192.0.2.1 ", "x-forwarded-for": "203.0.113.9" } }), "192.0.2.1");
  assert.equal(clientIp({ headers: { "x-forwarded-for": "203.0.113.9, 10.0.0.1" } }), "203.0.113.9");
  assert.equal(clientIp({ headers: {} }), "unknown");
});

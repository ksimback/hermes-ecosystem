/**
 * Shared Redis client helper for serverless functions.
 *
 * Uses node-redis with a cached singleton pattern. Each lambda container
 * pays the connection cost once on cold start, then reuses the connection
 * across warm invocations.
 *
 * Connection string is read from REDIS_URL environment variable.
 */

import { createClient } from "redis";

let cachedClient = null;
let connecting = null;

export async function getRedis() {
  if (cachedClient?.isOpen) return cachedClient;
  // Concurrent callers share one attempt, so a request that reads hundreds of
  // keys does not open hundreds of connections to a struggling server.
  connecting ??= connect().finally(() => {
    connecting = null;
  });
  return connecting;
}

async function connect() {
  const url = process.env.REDIS_URL;
  if (!url) {
    throw new Error("REDIS_URL environment variable not set");
  }

  const client = createClient({
    url,
    socket: {
      connectTimeout: 5000,
      reconnectStrategy: false, // No retries in serverless — fail fast
    },
  });

  client.on("error", (err) => {
    console.error("Redis client error:", err.message);
  });

  await client.connect();
  cachedClient = client;
  return client;
}

/**
 * Get a JSON value stored by kvSet.
 * Returns null on error or missing key.
 */
export async function kvGet(key) {
  try {
    const client = await getRedis();
    const raw = await client.get(key);
    return raw === null ? null : JSON.parse(raw);
  } catch (err) {
    console.error(`kvGet(${key}) error:`, err.message);
    return null;
  }
}

/**
 * Set a value in Redis, JSON-encoded.
 * Optional TTL in seconds via { ex: N }.
 */
export async function kvSet(key, value, options = {}) {
  try {
    const client = await getRedis();
    const encoded = JSON.stringify(value);
    if (options.ex) {
      await client.set(key, encoded, { EX: options.ex });
    } else {
      await client.set(key, encoded);
    }
    return true;
  } catch (err) {
    console.error(`kvSet(${key}) error:`, err.message);
    return false;
  }
}

/**
 * Increment a counter in Redis. Returns the new value, or null on error.
 */
export async function kvIncr(key) {
  try {
    const client = await getRedis();
    return await client.incr(key);
  } catch (err) {
    console.error(`kvIncr(${key}) error:`, err.message);
    return null;
  }
}

/**
 * Increment a counter in Redis by n. Returns the new value, or null on error.
 */
export async function kvIncrBy(key, n) {
  try {
    const client = await getRedis();
    return await client.incrBy(key, n);
  } catch (err) {
    console.error(`kvIncrBy(${key}) error:`, err.message);
    return null;
  }
}

/**
 * Set TTL only if the key has no TTL set (EXPIRE … NX). Idempotent —
 * safe to call on every increment without resetting the window.
 */
export async function kvExpireNx(key, seconds) {
  try {
    const client = await getRedis();
    await client.expire(key, seconds, "NX");
    return true;
  } catch (err) {
    console.error(`kvExpireNx(${key}) error:`, err.message);
    return false;
  }
}

/**
 * Fixed-window per-key rate limit. Increments the counter and sets the window
 * TTL idempotently on first hit. Returns { allowed, count }.
 *
 * Fails OPEN: if Redis is unavailable (kvIncr returns null), the request is
 * allowed. Use this for abuse mitigation on cheap endpoints. Cost-bearing
 * paths that must fail CLOSED (e.g. the LLM chat endpoint) should check
 * kvIncr directly and reject on null.
 */
export async function rateLimit(key, max, windowSec) {
  const count = await kvIncr(key);
  if (count === null) return { allowed: true, count: null };
  await kvExpireNx(key, windowSec);
  return { allowed: count <= max, count };
}

/**
 * Client IP for per-IP rate limits. x-real-ip is set by Vercel's edge.
 * x-forwarded-for is only a fallback for local dev: a deployment without a
 * trusted proxy would let clients set it to anything and bypass the limits.
 */
export function clientIp(req) {
  return (
    req.headers["x-real-ip"]?.trim() ||
    req.headers["x-forwarded-for"]?.split(",")[0]?.trim() ||
    "unknown"
  );
}

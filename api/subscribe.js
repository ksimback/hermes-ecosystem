import { clientIp, rateLimit } from "../lib/redis.js";

const PUBLICATION_ID = "pub_cd668a5c-262b-4dd2-882b-6fb542d1a85a";
const BEEHIIV_URL = `https://api.beehiiv.com/v2/publications/${PUBLICATION_ID}/subscriptions`;

// Per-IP limit. A subscribe call forwards to Beehiiv and (per our payload)
// triggers a welcome email, so an unthrottled endpoint enables signup-bombing
// of third parties and quota burn. Keep it low.
const RATE_LIMIT = parseInt(process.env.SUBSCRIBE_RATE_LIMIT || "5", 10); // per minute per IP

// Local part: letters/digits + the punctuation that actually appears in
// real-world addresses (`. _ - + '`). RFC 5322 technically allows more
// (`!#$%&*/=?^`{|}~`) but those are vanishingly rare and skipping them
// blocks obvious garbage. Domain labels: letters/digits/hyphens; TLD:
// ≥2 letters (rejects `.x` and `.123`). Beehiiv does its own validation
// downstream — this just avoids wasted API calls on clearly bad input.
const EMAIL_RE = /^[a-zA-Z0-9._'+\-]+@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)*\.[a-zA-Z]{2,}$/;

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Cache-Control", "no-store");
    return res.status(405).json({ ok: false, error: "Method not allowed" });
  }

  // A browser only sends JSON to another origin after a CORS preflight, which
  // this endpoint does not grant. Accepting form or text bodies would let any
  // website sign up addresses from its visitors' browsers.
  if (!/^application\/json\b/i.test(req.headers["content-type"] || "")) {
    return res.status(415).json({ ok: false, error: "Content-Type must be application/json." });
  }

  // Reject oversized bodies before doing any work. A subscribe payload is a
  // tiny JSON object; 8KB is generous. Best effort: a chunked request has no
  // Content-Length, but every field forwarded below is capped.
  const contentLength = parseInt(req.headers["content-length"] || "0", 10);
  if (contentLength > 8 * 1024) {
    return res.status(413).json({ ok: false, error: "Request too large" });
  }

  let body;
  try {
    body = req.body || {}; // Vercel's lazy getter throws on malformed JSON
  } catch {
    return res.status(400).json({ ok: false, error: "Invalid JSON." });
  }

  // Per-IP rate limit (fails open if Redis is down — Beehiiv applies its own
  // limits downstream as a backstop).
  const { allowed } = await rateLimit(`subscribe:ip:${clientIp(req)}`, RATE_LIMIT, 60);
  if (!allowed) {
    return res.status(429).json({ ok: false, error: "Too many signups — try again in a minute." });
  }

  const apiKey = process.env.BEEHIIV_API_KEY;
  if (!apiKey) {
    console.error("[subscribe] BEEHIIV_API_KEY not set");
    return res.status(500).json({ ok: false, error: "Newsletter is temporarily unavailable." });
  }

  const email = String(body.email || "").trim().toLowerCase();
  const page = String(body.page || "").slice(0, 200);
  const referrer = String(body.referrer || "").slice(0, 400);

  if (!email || !EMAIL_RE.test(email) || email.length > 254) {
    return res.status(400).json({ ok: false, error: "Enter a valid email." });
  }

  try {
    const upstream = await fetch(BEEHIIV_URL, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "Accept": "application/json"
      },
      body: JSON.stringify({
        email,
        reactivate_existing: true,
        send_welcome_email: true,
        utm_source: "hermesatlas.com",
        utm_medium: "organic",
        utm_campaign: page || "site",
        referring_site: referrer || "https://hermesatlas.com"
      })
    });

    if (upstream.ok) {
      return res.status(200).json({ ok: true });
    }

    const text = await upstream.text();
    console.error(`[subscribe] Beehiiv ${upstream.status}: ${text.slice(0, 500)}`);

    if (upstream.status === 400) {
      return res.status(400).json({ ok: false, error: "Enter a valid email." });
    }
    if (upstream.status === 429) {
      return res.status(429).json({ ok: false, error: "Too many signups — try again in a minute." });
    }
    return res.status(502).json({ ok: false, error: "Signup is temporarily unavailable. Try again?" });
  } catch (err) {
    console.error("[subscribe] fetch error:", err?.message || err);
    return res.status(502).json({ ok: false, error: "Network error. Try again?" });
  }
}

/**
 * Retrieval steps of the chat pipeline, shared by api/chat.js and
 * scripts/test-rag.js so the script exercises the production code.
 *
 * Reading the chunk store stays in api/chat.js: Vercel's file tracer only
 * bundles files whose literal read paths it finds there.
 */

import { combinedRetrievalScore } from "./rag-scoring.js";
import {
  EMBEDDINGS_URL,
  LLM_API_KEY,
  PRIMARY_MODEL,
  fetchChatCompletion,
  shouldTryNextModel,
} from "./llm.js";

// Queries that benefit from repo metadata (rankings, comparisons, lists).
// Whole words only: "top" must not match "stop" or "laptop".
const RANKING_QUERY_RE = /\b(best|top|popular(ity)?|most starred|highest|rank(ed|ings?)|leading|biggest|largest|what are the|list of|which|recommend\w*|compare\w*|vs|versus|alternatives|options)\b/i;

export function isRepoMetadataQuery(query) {
  return RANKING_QUERY_RE.test(query);
}

// Build a compact, LLM-friendly summary of all repos sorted by stars
export function buildRepoSummary(repos) {
  // Group by category, sort each group by stars desc
  const byCategory = {};
  for (const repo of repos) {
    if (!byCategory[repo.category]) byCategory[repo.category] = [];
    byCategory[repo.category].push(repo);
  }

  let summary = "";
  for (const [cat, items] of Object.entries(byCategory)) {
    items.sort((a, b) => b.stars - a.stars);
    summary += `\n### ${cat}\n`;
    for (const r of items) {
      const officialTag = r.official ? " [OFFICIAL]" : "";
      summary += `- **${r.owner}/${r.repo}**${officialTag} (★ ${r.stars}) — ${r.description}\n`;
    }
  }
  return summary.trim();
}

// ── BM25 implementation ──
// Lightweight keyword search that complements vector search.
// Good at catching exact technical terms (CLI commands, repo names, version numbers).

// Tokenize: lowercase, split on non-alphanumeric, drop tiny tokens and stopwords.
const STOPWORDS = new Set([
  "a","an","and","are","as","at","be","by","for","from","has","have","he","in","is","it",
  "its","of","on","that","the","to","was","were","will","with","you","your","i","me","my",
  "we","us","our","they","them","their","this","these","those","or","but","if","so","do",
  "does","did","can","how","what","when","where","why","which","who","whom","which"
]);

function tokenize(text) {
  return text
    .toLowerCase()
    .split(/[^a-z0-9_-]+/)
    .filter(t => t.length >= 2 && !STOPWORDS.has(t));
}

export function buildBM25Index(chunks) {
  const N = chunks.length;
  const docFreq = new Map(); // term -> number of docs containing it
  const docs = [];

  let totalLen = 0;
  for (const chunk of chunks) {
    const tokens = tokenize(chunk.text);
    const tf = new Map();
    for (const t of tokens) tf.set(t, (tf.get(t) || 0) + 1);
    docs.push({ tf, len: tokens.length });
    totalLen += tokens.length;
    for (const t of tf.keys()) docFreq.set(t, (docFreq.get(t) || 0) + 1);
  }
  const avgdl = totalLen / N;

  // Precompute IDF: log((N - df + 0.5) / (df + 0.5) + 1)
  const idf = new Map();
  for (const [term, df] of docFreq) {
    idf.set(term, Math.log((N - df + 0.5) / (df + 0.5) + 1));
  }

  return { docs, idf, avgdl, k1: 1.5, b: 0.75 };
}

function bm25Score(query, index) {
  const queryTokens = tokenize(query);
  const scores = new Array(index.docs.length).fill(0);

  for (const term of queryTokens) {
    const termIdf = index.idf.get(term);
    if (!termIdf) continue;

    for (let i = 0; i < index.docs.length; i++) {
      const doc = index.docs[i];
      const tf = doc.tf.get(term) || 0;
      if (tf === 0) continue;

      const norm = tf * (index.k1 + 1);
      const denom = tf + index.k1 * (1 - index.b + index.b * (doc.len / index.avgdl));
      scores[i] += termIdf * (norm / denom);
    }
  }

  return scores;
}

// Normalize scores to 0-1 range for combining with cosine similarity
function normalizeScores(scores) {
  let max = 0;
  for (const s of scores) if (s > max) max = s;
  if (max === 0) return scores;
  return scores.map(s => s / max);
}

export function cosineSimilarity(a, b) {
  let dot = 0, normA = 0, normB = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  const denom = Math.sqrt(normA) * Math.sqrt(normB);
  if (denom === 0) {
    console.warn("[rag] cosine: zero-vector encountered, returning 0 (degrading to BM25-only ranking for this comparison)");
    return 0;
  }
  return dot / denom;
}

/**
 * Hybrid search: BM25 (keyword) + cosine (semantic) + the source-aware policy
 * in rag-scoring.js. Without a query embedding it ranks on keywords alone.
 */
export function hybridRetrieve({ query, queryEmbedding, chunks, bm25Index, topK }) {
  const cosineScores = chunks.map(c => queryEmbedding ? cosineSimilarity(queryEmbedding, c.embedding) : 0);
  const bm25Scores = bm25Score(query, bm25Index);
  const normCosine = normalizeScores(cosineScores);
  const normBM25 = normalizeScores(bm25Scores);

  return chunks
    .map((chunk, i) => ({
      ...chunk,
      score: combinedRetrievalScore({
        query,
        chunk,
        normCosine: normCosine[i],
        normBM25: normBM25[i],
      }),
      _cosine: cosineScores[i],
      _bm25: bm25Scores[i],
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, topK);
}

// Maximal Marginal Relevance — picks chunks that are both relevant AND diverse.
// Prevents returning 8 near-duplicate paragraphs from the same section.
//
// Algorithm:
//   Given top-N candidates ranked by relevance, iteratively pick the chunk that
//   maximizes: λ × relevance − (1−λ) × max_similarity_to_already_selected
//
// λ = 1.0 → pure relevance (greedy top-K)
// λ = 0.0 → pure diversity
// λ = 0.5-0.7 → balanced (we use 0.6)
export function mmrSelect(candidates, k, lambda = 0.6) {
  if (candidates.length <= k) return candidates;

  const selected = [];
  const remaining = [...candidates];

  // Always pick the top relevance chunk first
  selected.push(remaining.shift());

  while (selected.length < k && remaining.length > 0) {
    let bestIdx = 0;
    let bestScore = -Infinity;

    for (let i = 0; i < remaining.length; i++) {
      const candidate = remaining[i];

      // Relevance score (already in candidate.score from hybrid retrieval)
      const relevance = candidate.score;

      let maxSim = 0;
      for (const sel of selected) {
        const sim = cosineSimilarity(candidate.embedding, sel.embedding);
        if (sim > maxSim) maxSim = sim;
      }

      const mmr = lambda * relevance - (1 - lambda) * maxSim;

      if (mmr > bestScore) {
        bestScore = mmr;
        bestIdx = i;
      }
    }

    selected.push(remaining.splice(bestIdx, 1)[0]);
  }

  return selected;
}

// Query rewriting needs fast models with good instruction following; it runs
// before retrieval, so its latency is added to every follow-up question.
// gemini flash-lite measured ~0.6-0.9s warm on the Portal. Rejected as
// fallbacks: qwen3.5-flash leaks its thinking into `content` there, and
// mistral-small returned 429 "at capacity upstream" on every probe.
const REWRITE_MODEL = "google/gemini-3.1-flash-lite-preview";

// Rewrite a follow-up question as a standalone query using conversation history.
// Uses few-shot examples for reliable pronoun resolution and context expansion.
export async function rewriteQuery(message, history, { fallbackModel = PRIMARY_MODEL, signal } = {}) {
  try {
    const historyText = history
      .slice(-4) // last 2 turns (user + assistant)
      .map(m => `${m.role === "user" ? "User" : "Assistant"}: ${m.content.slice(0, 300)}`)
      .join("\n");

    const rewritePrompt = `Your job: rewrite follow-up questions into complete, standalone questions by resolving pronouns and adding implicit context from the conversation.

Rules:
- If the message uses pronouns like "it", "they", "this", "that" — replace them with the specific thing from the conversation.
- If the message is a fragment like "and for Telegram?" or "what about X?" — expand it into a full question.
- If the message is ALREADY a complete standalone question, return it EXACTLY as-is.
- Output ONLY the rewritten question. No preamble, no quotes, no explanation.
- Always prefer mentioning "Hermes Agent" explicitly if the question is about Hermes.

Examples:

History:
User: What is Hermes Agent?
Assistant: Hermes Agent is an open-source AI agent by Nous Research.
Latest: how do I install it?
Rewritten: How do I install Hermes Agent?

History:
User: Tell me about Hermes skills
Assistant: Skills are on-demand knowledge documents.
Latest: how do I create one?
Rewritten: How do I create a Hermes skill?

History:
User: What tools come with Hermes?
Assistant: Hermes ships with a broad set of built-in tools including terminal, browser, files, etc.
Latest: what are they?
Rewritten: What are the built-in tools in Hermes Agent?

History:
User: How do I set up the Discord integration in Hermes?
Assistant: Run hermes gateway setup and select Discord.
Latest: and for Telegram?
Rewritten: How do I set up the Telegram integration in Hermes?

History:
User: What memory providers does Hermes support?
Assistant: Hermes supports several pluggable memory providers including Honcho, Mem0, Supermemory, Hindsight.
Latest: which one is best?
Rewritten: Which memory provider is best for Hermes Agent?

History:
User: Hi
Assistant: Hello! How can I help?
Latest: What's the difference between Hermes Agent and OpenClaw?
Rewritten: What's the difference between Hermes Agent and OpenClaw?

Now rewrite this:

History:
${historyText}
Latest: ${message}
Rewritten:`;

    let rewritten;
    for (const model of [REWRITE_MODEL, fallbackModel]) {
      const res = await fetchChatCompletion({
        model,
        signal,
        body: {
          messages: [{ role: "user", content: rewritePrompt }],
          max_tokens: 100,
          temperature: 0,
          stop: ["\n\n", "History:", "Latest:"],
        },
      });
      if (!res.ok) {
        if (!shouldTryNextModel(res.status)) break;
        continue;
      }
      const data = await res.json();
      rewritten = data.choices?.[0]?.message?.content?.trim();
      if (rewritten) break;
    }

    if (!rewritten) {
      console.warn("Query rewrite failed, using original");
      return message;
    }

    // Sanity checks: if the rewrite is too short or way longer, fall back
    if (rewritten.length < 5 || rewritten.length > message.length * 10) {
      return message;
    }

    // Strip quotes if the model added them despite instructions
    rewritten = rewritten.replace(/^["'`]+|["'`]+$/g, "").trim();

    // Strip leading "Rewritten:" if the model echoed it
    rewritten = rewritten.replace(/^Rewritten:\s*/i, "").trim();

    // Take only first line (in case model added extra lines)
    rewritten = rewritten.split("\n")[0].trim();

    return rewritten || message;
  } catch (err) {
    console.warn("Query rewrite error:", err.message);
    return message; // Always fall back to the original on any failure
  }
}

// Pass the store's own dimension: build-chunks.js may emit reduced-dim vectors
// (e.g. 512), and query and corpus must match during a dimension change.
export async function getEmbedding(text, dimensions, signal) {
  const body = {
    model: "openai/text-embedding-3-small",
    input: [text],
  };
  if (dimensions !== 1536) body.dimensions = dimensions;

  const res = await fetch(EMBEDDINGS_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${LLM_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
    signal,
  });

  if (!res.ok) throw new Error(`Embedding error: ${res.status}`);
  const data = await res.json();
  return data.data[0].embedding;
}

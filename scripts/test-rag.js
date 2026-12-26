#!/usr/bin/env node
/**
 * test-rag.js — Local RAG pipeline tests
 *
 * Tests query rewriting, retrieval quality, and other RAG improvements
 * without deploying. Uses the same provider calls as production.
 *
 * Usage: NOUS_API_KEY=... node scripts/test-rag.js
 */

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import {
  buildBM25Index,
  buildRepoSummary,
  cosineSimilarity,
  getEmbedding,
  hybridRetrieve,
  isRepoMetadataQuery,
  mmrSelect,
  rewriteQuery,
} from "../lib/rag-retrieval.js";
import { loadChunkStore } from "../lib/chunk-store.js";
import { LLM_API_KEY } from "../lib/llm.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");

if (!LLM_API_KEY) {
  console.error("Error: NOUS_API_KEY required");
  process.exit(1);
}

// Test cases
const TESTS = [
  {
    name: "Pronoun resolution (it)",
    message: "how do I install it?",
    history: [
      { role: "user", content: "What is Hermes Agent?" },
      { role: "assistant", content: "Hermes Agent is an open-source autonomous AI agent by Nous Research with persistent memory and self-improving skills." },
    ],
    expectKeywords: ["hermes", "install"],
  },
  {
    name: "Pronoun resolution (them)",
    message: "how do I install them?",
    history: [
      { role: "user", content: "What skills are available for Hermes?" },
      { role: "assistant", content: "Hermes has many community skills including drawio-skill, chainlink-agent-skills, litprog-skill, and more." },
    ],
    expectKeywords: ["skill", "install"],
  },
  {
    name: "Incomplete follow-up",
    message: "and for Telegram?",
    history: [
      { role: "user", content: "How do I set up the Discord integration?" },
      { role: "assistant", content: "Run `hermes gateway setup` and select Discord from the menu." },
    ],
    // "set up" only appears in the history, so an unexpanded query fails.
    expectKeywords: ["telegram", "set up"],
  },
  {
    name: "Already standalone question",
    message: "What's the difference between Hermes Agent and OpenClaw?",
    history: [
      { role: "user", content: "Hi" },
      { role: "assistant", content: "Hello! How can I help you?" },
    ],
    expectKeywords: ["hermes", "openclaw"],
  },
  {
    name: "Topic switch",
    message: "What memory providers are supported?",
    history: [
      { role: "user", content: "How do I install Hermes?" },
      { role: "assistant", content: "Run the install script: curl -fsSL ... | bash" },
    ],
    expectKeywords: ["memory"],
  },
];

// Pure cosine retrieval (baseline for comparison)
function cosineOnlyRetrieve(queryEmbedding, chunks, topK = 8) {
  return chunks
    .map(c => ({ ...c, score: cosineSimilarity(queryEmbedding, c.embedding) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, topK);
}

async function runRetrievalTests() {
  console.log("=".repeat(60));
  console.log("RAG #2: Hybrid Search Tests");
  console.log("=".repeat(60));
  console.log();


  console.log("Loading chunks...");
  const { chunks, dimensions } = loadChunkStore(path.join(ROOT, "data"));
  console.log(`  Loaded ${chunks.length} chunks`);

  console.log("Building BM25 index...");
  const bm25Index = buildBM25Index(chunks);
  console.log(`  Vocabulary size: ${bm25Index.idf.size} terms`);
  console.log();

  // Test queries: the expectSubstring should appear in at least one of the top 3 chunks
  const RETRIEVAL_TESTS = [
    {
      name: "CLI command exact match",
      query: "hermes skills browse",
      expectSubstringInTop3: "skills browse",
    },
    {
      name: "Version number query",
      query: "what's new in v0.8.0",
      expectSubstringInTop3: "v0.8.0",
    },
    {
      name: "Specific repo name",
      query: "hermes-workspace features",
      expectSubstringInTop3: "hermes-workspace",
    },
    {
      name: "Technical keyword (MCP)",
      query: "how does MCP work in Hermes",
      expectSubstringInTop3: "MCP",
    },
    {
      name: "Semantic question",
      query: "how does the agent remember things across sessions",
      expectSubstringInTop3: "memory",
    },
  ];

  let passed = 0;
  let failed = 0;

  for (const test of RETRIEVAL_TESTS) {
    console.log(`TEST: ${test.name}`);
    console.log(`  Query: "${test.query}"`);

    const queryEmbedding = await getEmbedding(test.query, dimensions);

    // Baseline: cosine only
    const cosineResults = cosineOnlyRetrieve(queryEmbedding, chunks, 3);
    // Hybrid: cosine + BM25
    const hybridResults = hybridRetrieve({ query: test.query, queryEmbedding, chunks, bm25Index, topK: 3 });

    const cosineMatch = cosineResults.some(c => c.text.toLowerCase().includes(test.expectSubstringInTop3.toLowerCase()));
    const hybridMatch = hybridResults.some(c => c.text.toLowerCase().includes(test.expectSubstringInTop3.toLowerCase()));

    console.log(`  Cosine top source:  ${cosineResults[0]?.source || "none"}`);
    console.log(`  Hybrid top source:  ${hybridResults[0]?.source || "none"}`);
    console.log(`  Cosine found "${test.expectSubstringInTop3}": ${cosineMatch ? "yes" : "no"}`);
    console.log(`  Hybrid found "${test.expectSubstringInTop3}": ${hybridMatch ? "yes" : "no"}`);

    if (hybridMatch) {
      console.log("  → PASS\n");
      passed++;
    } else {
      console.log("  → FAIL\n");
      failed++;
    }
  }

  console.log(`Retrieval tests: ${passed} passed, ${failed} failed`);
  return { passed, failed };
}

// Compute average pairwise cosine similarity within a set of chunks
// Lower = more diverse content
function avgPairwiseSimilarity(results) {
  if (results.length < 2) return 0;
  let total = 0;
  let pairs = 0;
  for (let i = 0; i < results.length; i++) {
    for (let j = i + 1; j < results.length; j++) {
      total += cosineSimilarity(results[i].embedding, results[j].embedding);
      pairs++;
    }
  }
  return total / pairs;
}

async function runRepoMetadataTests() {
  console.log();
  console.log("=".repeat(60));
  console.log("RAG #4: Repo Metadata Injection Tests");
  console.log("=".repeat(60));
  console.log();

  const reposPath = path.join(ROOT, "data", "repos.json");
  const repos = JSON.parse(fs.readFileSync(reposPath, "utf-8"));
  console.log(`Loaded ${repos.length} repos`);

  const TESTS = [
    // Should trigger
    { query: "what are the best memory providers?", expected: true },
    { query: "top hermes skills", expected: true },
    { query: "most popular tools", expected: true },
    { query: "compare hermes-workspace and hermes-desktop", expected: true },
    { query: "Hermes Agent vs OpenClaw", expected: true },
    { query: "which deployment option is best?", expected: true },
    { query: "list of community plugins", expected: true },
    { query: "alternatives to hermes-workspace", expected: true },

    // Should NOT trigger (informational queries)
    { query: "what is Hermes Agent?", expected: false },
    { query: "how do I install Hermes?", expected: false },
    { query: "how do I stop the gateway?", expected: false },
    { query: "explain the memory system", expected: false },
    { query: "tell me about MCP", expected: false },
  ];

  let passed = 0;
  let failed = 0;

  for (const test of TESTS) {
    const detected = isRepoMetadataQuery(test.query);
    const ok = detected === test.expected;
    const status = ok ? "PASS" : "FAIL";
    console.log(`  [${status}] "${test.query}" → detected=${detected} expected=${test.expected}`);
    if (ok) passed++; else failed++;
  }

  // Sanity check: build summary doesn't crash and produces reasonable output
  console.log();
  const summary = buildRepoSummary(repos);
  console.log(`Summary length: ${summary.length} chars`);
  console.log(`First 300 chars: ${summary.substring(0, 300)}...`);
  if (summary.length > 1000 && summary.includes("★")) {
    console.log("  → Summary build PASS");
    passed++;
  } else {
    console.log("  → Summary build FAIL");
    failed++;
  }

  console.log();
  console.log(`Repo metadata tests: ${passed} passed, ${failed} failed`);
  return { passed, failed };
}

async function runMmrTests() {
  console.log();
  console.log("=".repeat(60));
  console.log("RAG #3: MMR Diversity Tests");
  console.log("=".repeat(60));
  console.log();

  const { chunks, dimensions } = loadChunkStore(path.join(ROOT, "data"));
  const bm25Index = buildBM25Index(chunks);

  // Queries known to retrieve near-duplicate chunks (community sentiment, broad topics)
  const MMR_TESTS = [
    {
      name: "Community sentiment (Scoble report has duplicate sections)",
      query: "what does the community say about Hermes Agent",
      maxAvgSimilarity: 0.85,
    },
    {
      name: "Broad capabilities question",
      query: "What can Hermes Agent do for me?",
      maxAvgSimilarity: 0.85,
    },
    {
      name: "Comparison query",
      query: "Hermes vs OpenClaw differences",
      maxAvgSimilarity: 0.85,
    },
  ];

  let passed = 0;
  let failed = 0;

  for (const test of MMR_TESTS) {
    console.log(`TEST: ${test.name}`);
    console.log(`  Query: "${test.query}"`);

    const queryEmbedding = await getEmbedding(test.query, dimensions);

    const candidates = hybridRetrieve({ query: test.query, queryEmbedding, chunks, bm25Index, topK: 20 });

    // Baseline: hybrid without MMR (top 8 by score)
    const baselineResults = candidates.slice(0, 8);
    const baselineSim = avgPairwiseSimilarity(baselineResults);
    const baselineUnique = new Set(baselineResults.map(r => r.source)).size;

    // With MMR
    const mmrResults = mmrSelect(candidates, 8);
    const mmrSim = avgPairwiseSimilarity(mmrResults);
    const mmrUnique = new Set(mmrResults.map(r => r.source)).size;

    console.log(`  Baseline avg similarity: ${baselineSim.toFixed(3)} (${baselineUnique} unique sources)`);
    console.log(`  MMR avg similarity:      ${mmrSim.toFixed(3)} (${mmrUnique} unique sources)`);
    console.log(`  Diversity improvement:   ${((baselineSim - mmrSim) * 100).toFixed(1)}%`);

    // PASS if MMR has lower (or equal) avg similarity AND under threshold
    if (mmrSim <= baselineSim && mmrSim <= test.maxAvgSimilarity) {
      console.log("  → PASS\n");
      passed++;
    } else {
      console.log("  → FAIL\n");
      failed++;
    }
  }

  console.log(`MMR tests: ${passed} passed, ${failed} failed`);
  return { passed, failed };
}

async function main() {
  console.log("=".repeat(60));
  console.log("RAG #1: Query Rewriting Tests");
  console.log("=".repeat(60));
  console.log();

  let totalPassed = 0;
  let totalFailed = 0;

  for (const test of TESTS) {
    console.log(`TEST: ${test.name}`);
    console.log(`  Original: "${test.message}"`);

    const rewritten = await rewriteQuery(test.message, test.history);
    console.log(`  Rewritten: "${rewritten}"`);

    let testPassed = true;
    const checks = [];

    if (test.expectKeywords) {
      const lower = rewritten.toLowerCase();
      for (const kw of test.expectKeywords) {
        if (!lower.includes(kw.toLowerCase())) {
          checks.push(`  ❌ Missing keyword: "${kw}"`);
          testPassed = false;
        } else {
          checks.push(`  ✓ Contains "${kw}"`);
        }
      }
    }

    checks.forEach(c => console.log(c));

    if (testPassed) {
      console.log("  → PASS\n");
      totalPassed++;
    } else {
      console.log("  → FAIL\n");
      totalFailed++;
    }
  }

  console.log();

  // Run retrieval tests
  const retrievalResults = await runRetrievalTests();
  totalPassed += retrievalResults.passed;
  totalFailed += retrievalResults.failed;

  // Run MMR diversity tests
  const mmrResults = await runMmrTests();
  totalPassed += mmrResults.passed;
  totalFailed += mmrResults.failed;

  // Run repo metadata injection tests
  const repoResults = await runRepoMetadataTests();
  totalPassed += repoResults.passed;
  totalFailed += repoResults.failed;

  console.log();
  console.log("=".repeat(60));
  console.log(`TOTAL: ${totalPassed} passed, ${totalFailed} failed`);
  console.log("=".repeat(60));

  if (totalFailed > 0) process.exit(1);
}

main().catch(err => {
  console.error("Fatal:", err);
  process.exit(1);
});

const OFFICIAL_DOC_PREFIX = "research/docs/";
const CURATED_PREFIX = "research/";
const REPO_PREFIX = "repos/";
// Use-case bundles are hand-curated Atlas editorial, gated by
// scripts/validate-use-cases.js — same authority tier as research/.
const USE_CASE_PREFIX = "use-cases/";
const GUIDE_PREFIX = "guide/";

// Matched at the start of a word: "tui" must not match "intuitive". Bare
// "source" is left out because "open-source" and "resource" are not about skills.
const SKILLS_QUERY_RE = /\b(skill|catalog|registry|clawhub|browse\.sh|huggingface|lobehub)/i;
const TUI_SESSION_QUERY_RE = /\b(tui|session|orchestrator|model pick)|\+new/i;

function textFor(chunk) {
  return `${chunk?.source || ""}\n${chunk?.section || ""}\n${chunk?.text || ""}`.toLowerCase();
}

function isSkillsCatalog(chunk) {
  const haystack = textFor(chunk);
  const source = String(chunk?.source || "").toLowerCase();
  return (
    source.includes("research/docs/skills") ||
    source.includes("skills/index") ||
    source.endsWith("/skills.md") ||
    (haystack.includes("skills hub") && (haystack.includes("source pill") || haystack.includes("catalog"))) ||
    haystack.includes("skills.sh") ||
    haystack.includes("clawhub") ||
    haystack.includes("browse.sh")
  );
}

function isTuiSessionFeature(chunk) {
  const haystack = textFor(chunk);
  return (
    haystack.includes("tui") &&
    (haystack.includes("session") || haystack.includes("orchestrator") || haystack.includes("+new"))
  );
}

export function classifyChunkSource(chunk) {
  const existing = chunk?.metadata || {};
  // Chunks from the store are already classified. Reading that back avoids a
  // full-text scan of the whole corpus for every chat question.
  if (existing.authority && existing.contentKind) return existing;

  const source = String(chunk?.source || "");
  let authority = "community";
  let contentKind = "general";

  if (source.startsWith(OFFICIAL_DOC_PREFIX)) {
    authority = "official_docs";
  } else if ([CURATED_PREFIX, USE_CASE_PREFIX, GUIDE_PREFIX].some((prefix) => source.startsWith(prefix))) {
    authority = "curated_atlas";
  } else if (source.startsWith(REPO_PREFIX) || source === "ECOSYSTEM.md") {
    authority = "atlas_data";
  }

  if (isSkillsCatalog(chunk)) {
    contentKind = "catalog";
  } else if (source.startsWith(REPO_PREFIX) || source === "ECOSYSTEM.md") {
    contentKind = "repo_metadata";
  } else if (isTuiSessionFeature(chunk)) {
    contentKind = "product_feature";
  }

  return {
    ...existing,
    authority: existing.authority || authority,
    contentKind: existing.contentKind || contentKind,
    official: existing.official ?? authority === "official_docs",
  };
}

export function sourceAuthorityBoost(chunk) {
  const meta = classifyChunkSource(chunk);
  if (meta.authority === "official_docs") return 0.12;
  if (meta.authority === "curated_atlas") return 0.10;
  if (meta.authority === "atlas_data") return 0.03;
  return 0;
}

export function querySourceAdjustment(query, chunk) {
  const meta = classifyChunkSource(chunk);
  let adjustment = 0;

  if (meta.contentKind === "catalog") {
    adjustment += SKILLS_QUERY_RE.test(query || "") ? 0.10 : -0.07;
  }

  if (TUI_SESSION_QUERY_RE.test(query || "") && isTuiSessionFeature(chunk)) {
    adjustment += 0.08;
  }

  // Official docs are preferred for operational/how-to queries. Sized so that
  // together with the base authority gap (0.12 vs 0.10) it outweighs a
  // near-exact title/BM25 match on a curated write-up of the same topic
  // (issue #399: max BM25 edge is 0.25-weighted, so a ~0.2 normalized edge
  // ≈ 0.05 — the combined 0.09 how-to gap covers it), while staying small
  // enough that a clearly more relevant curated chunk (cosine edge ≥ ~0.14)
  // still wins.
  if (meta.authority === "official_docs" && /\b(how|install|configure|set ?up|use|docs?|official|connect|enable)\b/i.test(query || "")) {
    adjustment += 0.07;
  }

  return adjustment;
}

export function combinedRetrievalScore({ query, chunk, normCosine, normBM25 }) {
  return (
    0.65 * normCosine +
    0.25 * normBM25 +
    sourceAuthorityBoost(chunk) +
    querySourceAdjustment(query, chunk)
  );
}

export function enrichChunkMetadata(chunk) {
  return {
    ...chunk,
    metadata: classifyChunkSource(chunk),
  };
}

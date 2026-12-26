import {
  CANONICAL_CATEGORIES,
  validateRepos,
} from "../scripts/validate-repos-json.js";

export function repoKey(repo) {
  return `${repo?.owner || ""}/${repo?.repo || ""}`.toLowerCase();
}

// github.com/<name>/... paths that are GitHub features, not repository owners.
const NOT_OWNERS = new Set([
  "apps", "collections", "enterprise", "explore", "features", "marketplace", "orgs", "search",
  "settings", "sponsors", "stars", "topics", "trending", "user-attachments", "users",
]);

// Repositories linked in free text, first mention first, one entry per
// repository. Clone URLs and sentence-ending full stops lose their suffix.
export function extractRepos(text) {
  const repos = new Map();
  for (const [, owner, name] of String(text || "").matchAll(
    /https:\/\/github\.com\/([A-Za-z0-9_.-]+)\/([A-Za-z0-9_.-]+)/g,
  )) {
    const repo = name.replace(/(?:\.git|\.)+$/i, "");
    const key = `${owner}/${repo}`.toLowerCase();
    if (!repo || NOT_OWNERS.has(owner.toLowerCase()) || repos.has(key)) continue;
    repos.set(key, { owner, repo, key, url: `https://github.com/${owner}/${repo}` });
  }
  return [...repos.values()];
}

// Repositories an issue asks to add; empty when it is not a submission.
// issue: the REST issue object.
export function submittedRepos(issue) {
  const labels = issue.labels.map((label) => label.name);
  // The issue form has its own URL field; links in its other answers are context.
  const formField = extractRepos(issue.body?.match(/^### GitHub Repository URL\s*\n+(.+)/m)?.[1]);
  const repos = formField.length > 0 ? formField : extractRepos(issue.body);

  if (labels.includes("repo-suggestion")) return repos;
  if (/^\s*(?:\[(?:repo|submission|suggest a repo)\]|suggest(?:ion)?\b|add\b)/i.test(issue.title)) return repos;
  // Some people list several repositories under a free-form title. Alerts, bug
  // reports and documentation requests also link several, but carry a label, a
  // [Tag] title or a bot author.
  const freeForm = labels.length === 0 && issue.user?.type !== "Bot" && !/^\s*\[/.test(issue.title);
  return freeForm && repos.length > 1 ? repos : [];
}

// Old validator branches can contain a legitimate entry that was later removed
// from main, so the branch may add more than one repository. expectedKey names
// the submitted one.
export function findSubmissionCandidate(mainRepos, branchRepos, expectedKey) {
  const mainKeys = new Set(mainRepos.map(repoKey));
  const additions = branchRepos.filter((repo) => !mainKeys.has(repoKey(repo)));
  const expected = additions.find((repo) => repoKey(repo) === expectedKey);
  if (expected) return expected;
  if (mainKeys.has(expectedKey)) return null;
  throw new Error(
    `Expected submission ${expectedKey} was not present in the PR branch; ` +
    `branch-only entries: ${additions.map(repoKey).join(", ") || "none"}`,
  );
}

export function mergeSubmissionCandidate(mainRepos, candidate) {
  const normalizedCandidate = normalizeSubmissionCandidate(candidate);

  const next = [...mainRepos, normalizedCandidate];
  const errors = validateRepos(next);
  if (errors.length > 0) {
    throw new Error(`Candidate repos.json is invalid:\n${errors.join("\n")}`);
  }
  return next;
}

export function normalizeSubmissionCandidate(candidate) {
  const rawCategory = String(candidate?.category || "").trim();
  const canonicalCategory = CANONICAL_CATEGORIES.find(
    (category) => rawCategory === category || rawCategory.startsWith(`${category} `),
  );
  return canonicalCategory && canonicalCategory !== rawCategory
    ? { ...candidate, category: canonicalCategory }
    : { ...candidate };
}

// Entries a PR branch added relative to the commit it forked from. Diffing
// against the merge-base (not current main) matters for stale fork PRs: an
// entry main removed after the fork point is still on the branch, and a
// branch-vs-main diff would resurrect it as an "addition".
export function findBranchAdditions(baseRepos, branchRepos) {
  const baseKeys = new Set(baseRepos.map(repoKey));
  return branchRepos.filter((repo) => !baseKeys.has(repoKey(repo)));
}

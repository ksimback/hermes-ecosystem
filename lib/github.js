/**
 * Shared GitHub API helpers for Hermes Atlas build scripts.
 */

import { setTimeout as sleep } from "node:timers/promises";

const DEFAULT_HEADERS = {
  Accept: "application/vnd.github+json",
  "User-Agent": "hermes-atlas-build",
};

export function githubHeaders(token) {
  return {
    ...DEFAULT_HEADERS,
    Authorization: `Bearer ${token}`,
  };
}

const README_MAX_CHARS = 50000;
const README_MAX_ATTEMPTS = 3;

/**
 * Fetch README content for a single repo.
 * Returns raw markdown, or null when GitHub says there is none. Throws when it
 * could not be fetched, so a rate limit or outage is not mistaken for a project
 * without a README.
 */
export async function fetchReadme(owner, repo, headers) {
  for (let attempt = 1; ; attempt++) {
    try {
      const res = await fetch(
        `https://api.github.com/repos/${owner}/${repo}/readme`,
        {
          headers: {
            ...headers,
            Accept: "application/vnd.github.raw+json",
          },
        }
      );

      if (res.status === 404) return null;
      if (!res.ok) throw new Error(`HTTP ${res.status}`);

      const text = await res.text();
      return text.length > README_MAX_CHARS ? truncateReadme(text, owner, repo) : text;
    } catch (e) {
      if (attempt === README_MAX_ATTEMPTS) {
        throw new Error(`Failed to fetch README for ${owner}/${repo}: ${e.message}`);
      }
      await sleep(1000 * attempt);
    }
  }
}

// Cuts at a blank line and closes an open code fence, so the note after it
// renders as a link and not as part of a table, link or code sample.
function truncateReadme(text, owner, repo) {
  const head = text.slice(0, README_MAX_CHARS);
  const kept = (head.match(/^[\s\S]*\n\r?\n/)?.[0] || head).trimEnd();

  let openFence = null;
  for (const [, fence, info] of kept.matchAll(/^ {0,3}(`{3,}|~{3,})(.*)$/gm)) {
    if (!openFence) openFence = fence;
    else if (fence.startsWith(openFence) && !info.trim()) openFence = null;
  }

  return (
    kept +
    (openFence ? `\n${openFence}` : "") +
    `\n\n---\n\n*README truncated. [Continue reading on GitHub](https://github.com/${owner}/${repo}#readme)*`
  );
}

const GRAPHQL_BATCH_SIZE = 40;
const GRAPHQL_MAX_ATTEMPTS = 3;

/**
 * Fetch metadata for all repos via GitHub GraphQL API (batched).
 * Returns { "owner/repo": { stars, description, homepage, language, license, pushedAt } }
 */
export async function fetchAllMetadata(repos, headers) {
  const metadata = {};

  for (let start = 0; start < repos.length; start += GRAPHQL_BATCH_SIZE) {
    const batch = repos.slice(start, start + GRAPHQL_BATCH_SIZE);
    const batchMetadata = await fetchMetadataBatch(batch, headers, start);
    Object.assign(metadata, batchMetadata);
  }

  return metadata;
}

async function fetchMetadataBatch(repos, headers, offset) {
  // Use GraphQL variables for owner/repo instead of interpolating them into the
  // query string, so repo metadata can never alter query structure.
  const varDecls = [];
  const variables = {};
  const repoQueries = repos
    .map((r, i) => {
      varDecls.push(`$owner${i}: String!`, `$name${i}: String!`);
      variables[`owner${i}`] = r.owner;
      variables[`name${i}`] = r.repo;
      return `repo${i}: repository(owner: $owner${i}, name: $name${i}) {
        stargazerCount
        description
        homepageUrl
        primaryLanguage { name }
        licenseInfo { spdxId }
        pushedAt
      }`;
    })
    .join("\n");

  const query = `query (${varDecls.join(", ")}) { ${repoQueries} }`;
  let lastError;

  for (let attempt = 1; attempt <= GRAPHQL_MAX_ATTEMPTS; attempt++) {
    try {
      const res = await fetch("https://api.github.com/graphql", {
        method: "POST",
        headers: { ...headers, "Content-Type": "application/json" },
        body: JSON.stringify({ query, variables }),
      });

      // Throw on failure so the caller (build-pages.js) fails loudly. Returning {}
      // here would silently regenerate every page with no stars/descriptions and
      // commit the broken output. Production stays on the last good build instead.
      if (!res.ok) {
        const body = await res.text().catch(() => "");
        throw new Error(`GitHub GraphQL ${res.status}: ${body.slice(0, 200)}`);
      }

      const data = await res.json();
      const nonNotFoundErrors = (data.errors || []).filter((err) => err.type !== "NOT_FOUND");
      if (nonNotFoundErrors.length > 0) {
        throw new Error(`GitHub GraphQL errors: ${JSON.stringify(nonNotFoundErrors).slice(0, 300)}`);
      }

      const metadata = {};
      repos.forEach((r, i) => {
        const node = data.data?.[`repo${i}`];
        if (node) {
          metadata[`${r.owner}/${r.repo}`] = {
            stars: node.stargazerCount,
            description: node.description || r.description,
            homepage: node.homepageUrl || null,
            language: node.primaryLanguage?.name || null,
            license: node.licenseInfo?.spdxId || null,
            pushedAt: node.pushedAt,
          };
        } else {
          console.warn(`  Missing metadata for ${r.owner}/${r.repo}; repo may be deleted, renamed, or private`);
        }
      });

      return metadata;
    } catch (err) {
      lastError = err;
      const retryable = /GitHub GraphQL 5\d\d/.test(err.message);
      if (!retryable || attempt === GRAPHQL_MAX_ATTEMPTS) break;
      console.warn(
        `  GitHub GraphQL batch ${offset + 1}-${offset + repos.length} failed (${err.message}); retrying attempt ${attempt + 1}/${GRAPHQL_MAX_ATTEMPTS}`
      );
      await sleep(1000 * attempt);
    }
  }

  throw lastError;
}

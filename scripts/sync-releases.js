#!/usr/bin/env node

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { GitHubApiError, GitHubClient, waitForMergeability } from "../lib/github-client.js";
import {
  latestStableRelease,
  planReleaseBatch,
  releaseBranchName,
  releaseTagFromPrTitle,
} from "../lib/release-sync.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");

function readResearchFiles(root = ROOT) {
  return fs.readdirSync(path.join(root, "research"), { recursive: true })
    .filter((file) => file.endsWith(".md"))
    .map((file) => ({
      path: `research/${file.split(path.sep).join("/")}`,
      content: fs.readFileSync(path.join(root, "research", file), "utf-8"),
    }));
}

function readLatestRelease(root = ROOT) {
  try {
    return JSON.parse(fs.readFileSync(path.join(root, "data", "latest-release.json"), "utf-8"));
  } catch {
    return null;
  }
}

async function dispatchRebuild(client, repository) {
  await client.request(
    "POST",
    `/repos/${repository}/actions/workflows/rebuild-chunks.yml/dispatches`,
    { ref: "main" },
  );
}

async function listAllReleases(client) {
  const releases = [];
  for (let page = 1; page <= 10; page++) {
    const batch = await client.request(
      "GET",
      `/repos/NousResearch/hermes-agent/releases?per_page=100&page=${page}`,
    );
    releases.push(...batch);
    if (batch.length < 100) break;
  }
  return releases;
}

export async function listOpenPulls(client, repository) {
  try {
    return await client.request("GET", `/repos/${repository}/pulls?state=open&per_page=100`);
  } catch (error) {
    if (!(error instanceof GitHubApiError) || error.status < 500) throw error;
  }

  console.warn("GitHub REST pull listing is unavailable — falling back to GraphQL");
  const [owner, name] = repository.split("/");
  const result = await client.request(
    "POST",
    "/graphql",
    {
      query: `query OpenPulls($owner: String!, $name: String!) {
        repository(owner: $owner, name: $name) {
          pullRequests(states: OPEN, first: 100) {
            nodes { number title state headRefName }
          }
        }
      }`,
      variables: { owner, name },
    },
    { retryableRead: true },
  );
  // GraphQL reports failures as HTTP 200 with an errors array.
  if (!result?.data?.repository) {
    throw new GitHubApiError(`GraphQL pull listing failed: ${JSON.stringify(result?.errors)}`, 502);
  }
  return result.data.repository.pullRequests.nodes.map((pull) => ({
    number: pull.number,
    title: pull.title,
    state: pull.state?.toLowerCase(),
    head: { ref: pull.headRefName },
  }));
}

async function closeTrackedReleasePrs(client, repository, trackedTags, { excludeNumber } = {}) {
  const pulls = await listOpenPulls(client, repository);
  for (const pr of pulls) {
    if (pr.number === excludeNumber || !pr.head?.ref?.startsWith("release-notes-")) continue;
    const tag = releaseTagFromPrTitle(pr.title);
    if (!tag || !trackedTags.has(tag)) continue;

    await client.request("POST", `/repos/${repository}/issues/${pr.number}/comments`, {
      body: `Auto-closed: ${tag} is already present on main. This release PR is superseded by the synchronized release corpus.`,
    });
    await client.request("PATCH", `/repos/${repository}/pulls/${pr.number}`, { state: "closed" });
    console.log(`Closed superseded release PR #${pr.number} (${tag})`);
  }
}

async function createOrMoveBranch(client, repository, branch, sha) {
  try {
    await client.request("POST", `/repos/${repository}/git/refs`, {
      ref: `refs/heads/${branch}`,
      sha,
    });
  } catch (error) {
    if (!(error instanceof GitHubApiError) || error.status !== 422) throw error;
    await client.request("PATCH", `/repos/${repository}/git/refs/heads/${branch}`, {
      sha,
      force: true,
    });
  }
}

export async function syncReleases({
  client,
  repository,
  researchFiles = readResearchFiles(),
  latestReleaseData = readLatestRelease(),
  mergeClient = client,
}) {
  const upstreamReleases = await listAllReleases(client);
  const plan = planReleaseBatch({ upstreamReleases, researchFiles });
  const upstreamLatest = latestStableRelease(upstreamReleases);
  const result = await ingestPlannedReleases({ client, mergeClient, repository, plan, upstreamLatest, latestReleaseData });

  // Ingest what is usable first, then fail the run so the workflow alert opens
  // instead of the run reporting a healthy "no missing releases".
  const problems = [];
  if (plan.unrecognized.length > 0) {
    problems.push(
      `Upstream published ${plan.unrecognized.length} stable release(s) with an unrecognized tag format: ` +
      `${plan.unrecognized.map((release) => release.tag_name || "(no tag)").join(", ")}. ` +
      "They were NOT ingested — update the release tag pattern in lib/release-sync.js.",
    );
  }
  if (plan.withoutNotes.length > 0) {
    problems.push(
      `No usable release notes for ${plan.withoutNotes.map((release) => release.tag_name).join(", ")}; NOT ingested. ` +
      "Later runs skip a release once a newer one is ingested, so add its notes by hand if they matter.",
    );
  }
  if (problems.length > 0) throw new Error(problems.join("\n"));
  return result;
}

async function ingestPlannedReleases({ client, mergeClient, repository, plan, upstreamLatest, latestReleaseData }) {
  if (plan.documents.length === 0) {
    try {
      await closeTrackedReleasePrs(client, repository, plan.trackedTags);
    } catch (error) {
      if (!(error instanceof GitHubApiError) || error.status < 500) throw error;
      console.warn(
        "Release corpus is current, but superseded release PR cleanup is temporarily unavailable; " +
        "deferring cleanup to the next reconciliation",
      );
    }
    console.log(`No missing releases (${plan.trackedTags.size} tags already tracked)`);
    const artifactTag = String(latestReleaseData?.tag || "");
    const artifactStale = upstreamLatest && artifactTag !== upstreamLatest.tag_name;
    if (artifactStale) {
      console.log(
        `Release corpus is current but latest-release.json is stale ` +
        `(${artifactTag || "missing"} != ${upstreamLatest.tag_name}); dispatching rebuild`,
      );
      await dispatchRebuild(client, repository);
    }
    return { merged: false, documents: [], rebuildDispatched: Boolean(artifactStale) };
  }

  await closeTrackedReleasePrs(client, repository, plan.trackedTags);

  const tags = plan.documents.map((document) => document.release.tag_name);
  const latestTag = tags.at(-1);
  console.log(`Missing ${tags.length} release(s): ${tags.join(", ")}`);

  const mainRef = await client.request("GET", `/repos/${repository}/git/ref/heads/main`);
  const baseCommit = await client.request("GET", `/repos/${repository}/git/commits/${mainRef.object.sha}`);

  const tree = [];
  for (const document of plan.documents) {
    const blob = await client.request("POST", `/repos/${repository}/git/blobs`, {
      content: document.content,
      encoding: "utf-8",
    });
    tree.push({ path: document.path, mode: "100644", type: "blob", sha: blob.sha });
  }

  const newTree = await client.request("POST", `/repos/${repository}/git/trees`, {
    base_tree: baseCommit.tree.sha,
    tree,
  });
  const commit = await client.request("POST", `/repos/${repository}/git/commits`, {
    // [skip ci]: see refreshSubmissionBranch in recover-repo-submissions.js.
    message: `Add Hermes Agent release notes: ${tags.join(", ")} [skip ci]`,
    tree: newTree.sha,
    parents: [mainRef.object.sha],
  });

  const branch = releaseBranchName(latestTag);
  const openPulls = await listOpenPulls(client, repository);
  const existingPull = openPulls.find(
    (pr) => pr.head?.ref?.startsWith("release-notes-") && releaseTagFromPrTitle(pr.title) === latestTag,
  );

  if (existingPull) {
    await client.request(
      "PATCH",
      `/repos/${repository}/git/refs/heads/${existingPull.head.ref}`,
      { sha: commit.sha, force: true },
    );
  } else {
    await createOrMoveBranch(client, repository, branch, commit.sha);
  }

  const pull = existingPull || await client.request("POST", `/repos/${repository}/pulls`, {
    title: `New release: Hermes Agent ${latestTag}`,
    body: [
      `Synchronizes ${tags.length} missing Hermes Agent release(s) into the Atlas knowledge base.`,
      "",
      ...plan.documents.map((document) => `- ${document.release.tag_name}: \`${document.path}\``),
      "",
      "This automation merges authoritative upstream release notes, then explicitly dispatches the RAG rebuild.",
    ].join("\n"),
    head: branch,
    base: "main",
  });

  const mergeablePull = await waitForMergeability(client, repository, pull.number);
  if (!mergeablePull.mergeable) {
    throw new Error(
      `PR #${pull.number} is not mergeable (state=${mergeablePull.mergeable_state}); leaving it open for the next retry`,
    );
  }

  const merge = await mergeClient.request("PUT", `/repos/${repository}/pulls/${pull.number}/merge`, {
    sha: commit.sha,
    merge_method: "merge",
    commit_title: `Ingest Hermes Agent releases through ${latestTag} [skip ci]`,
  });
  if (!merge.merged) {
    throw new Error(`GitHub did not merge PR #${pull.number}: ${merge.message || "unknown reason"}`);
  }

  const nowTracked = new Set([...plan.trackedTags, ...tags]);
  await closeTrackedReleasePrs(client, repository, nowTracked, { excludeNumber: pull.number });

  await dispatchRebuild(client, repository);

  console.log(`Merged PR #${pull.number} (${tags.join(", ")}) and dispatched the knowledge-base rebuild`);
  return { merged: true, documents: plan.documents, pullNumber: pull.number };
}

async function main() {
  const token = process.env.GITHUB_TOKEN;
  const repository = process.env.GITHUB_REPOSITORY;
  if (!token) throw new Error("GITHUB_TOKEN is required");
  if (!repository) throw new Error("GITHUB_REPOSITORY is required");

  // main is protected by a ruleset (PR + unit tests). The merge uses the
  // Hermes Atlas Bot app (MERGE_TOKEN), which is on the bypass list; the PR
  // itself stays on GITHUB_TOKEN.
  const client = new GitHubClient({ token });
  const mergeToken = process.env.MERGE_TOKEN;
  await syncReleases({ client, repository, mergeClient: mergeToken ? new GitHubClient({ token: mergeToken }) : client });
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((error) => {
    console.error(error.stack || error);
    process.exit(1);
  });
}

#!/usr/bin/env node

import path from "node:path";
import { fileURLToPath } from "node:url";
import { GitHubClient, listAll, waitForMergeability } from "../lib/github-client.js";
import {
  extractRepos,
  findSubmissionCandidate,
  mergeSubmissionCandidate,
  repoKey,
  submittedRepos,
} from "../lib/repo-submission.js";

function decodeJsonFile(file) {
  return JSON.parse(Buffer.from(file.content, "base64").toString("utf-8"));
}

async function getReposFile(client, repository, ref) {
  return client.request(
    "GET",
    `/repos/${repository}/contents/data/repos.json?ref=${encodeURIComponent(ref)}`,
  );
}

async function comment(client, repository, issueNumber, body) {
  await client.request("POST", `/repos/${repository}/issues/${issueNumber}/comments`, { body });
}

function trackerTitle(pullNumber) {
  return `[Workflow] Validator PR #${pullNumber} needs manual review`;
}

async function refreshSubmissionBranch({
  client,
  repository,
  pull,
  mainSha,
  mainTreeSha,
  nextRepos,
}) {
  const blob = await client.request("POST", `/repos/${repository}/git/blobs`, {
    content: `${JSON.stringify(nextRepos, null, 2)}\n`,
    encoding: "utf-8",
  });
  const tree = await client.request("POST", `/repos/${repository}/git/trees`, {
    base_tree: mainTreeSha,
    tree: [{
      path: "data/repos.json",
      mode: "100644",
      type: "blob",
      sha: blob.sha,
    }],
  });
  const commit = await client.request("POST", `/repos/${repository}/git/commits`, {
    // [skip ci]: GitHub holds pull_request runs on GITHUB_TOKEN PRs for approval
    // and marks them failed when the PR closes. They never execute a job.
    message: `Refresh validator PR #${pull.number} onto latest main [skip ci]`,
    tree: tree.sha,
    parents: [mainSha],
  });
  await client.request(
    "PATCH",
    `/repos/${repository}/git/refs/heads/${pull.head.ref}`,
    { sha: commit.sha, force: true },
  );
}

function expectedRepoKey(pull) {
  const [repo] = extractRepos(pull.body);
  if (!repo) {
    throw new Error("Could not identify the submitted repository from the PR body");
  }
  return repo.key;
}

async function closeIssue(client, repository, issue, body, stateReason) {
  await comment(client, repository, issue.number, body);
  await client.request("PATCH", `/repos/${repository}/issues/${issue.number}`, {
    state: "closed",
    state_reason: stateReason,
  });
}

async function closePull(client, repository, pull, body, tracker) {
  await comment(client, repository, pull.number, body);
  await client.request("PATCH", `/repos/${repository}/pulls/${pull.number}`, { state: "closed" });
  await closeTracker(client, repository, tracker);
}

// Only a 404 means gone; any other error is thrown so nothing merges or closes
// on a GitHub outage. Renamed repos redirect and count as existing.
async function repoExists(client, key) {
  try {
    await client.request("GET", `/repos/${key}`);
    return true;
  } catch (error) {
    if (error.status !== 404) throw error;
    return false;
  }
}

// Closes single-repo suggestions that are already cataloged or whose repo is
// gone. Returns the closed issue numbers; errors go to `failures` so one
// unreadable repo cannot hold up the rest.
async function reconcileSuggestionIssues(client, repository, suggestionIssues, failures) {
  const closed = new Set();
  if (suggestionIssues.length === 0) return closed;
  const mainFile = await getReposFile(client, repository, "main");
  const catalogKeys = new Set(decodeJsonFile(mainFile).map(repoKey));

  for (const issue of suggestionIssues) {
    const repos = submittedRepos(issue);
    if (repos.length !== 1) continue;
    const [{ key, url }] = repos;
    try {
      if (catalogKeys.has(key)) {
        await closeIssue(client, repository, issue, `Auto-closed: ${key} is present in the current Atlas catalog.`, "completed");
        closed.add(issue.number);
      } else if (!(await repoExists(client, key))) {
        await closeIssue(client, repository, issue, `Auto-closed: ${url} no longer exists (GitHub returned 404).`, "not_planned");
        closed.add(issue.number);
      }
    } catch (error) {
      failures.push(`issue #${issue.number}: ${error.message}`);
    }
  }
  return closed;
}

// A submission the validator never answered: its run was cancelled (GitHub
// keeps one pending run per concurrency group), its event was missed, or the
// run failed on a GitHub error.
async function isStranded(client, repository, issue) {
  if (submittedRepos(issue).length === 0) return false;
  const comments = await listAll(client, `/repos/${repository}/issues/${issue.number}/comments`);
  return !comments.some((item) => item.user?.login === "github-actions[bot]");
}

async function closeTracker(client, repository, tracker) {
  if (!tracker) return;
  await closeIssue(client, repository, tracker, "Recovered automatically; the validator PR is no longer blocked.", "completed");
}

async function ensureTracker(client, repository, trackers, pull, reason) {
  const title = trackerTitle(pull.number);
  const existing = trackers.get(title);
  const body = `Validator recovery could not merge PR #${pull.number}.\n\n**Reason:** \`${reason}\`\n\nThe recovery job will retry on its next run.`;
  if (existing) {
    await comment(client, repository, existing.number, body);
    return;
  }
  const issue = await client.request("POST", `/repos/${repository}/issues`, {
    title,
    body,
    labels: ["workflow-issue"],
  });
  trackers.set(title, issue);
}

export async function recoverRepoSubmissions({ client, repository, mergeClient = client }) {
  const [allPulls, issuesAndPulls] = await Promise.all([
    listAll(client, `/repos/${repository}/pulls?state=open`),
    listAll(client, `/repos/${repository}/issues?state=open`),
  ]);
  const issues = issuesAndPulls.filter((issue) => !issue.pull_request);
  const labelled = (name) => issues.filter((issue) => issue.labels.some((label) => label.name === name));
  const pulls = allPulls
    .filter((pull) => pull.head?.ref?.startsWith("add-repo-"))
    .filter((pull) => pull.head?.repo?.full_name === repository)
    .sort((a, b) => Date.parse(a.created_at) - Date.parse(b.created_at));
  const trackers = new Map(labelled("workflow-issue").map((issue) => [issue.title, issue]));
  const failures = [];
  let mergedCount = 0;

  for (const pull of pulls) {
    try {
      const files = await client.request(
        "GET",
        `/repos/${repository}/pulls/${pull.number}/files?per_page=100`,
      );
      if (files.length !== 1 || files[0].filename !== "data/repos.json") {
        throw new Error(`PR changes unexpected files: ${files.map((file) => file.filename).join(", ")}`);
      }

      const mainRef = await client.request("GET", `/repos/${repository}/git/ref/heads/main`);
      const mainSha = mainRef.object.sha;
      const [mainCommit, mainFile, branchFile] = await Promise.all([
        client.request("GET", `/repos/${repository}/git/commits/${mainSha}`),
        getReposFile(client, repository, mainSha),
        getReposFile(client, repository, pull.head.ref),
      ]);
      const mainRepos = decodeJsonFile(mainFile);
      const branchRepos = decodeJsonFile(branchFile);
      const candidate = findSubmissionCandidate(mainRepos, branchRepos, expectedRepoKey(pull));
      const tracker = trackers.get(trackerTitle(pull.number));

      if (!candidate) {
        await closePull(client, repository, pull, "Auto-closing: this repo is already present on main.", tracker);
        continue;
      }

      // A submission can wait days for its merge. A repo deleted meanwhile would
      // break every stars refresh (#1533).
      if (!(await repoExists(client, repoKey(candidate)))) {
        await closePull(
          client,
          repository,
          pull,
          `Auto-closing: https://github.com/${repoKey(candidate)} no longer exists (GitHub returned 404).`,
          tracker,
        );
        continue;
      }

      // Drafts carry validation warnings. Marking the PR ready for review is
      // the maintainer's approval; the next run then merges it.
      if (pull.draft) {
        console.log(`PR #${pull.number} awaits maintainer review; skipping.`);
        continue;
      }

      const nextRepos = mergeSubmissionCandidate(mainRepos, candidate);
      await refreshSubmissionBranch({
        client,
        repository,
        pull,
        mainSha,
        mainTreeSha: mainCommit.tree.sha,
        nextRepos,
      });

      const mergeable = await waitForMergeability(client, repository, pull.number);
      if (!mergeable.mergeable) {
        throw new Error(`PR is not mergeable after refresh (state=${mergeable.mergeable_state})`);
      }
      const merge = await mergeClient.request("PUT", `/repos/${repository}/pulls/${pull.number}/merge`, {
        sha: mergeable.head.sha,
        merge_method: "squash",
        commit_title: `Add ${candidate.owner}/${candidate.repo} to Atlas ecosystem (#${pull.number}) [skip ci]`,
      });
      if (!merge.merged) throw new Error(merge.message || "GitHub declined the merge");

      mergedCount++;
      await closeTracker(client, repository, tracker);
      console.log(`Recovered and merged PR #${pull.number}: ${repoKey(candidate)}`);
    } catch (error) {
      failures.push(`#${pull.number}: ${error.message}`);
      await ensureTracker(client, repository, trackers, pull, error.message);
    }
  }

  // The merge commits skip CI, so nothing else rebuilds the site.
  if (mergedCount > 0) {
    await client.request(
      "POST",
      `/repos/${repository}/actions/workflows/build-pages.yml/dispatches`,
      { ref: "main" },
    );
  }

  // Close tracker issues for PRs that are no longer open (for example #507).
  const openNumbers = new Set(pulls.map((pull) => pull.number));
  for (const issue of trackers.values()) {
    const pullNumber = Number(issue.title.match(/^\[Workflow\] Validator PR #(\d+)/)?.[1]);
    if (pullNumber && !openNumbers.has(pullNumber)) {
      await closeTracker(client, repository, issue);
    }
  }

  const closed = await reconcileSuggestionIssues(client, repository, labelled("repo-suggestion"), failures);

  // One dispatch carries every stranded issue: the workflow validates them one
  // after another, while separate dispatches would cancel each other.
  const stranded = [];
  for (const issue of issues) {
    if (!closed.has(issue.number) && await isStranded(client, repository, issue)) stranded.push(issue.number);
  }
  stranded.sort((a, b) => a - b);
  if (stranded.length > 0) {
    await client.request(
      "POST",
      `/repos/${repository}/actions/workflows/validate-repo-suggestion.yml/dispatches`,
      { ref: "main", inputs: { issue_number: stranded.join(",") } },
    );
    console.log(`Dispatched validation of stranded issues: ${stranded.join(", ")}`);
  }

  if (failures.length > 0) {
    throw new Error(`Repo-submission recovery incomplete:\n${failures.join("\n")}`);
  }

  console.log(`Repo-submission recovery complete: ${mergedCount} merged`);
  return { mergedCount, dispatchedIssues: stranded };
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
  await recoverRepoSubmissions({ client, repository, mergeClient: mergeToken ? new GitHubClient({ token: mergeToken }) : client });
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((error) => {
    console.error(error.stack || error);
    process.exit(1);
  });
}

import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

import {
  validateRepos,
  CANONICAL_CATEGORIES,
} from "../scripts/validate-repos-json.js";

const validRepo = {
  owner: "example",
  repo: "hermes-example",
  name: "hermes-example",
  description: "Example Hermes integration",
  stars: 1,
  url: "https://github.com/example/hermes-example",
  official: false,
  category: "Developer Tools",
};

test("the committed catalog is valid", () => {
  const repos = JSON.parse(fs.readFileSync(new URL("../data/repos.json", import.meta.url), "utf8"));
  assert.deepEqual(validateRepos(repos), []);
});

test("validates a well-formed repos.json entry", () => {
  assert.deepEqual(validateRepos([validRepo]), []);
});

test("reports missing required fields", () => {
  const { owner: _owner, ...missingOwner } = validRepo;

  assert.deepEqual(validateRepos([missingOwner]), [
    "[0] missing required field: owner",
  ]);
});

test("rejects duplicate owner/repo pairs case-insensitively", () => {
  const duplicate = { ...validRepo, owner: "Example", repo: "Hermes-Example" };

  assert.deepEqual(validateRepos([validRepo, duplicate]), [
    "[1] duplicate owner/repo: example/hermes-example",
  ]);
});

test("rejects owner/repo names outside the GitHub-safe charset", () => {
  const injectionOwner = {
    ...validRepo,
    owner: 'evil"){ hacked }',
    url: 'https://github.com/evil"){ hacked }/hermes-example',
  };
  const injectionRepo = {
    ...validRepo,
    repo: "hermes`example${x}",
    url: "https://github.com/example/hermes`example${x}",
  };
  const traversalRepo = {
    ...validRepo,
    repo: "a/b",
    url: "https://github.com/example/a/b",
  };

  assert.deepEqual(validateRepos([injectionOwner]), [
    '[0] owner contains characters outside [A-Za-z0-9_.-]: evil"){ hacked }',
  ]);
  assert.deepEqual(validateRepos([injectionRepo]), [
    "[0] repo contains characters outside [A-Za-z0-9_.-]: hermes`example${x}",
  ]);
  assert.deepEqual(validateRepos([traversalRepo]), [
    "[0] repo contains characters outside [A-Za-z0-9_.-]: a/b",
  ]);
});

test("rejects . and .. as owner or repo", () => {
  for (const [field, value] of [["owner", ".."], ["owner", "."], ["repo", ".."], ["repo", "."]]) {
    const entry = { ...validRepo, [field]: value };
    entry.url = `https://github.com/${entry.owner}/${entry.repo}`;
    assert.deepEqual(validateRepos([entry]), [
      `[0] ${field} must not be a relative path segment: ${value}`,
    ]);
  }
});

test("rejects invalid category, URL, official, and stars values", () => {
  const badRepo = {
    ...validRepo,
    category: "Random Stuff",
    url: "https://example.com/example/hermes-example",
    official: "false",
    stars: -1,
  };

  assert.deepEqual(validateRepos([badRepo]), [
    `[0] category must be one of: ${CANONICAL_CATEGORIES.join(", ")}`,
    "[0] url must match https://github.com/example/hermes-example",
    "[0] official must be boolean",
    "[0] stars must be a non-negative integer",
  ]);
});

import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { ESLint } from "eslint";
import globals from "globals";
import YAML from "yaml";

// Catches references to names that no longer exist. The unit suite imports
// few of the entry points, and scripts inside workflow YAML are only ever run
// by GitHub, so a deleted constant there would otherwise surface in production.

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const WORKFLOWS = path.join(ROOT, ".github", "workflows");
const RULES = { "no-undef": 2, "no-const-assign": 2, "no-dupe-keys": 2, "no-unreachable": 2, "no-unused-vars": [2, { caughtErrors: "none", argsIgnorePattern: "^_", varsIgnorePattern: "^_" }] };

function linter(names, sourceType) {
  return new ESLint({
    cwd: ROOT,
    overrideConfigFile: true,
    overrideConfig: { languageOptions: { ecmaVersion: "latest", sourceType, globals: names }, rules: RULES },
  });
}

const problems = (label, results) =>
  results.flatMap((r) => r.messages.map((m) => `${label ?? path.relative(ROOT, r.filePath)}:${m.line} ${m.message}`));

test("server code, scripts and tests have no undefined or unused names", async () => {
  const results = await linter(globals.node, "module").lintFiles(["api", "lib", "scripts", "tests"]);
  assert.deepEqual(problems(null, results), []);
});

test("browser scripts have no undefined or unused names", async () => {
  const results = await linter(globals.browser, "script").lintFiles(["assets/js"]);
  assert.deepEqual(problems(null, results), []);
});

test("workflow scripts parse, and every steps.<id> reference exists", async () => {
  const injected = Object.fromEntries(["github", "context", "core", "getOctokit"].map((name) => [name, "readonly"]));
  const eslint = linter({ ...globals.node, ...injected }, "commonjs");
  const found = [];
  for (const file of fs.readdirSync(WORKFLOWS)) {
    const source = fs.readFileSync(path.join(WORKFLOWS, file), "utf8");
    const steps = Object.values(YAML.parse(source).jobs).flatMap((job) => job.steps);
    for (const step of steps) {
      if (!step.with?.script) continue;
      found.push(...problems(`${file} "${step.name}"`, await eslint.lintText(`(async () => {\n${step.with.script}\n})()`)));
    }
    const ids = new Set(steps.map((step) => step.id));
    for (const [, id] of source.matchAll(/\bsteps\.([\w-]+)\./g)) {
      if (!ids.has(id)) found.push(`${file}: no step has id "${id}"`);
    }
  }
  assert.deepEqual(found, []);
});

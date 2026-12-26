import { spawnSync } from "node:child_process";
import fs from "node:fs";

import YAML from "yaml";

function workflowStep(file, stepName) {
  const source = fs.readFileSync(new URL(`../.github/workflows/${file}`, import.meta.url), "utf-8");
  const step = Object.values(YAML.parse(source).jobs)
    .flatMap((job) => job.steps)
    .find(({ name }) => name === stepName);
  if (!step) throw new Error(`${file} has no step "${stepName}"`);
  return step;
}

/**
 * Returns the body of an `actions/github-script` step as a callable function,
 * so tests can run the exact script a workflow runs against a fake client.
 */
export function workflowScript(file, stepName) {
  const AsyncFunction = (async () => {}).constructor;
  const names = ["github", "context", "core", "require", "getOctokit", "process", "console", "setTimeout"];
  const script = new AsyncFunction(...names, workflowStep(file, stepName).with.script);
  return (scope) => script(...names.map((name) => scope[name]));
}

/** The shell script of a `run:` step. */
export const workflowShell = (file, stepName) => workflowStep(file, stepName).run;

/** Records what an `actions/github-script` step reports through `core`. */
export function coreRecorder() {
  return {
    outputs: {},
    setOutput(name, value) { this.outputs[name] = value; },
    setFailed(message) { this.failed = message; },
    info() {},
  };
}

/**
 * Runs a script that calls the GitHub API on import, with `fetch` answered from
 * `routes`: [path pattern, response, status = 200], first match wins. A response
 * array wrapped in { sequence } is served one item per call. Unmatched writes
 * succeed. Returns the run plus every write as { method, path, body, auth }.
 */
export function runWithGitHub(script, { routes, env = {}, args = [] }) {
  const stub = `
    const routes = ${JSON.stringify(routes)};
    globalThis.setTimeout = (resolve) => setImmediate(resolve);
    globalThis.fetch = async (url, { method = "GET", headers, body } = {}) => {
      const path = url.replace(/^https:\\/\\/api\\.github\\.com\\/repos\\/[^/]+\\/[^/]+/, "");
      const route = routes.find(([pattern]) => new RegExp(pattern).test(method + " " + path));
      if (method !== "GET") console.log("WRITE " + JSON.stringify({ method, path, body: body && JSON.parse(body), auth: headers.Authorization }));
      if (!route && method === "GET") throw new Error("Unexpected request: " + path);
      let [, response, status = 200] = route || [, {}];
      if (response?.sequence) response = response.sequence.length > 1 ? response.sequence.shift() : response.sequence[0];
      const text = typeof response === "string" ? response : JSON.stringify(response);
      return new Response(text, { status });
    };`;
  const result = spawnSync(
    process.execPath,
    ["--import", `data:text/javascript,${encodeURIComponent(stub)}`, script, ...args],
    { encoding: "utf-8", env: { PATH: process.env.PATH, GITHUB_TOKEN: "read-token", GITHUB_REPOSITORY: "o/r", ...env } },
  );
  const writes = [...result.stdout.matchAll(/^WRITE (.+)$/gm)].map((match) => JSON.parse(match[1]));
  return { ...result, writes };
}

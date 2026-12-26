import fs from "node:fs";

/**
 * Returns the body of an `actions/github-script` step as a callable function,
 * so tests can run the exact script a workflow runs against a fake client.
 */
export function workflowScript(file, stepName) {
  const lines = fs.readFileSync(new URL(`../.github/workflows/${file}`, import.meta.url), "utf-8").split("\n");
  const start = lines.findIndex((line) => line.trim() === `- name: ${stepName}`);
  if (start === -1) throw new Error(`${file} has no step "${stepName}"`);
  const from = lines.findIndex((line, i) => i > start && line.trim() === "script: |") + 1;
  const indent = lines[from].match(/^ */)[0].length;
  const body = [];
  for (const line of lines.slice(from)) {
    if (line.trim() && line.match(/^ */)[0].length < indent) break;
    body.push(line.slice(indent));
  }
  const AsyncFunction = (async () => {}).constructor;
  const names = ["github", "context", "core", "require", "getOctokit", "process", "console", "setTimeout"];
  const script = new AsyncFunction(...names, body.join("\n"));
  return (scope) => script(...names.map((name) => scope[name]));
}

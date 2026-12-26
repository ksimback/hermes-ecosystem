import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const REPO = fileURLToPath(new URL("..", import.meta.url));

/**
 * Runs scripts/<name> in a temporary project root that holds only `files`
 * ({ "relative/path": string | Buffer | object }). `respond` replaces fetch: it gets
 * (url, body, headers) and returns { status?, text? | json? }. It runs in the
 * child process, so it cannot use variables from the test. Delays are skipped.
 */
export function runScript(t, name, { files, respond, env = {} }) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "atlas-script-"));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const write = (rel, content) => {
    const file = path.join(root, rel);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, typeof content === "string" || Buffer.isBuffer(content) ? content : JSON.stringify(content));
  };

  write("package.json", { type: "module" });
  write(`scripts/${name}`, fs.readFileSync(path.join(REPO, "scripts", name), "utf-8"));
  fs.symlinkSync(path.join(REPO, "lib"), path.join(root, "lib"));
  for (const [rel, content] of Object.entries(files)) write(rel, content);
  write("stub.js", `
    import fs from "node:fs";
    import { syncBuiltinESMExports } from "node:module";
    import timers from "node:timers/promises";
    timers.setTimeout = async () => {};
    syncBuiltinESMExports();
    globalThis.setTimeout = (fn) => setImmediate(fn);
    const respond = ${respond};
    globalThis.fetch = async (url, init) => {
      const body = init?.body && JSON.parse(init.body);
      fs.appendFileSync("requests.jsonl", JSON.stringify({ url: String(url), body }) + "\\n");
      const { status = 200, text, json } = respond(String(url), body, init?.headers);
      return new Response(text ?? JSON.stringify(json ?? {}), { status });
    };
  `);

  const { GITHUB_OUTPUT: _, ...inherited } = process.env;
  const result = spawnSync(
    process.execPath,
    ["--import", pathToFileURL(path.join(root, "stub.js")).href, `scripts/${name}`],
    { cwd: root, encoding: "utf-8", env: { ...inherited, GITHUB_TOKEN: "t", LLM_API_KEY: "k", ...env } },
  );
  const read = (rel) => fs.readFileSync(path.join(root, rel), "utf-8");
  return {
    root,
    status: result.status,
    output: result.stdout + result.stderr,
    read,
    readJson: (rel) => JSON.parse(read(rel)),
    requests: fs.existsSync(path.join(root, "requests.jsonl"))
      ? read("requests.jsonl").trim().split("\n").map((line) => JSON.parse(line))
      : [],
  };
}

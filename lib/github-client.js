import { githubHeaders } from "./github.js";

export class GitHubApiError extends Error {
  constructor(message, status) {
    super(message);
    this.name = "GitHubApiError";
    this.status = status;
  }
}

/** REST client for the automation scripts. Reads retry on 429 and 5xx; writes never do. */
export class GitHubClient {
  constructor({
    token,
    fetchImpl = fetch,
    sleepImpl = (ms) => new Promise((resolve) => setTimeout(resolve, ms)),
    maxReadAttempts = 4,
    retryDelayMs = 1000,
  }) {
    this.token = token;
    this.fetchImpl = fetchImpl;
    this.sleepImpl = sleepImpl;
    this.maxReadAttempts = maxReadAttempts;
    this.retryDelayMs = retryDelayMs;
  }

  async request(method, apiPath, body, { retryableRead = false } = {}) {
    const attempts = method === "GET" || retryableRead ? this.maxReadAttempts : 1;

    for (let attempt = 1; attempt <= attempts; attempt++) {
      let response;
      try {
        response = await this.fetchImpl(`https://api.github.com${apiPath}`, {
          method,
          headers: {
            ...githubHeaders(this.token),
            "Content-Type": "application/json",
            "X-GitHub-Api-Version": "2022-11-28",
          },
          body: body === undefined ? undefined : JSON.stringify(body),
        });
      } catch (error) {
        if (attempt >= attempts) throw error;
        const delay = this.retryDelayMs * attempt;
        console.warn(`GitHub read failed — retrying in ${delay}ms (attempt ${attempt + 1}/${attempts})`);
        await this.sleepImpl(delay);
        continue;
      }

      const text = await response.text();
      let data = null;
      if (text) {
        try {
          data = JSON.parse(text);
        } catch {
          data = text;
        }
      }
      if (response.ok) return data;

      const message = data && typeof data === "object" ? data.message : text;
      const error = new GitHubApiError(
        `${method} ${apiPath} failed (${response.status}): ${message}`,
        response.status,
      );
      const retryable = response.status === 429 || response.status >= 500;
      if (!retryable || attempt >= attempts) throw error;

      const retryAfterSeconds = Number(response.headers?.get?.("retry-after"));
      const delay = Number.isFinite(retryAfterSeconds) && retryAfterSeconds > 0
        ? retryAfterSeconds * 1000
        : this.retryDelayMs * attempt;
      console.warn(
        `GitHub returned ${response.status} — retrying read in ${delay}ms ` +
        `(attempt ${attempt + 1}/${attempts})`,
      );
      await this.sleepImpl(delay);
    }
  }
}

/** Every item of a paginated list endpoint. */
export async function listAll(client, apiPath) {
  const separator = apiPath.includes("?") ? "&" : "?";
  const items = [];
  for (let page = 1; ; page++) {
    const batch = await client.request("GET", `${apiPath}${separator}per_page=100&page=${page}`);
    items.push(...batch);
    if (batch.length < 100) return items;
  }
}

export async function waitForMergeability(client, repository, pullNumber) {
  let pull = null;
  for (let attempt = 1; attempt <= 12; attempt++) {
    pull = await client.request("GET", `/repos/${repository}/pulls/${pullNumber}`);
    if (pull.mergeable !== null) return pull;
    await new Promise((resolve) => setTimeout(resolve, 5000));
  }
  throw new Error(`PR #${pullNumber} mergeability did not settle (state=${pull.mergeable_state})`);
}

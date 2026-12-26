// Gate for data/plugins.json — the curated Plugins Hub (/plugins/): a short
// list of official-catalog Hermes plugins worth running, grouped by job.
// Mirrors scripts/validate-skills-json.js.
//
// Invariants that matter and aren't obvious from reading the file:
//
//  1. Catalog installs only. Every `install` must be exactly
//     `hermes plugins install <name>` — the hub only recommends entries from
//     the official plugin catalog, which are reviewed and pinned to a commit.
//     A branch-tip `owner/repo` install would quietly bypass that review.
//  2. Unlike skills, a plugin does NOT need to be in data/repos.json: most
//     official plugins share the NousResearch/hermes-official-plugins
//     monorepo. The hub links an Atlas project page only when one exists.
//  3. Each group needs >=2 plugins (a group of one is a single card, not a
//     grouping) and at most one topPick (the hub renders one hero per group).
//  4. testedAgainst stays null until the Atlas actually install-tests the
//     picks — the hub's freshness line reads it, so it must never be faked.

import { checkGroupMembership, checkGroups, checkIsoDate, isNonEmptyString, isPlainObject } from "../lib/validation.js";

export const VALID_TIERS = ["official", "verified", "community"];
export const MIN_GROUP_PLUGINS = 2;
export const REPO_RE = /^[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?\/[A-Za-z0-9._-]+$/;
// Catalog names only: an "owner/repo" name would make `install` a branch-tip install.
const CATALOG_NAME_RE = /^[A-Za-z0-9][A-Za-z0-9_.-]*$/;

export function expectedInstall(name) {
  return `hermes plugins install ${name}`;
}

/**
 * @param {unknown} pluginsData   parsed data/plugins.json
 * @returns {string[]} human-readable errors; empty means valid
 */
export function validatePlugins(pluginsData) {
  const errors = [];

  if (!isPlainObject(pluginsData)) {
    return ["data/plugins.json must contain a top-level object"];
  }

  // ── top-level fields ──
  checkIsoDate(errors, "updatedAt", pluginsData.updatedAt);
  checkIsoDate(errors, "catalogCheckedAt", pluginsData.catalogCheckedAt);

  if (!Number.isInteger(pluginsData.catalogEntries) || pluginsData.catalogEntries <= 0) {
    errors.push("catalogEntries must be a positive integer (the official catalog's entry count)");
  }

  const tested = pluginsData.testedAgainst;
  if (tested !== null && (!isNonEmptyString(tested) || !tested.trim().startsWith("v"))) {
    errors.push('testedAgainst must be null (not install-tested) or a string starting with "v" (e.g. "v0.22.6")');
  }

  if (pluginsData.testNote !== undefined && (!isNonEmptyString(pluginsData.testNote) || tested === null)) {
    errors.push("testNote, when present, must be a non-empty string and needs testedAgainst set");
  }

  if (!Array.isArray(pluginsData.skipped) || pluginsData.skipped.some((s) => !isNonEmptyString(s))) {
    errors.push("skipped must be an array of non-empty strings");
  }

  const useCases = Array.isArray(pluginsData.useCases) ? pluginsData.useCases : null;
  if (!useCases || useCases.length === 0) {
    errors.push("useCases must be a non-empty array");
  }

  const plugins = Array.isArray(pluginsData.plugins) ? pluginsData.plugins : null;
  if (!plugins || plugins.length === 0) {
    errors.push("plugins must be a non-empty array");
  }

  if (!useCases || !plugins) {
    return errors;
  }

  const groupSlugs = checkGroups(errors, useCases);

  // ── plugins ──
  const seenNames = new Set();
  const members = [];

  plugins.forEach((plugin, index) => {
    const label = isNonEmptyString(plugin?.name) ? `plugins[${plugin.name}]` : `plugins[${index}]`;

    if (!isPlainObject(plugin)) {
      errors.push(`${label} entry must be an object`);
      return;
    }
    members.push({ label, name: plugin.name, entry: plugin });

    if (!isNonEmptyString(plugin.name) || !CATALOG_NAME_RE.test(plugin.name)) {
      errors.push(`${label} name must be an official catalog name (letters, digits, ".", "_", "-")`);
    } else if (seenNames.has(plugin.name)) {
      errors.push(`${label} duplicate plugin name "${plugin.name}"`);
    } else {
      seenNames.add(plugin.name);
    }

    for (const field of ["title", "shelf", "verdict"]) {
      if (!isNonEmptyString(plugin[field])) {
        errors.push(`${label} ${field} must be a non-empty string`);
      }
    }

    if (!isNonEmptyString(plugin.repo) || !REPO_RE.test(plugin.repo)) {
      errors.push(`${label} repo must be a GitHub "owner/name" string`);
    }

    if (!VALID_TIERS.includes(plugin.tier)) {
      errors.push(`${label} tier must be one of: ${VALID_TIERS.join(", ")}`);
    }

    if (plugin.requiresHermes !== null && !isNonEmptyString(plugin.requiresHermes)) {
      errors.push(`${label} requiresHermes must be a non-empty string or null`);
    }

    if (isNonEmptyString(plugin.name) && plugin.install !== expectedInstall(plugin.name)) {
      errors.push(
        `${label} install must be exactly "${expectedInstall(plugin.name)}" — the hub only recommends catalog installs (reviewed, pinned to a commit)`
      );
    }

    if ("caveat" in plugin && !isNonEmptyString(plugin.caveat)) {
      errors.push(`${label} caveat, when present, must be a non-empty string`);
    }
  });

  checkGroupMembership(errors, members, groupSlugs, { noun: "plugin", minimum: MIN_GROUP_PLUGINS });

  return errors;
}

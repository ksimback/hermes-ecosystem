// Checks shared by the data/*.json validators (scripts/validate-*.js).

export const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function isNonEmptyString(value) {
  return typeof value === "string" && value.trim().length > 0;
}

export function isPlainObject(value) {
  return !!value && typeof value === "object" && !Array.isArray(value);
}

/** Requires a real calendar date (not 2026-02-31) that is not in the future. */
export function checkIsoDate(errors, field, value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value) {
    errors.push(`${field} must be a YYYY-MM-DD date string`);
  } else if (date > new Date()) {
    errors.push(`${field} "${value}" is in the future`);
  }
}

/**
 * Checks the use-case groups of a hub (data/skills.json, data/plugins.json).
 * @returns {Set<string>} the defined group slugs
 */
export function checkGroups(errors, groups) {
  const slugs = new Set();

  groups.forEach((group, index) => {
    const label = isNonEmptyString(group?.slug) ? `useCases[${group.slug}]` : `useCases[${index}]`;

    if (!isPlainObject(group)) {
      errors.push(`${label} entry must be an object`);
      return;
    }

    if (!isNonEmptyString(group.slug)) {
      errors.push(`${label} slug must be a non-empty string`);
    } else {
      if (!SLUG_RE.test(group.slug)) {
        errors.push(`${label} slug must be lowercase kebab-case`);
      }
      if (slugs.has(group.slug)) errors.push(`${label} duplicate slug`);
      slugs.add(group.slug);
    }

    for (const field of ["title", "intent", "description"]) {
      if (!isNonEmptyString(group[field])) {
        errors.push(`${label} ${field} must be a non-empty string`);
      }
    }
  });

  return slugs;
}

/**
 * Checks which groups the entries of a hub belong to: known slugs only, at
 * least `minimum` entries per group, at most one topPick per group.
 * @param {{label: string, name: string, entry: object}[]} members
 */
export function checkGroupMembership(errors, members, groupSlugs, { noun, minimum }) {
  const counts = new Map();
  const topPicks = new Map();

  for (const { label, name, entry } of members) {
    if ("topPick" in entry && typeof entry.topPick !== "boolean") {
      errors.push(`${label} topPick, when present, must be a boolean`);
    }

    if (!Array.isArray(entry.useCases) || entry.useCases.length === 0) {
      errors.push(`${label} useCases must be a non-empty array of group slugs`);
      continue;
    }

    const seen = new Set();
    for (const slug of entry.useCases) {
      if (!groupSlugs.has(slug)) {
        errors.push(`${label} useCases references undefined group slug "${slug}"`);
        continue;
      }
      if (seen.has(slug)) {
        errors.push(`${label} useCases lists "${slug}" more than once`);
        continue;
      }
      seen.add(slug);
      counts.set(slug, (counts.get(slug) || 0) + 1);

      if (entry.topPick !== true) continue;
      if (topPicks.has(slug)) {
        errors.push(
          `${label} sets topPick alongside ${topPicks.get(slug)} — only one topPick allowed per group [${slug}]`
        );
      } else {
        topPicks.set(slug, name);
      }
    }
  }

  for (const slug of groupSlugs) {
    const count = counts.get(slug) || 0;
    if (count < minimum) {
      errors.push(`useCases[${slug}] has only ${count} ${noun}(s) referencing it — needs at least ${minimum}`);
    }
  }
}

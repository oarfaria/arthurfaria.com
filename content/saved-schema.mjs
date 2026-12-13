// Schema for content/saved.yaml, shared by the site (content/saved.ts, at
// build) and bin/import_saved. Plain JS so both Next and Node load it.

export const SOURCES = ["x", "youtube", "instagram", "tiktok", "linkedin", "web"];
export const KINDS = ["post", "thread", "video", "image", "article"];
export const STATUSES = ["draft", "published"];

// Fields the script may fill in or refresh. `title` and `insight` are
// editorial — written by hand and never touched by the script.
export const ENRICHED_FIELDS = ["author", "author_url", "kind", "poster_url", "media_url", "media_count", "original_text", "colors"];

// Of those, fields that are only ever filled in, never overwritten by
// --refresh (e.g. a hand-set `kind: thread`).
export const FILL_ONLY_FIELDS = ["kind"];

// Default kind per source, for items whose details could not be fetched.
export const DEFAULT_KIND = { x: "post", youtube: "video", instagram: "post", tiktok: "video", linkedin: "post", web: "article" };

function isUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

const isDate = (value) => typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value);

/**
 * @param {unknown} data parsed YAML
 * @returns {string[]} problems; empty when the file is valid
 */
export function validateSavedItems(data) {
  if (data === null || data === undefined) return [];
  if (!Array.isArray(data)) return ["saved.yaml must be a list of items"];
  const errors = [];
  const seen = { id: new Set(), slug: new Set(), source_url: new Set() };

  data.forEach((item, i) => {
    const at = `item ${i + 1}${item && item.slug ? ` (${item.slug})` : ""}`;
    if (!item || typeof item !== "object") {
      errors.push(`${at}: must be a mapping`);
      return;
    }
    for (const key of ["id", "slug", "source_url"]) {
      if (typeof item[key] !== "string" || !item[key]) errors.push(`${at}: "${key}" is required`);
      else if (seen[key].has(item[key])) errors.push(`${at}: duplicate ${key} "${item[key]}"`);
      else seen[key].add(item[key]);
    }
    if (item.slug && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(item.slug)) errors.push(`${at}: slug must be kebab-case`);
    if (item.source_url && !isUrl(item.source_url)) errors.push(`${at}: source_url is not a URL`);
    for (const key of ["author_url", "poster_url", "media_url"]) {
      if (item[key] != null && item[key] !== "" && !isUrl(item[key])) errors.push(`${at}: ${key} is not a URL`);
    }
    if (!SOURCES.includes(item.source)) errors.push(`${at}: source must be one of ${SOURCES.join(", ")}`);
    // A draft may have no kind yet (its details could not be fetched); the
    // site falls back to DEFAULT_KIND.
    if (item.kind == null ? item.status === "published" : !KINDS.includes(item.kind)) {
      errors.push(`${at}: kind must be one of ${KINDS.join(", ")}`);
    }
    if (!STATUSES.includes(item.status)) errors.push(`${at}: status must be draft or published`);
    if (item.media_count != null && !(Number.isInteger(item.media_count) && item.media_count >= 0)) {
      errors.push(`${at}: media_count must be a whole number`);
    }
    if (item.colors != null && !(Array.isArray(item.colors) && item.colors.length && item.colors.every((c) => typeof c === "string" && /^#[0-9a-f]{6}$/i.test(c)))) {
      errors.push(`${at}: colors must be a list of #rrggbb colours`);
    }
    if (!isDate(item.saved_at)) errors.push(`${at}: saved_at must be YYYY-MM-DD`);
    for (const key of ["title", "insight", "original_text", "author", "category"]) {
      if (item[key] != null && typeof item[key] !== "string") errors.push(`${at}: ${key} must be text (quote it)`);
    }
    const text = (value) => (typeof value === "string" ? value.trim() : "");
    if (item.status === "published" && (!text(item.title) || !text(item.insight))) {
      errors.push(`${at}: a published item needs a title and an insight`);
    }
  });
  return errors;
}

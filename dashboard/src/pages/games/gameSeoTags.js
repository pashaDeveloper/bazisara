export function makeSeoTagSlug(value) {
  return String(value || "").trim().toLowerCase()
    .replace(/[\s_]+/g, "-")
    .replace(/[^a-z0-9\u0600-\u06ff-]+/g, "")
    .replace(/-+/g, "-").replace(/^-|-$/g, "");
}

export function buildSelectableSeoTags(title, platformNames = []) {
  const gameName = String(title || "").trim();
  if (!gameName) return [];
  return [...new Set(platformNames.map((name) => name.trim()).filter(Boolean))]
    .flatMap((platformName) => [
      `خرید ${gameName} برای ${platformName}`,
      `دانلود ${gameName} برای ${platformName}`,
    ]);
}

export function syncPlatformReleases(rows, platforms) {
  const dates = new Map();
  for (const row of rows) {
    if (!dates.get(row.platform)?.releaseDate) dates.set(row.platform, row);
  }
  return [...new Set(platforms.filter(Boolean))].map((platform) =>
    dates.get(platform) || { platform, releaseDate: "" }
  );
}

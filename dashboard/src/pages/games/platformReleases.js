export function syncPlatformReleases(rows, platforms) {
  const dates = new Map();
  for (const row of rows) {
    if (!dates.get(row.platform)?.releaseDate) dates.set(row.platform, row);
  }
  return [...new Set(platforms.filter(Boolean))].map((platform) =>
    dates.get(platform) || { platform, releaseDate: "" }
  );
}

export function releaseRoots(tree) {
  const roots = new Map();
  function visit(items, root) {
    for (const item of items) {
      const id = root || item._id;
      roots.set(item._id, id);
      visit(item.children || [], id);
    }
  }
  visit(tree);
  return roots;
}

export function parentReleaseRows(rows, selected, roots) {
  const dates = new Map();
  for (const row of rows) {
    const platform = roots.get(row.platform);
    if (!platform || !row.releaseDate) continue;
    // Prefer a saved parent date over a legacy child date.
    if (!dates.has(platform) || row.platform === platform) {
      dates.set(platform, { platform, releaseDate: row.releaseDate });
    }
  }
  return syncPlatformReleases([...dates.values()], selected.map((id) => roots.get(id)));
}

// Manual releases can belong to platforms outside the game's selection.
export function gameReleaseRows(rows, selected, roots) {
  return parentReleaseRows(rows, [...selected, ...rows.map((row) => row.platform)], roots);
}

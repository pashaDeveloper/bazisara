const assert = require("node:assert/strict");
const { test } = require("node:test");
const Tag = require("../models/tag.model");
const service = require("../services/tag.service");

test("tag selector returns every active tag without the paginated listing limit", async () => {
  const originalFind = Tag.find;
  const tags = Array.from({ length: 250 }, (_, index) => ({ _id: String(index), name: `Tag ${index}`, slug: `tag-${index}` }));
  try {
    Tag.find = (filter) => {
      assert.deepEqual(filter, { isDeleted: false });
      return {
        select(fields) { assert.equal(fields, "name slug"); return this; },
        sort(order) { assert.deepEqual(order, { name: 1 }); return this; },
        async lean() { return tags; },
      };
    };
    const res = { status(code) { this.code = code; return this; }, json(body) { this.body = body; } };
    await service.getTagOptions({}, res);
    assert.equal(res.code, 200);
    assert.equal(res.body.data.length, 250);
  } finally {
    Tag.find = originalFind;
  }
});

test("each game receives purchase and download SEO suggestions per selected platform", async () => {
  const { buildSelectableSeoTags, makeSeoTagSlug } = await import("../../dashboard/src/pages/games/gameSeoTags.js");
  assert.deepEqual(buildSelectableSeoTags(" GTA V ", ["PS5", "Xbox Series X|S", " PS5 "]), [
    "خرید GTA V برای PS5", "دانلود GTA V برای PS5", "خرید GTA V برای Xbox Series X|S", "دانلود GTA V برای Xbox Series X|S",
  ]);
  assert.deepEqual(buildSelectableSeoTags(" ", ["PS5"]), []);
  assert.deepEqual(buildSelectableSeoTags("Dead Space"), []);
  assert.deepEqual(buildSelectableSeoTags("Dead Space", ["PC"]), ["خرید Dead Space برای PC", "دانلود Dead Space برای PC"]);
  assert.equal(makeSeoTagSlug(" GTA_V PS5 "), "gta-v-ps5");
});

test("release rows follow selection and preserve dates", async () => {
  const { syncPlatformReleases } = await import("../../dashboard/src/pages/games/platformReleases.js");
  const pc = { platform: "pc", releaseDate: "2025-01-01" };
  const rows = syncPlatformReleases([pc], ["pc", "ps5", "ps5"]);
  assert.deepEqual(rows, [pc, { platform: "ps5", releaseDate: "" }]);
  assert.deepEqual(syncPlatformReleases(rows, []), []);
  assert.deepEqual(syncPlatformReleases(rows, ["pc"]), [pc]);
});

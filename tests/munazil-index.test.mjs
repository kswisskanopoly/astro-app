import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const indexPath = fileURLToPath(new URL("../munazil-index.json", import.meta.url));
const index = JSON.parse(readFileSync(indexPath, "utf8"));

const expectedNames = [
  "الشرطين", "البطين", "الثريا", "الدبران", "الهقعة", "الهنعة", "الذراع",
  "النثرة", "الطرف", "الجبهة", "الزبرة", "الصرفة", "العواء", "السماك",
  "الغفر", "الزبانا", "الإكليل", "القلب", "الشولة", "النعائم", "البلدة",
  "سعد الذابح", "سعد بلع", "سعد السعود", "سعد الأخبية", "الفرغ المقدم",
  "الفرغ المؤخر", "الرشا"
];
const expectedCategories = ["التوقعات", "النصائح الطبية", "المنزلة", "الدعاء والذكر"];

test("canonical register contains exactly 28 Manazil in the approved order", () => {
  assert.equal(index.records.length, 28);
  assert.deepEqual(index.records.map(record => record.number), Array.from({ length: 28 }, (_, i) => i + 1));
  assert.deepEqual(index.records.map(record => record.canonical_name), expectedNames);
});

test("every primary Manzila has the four source categories in exact order", () => {
  for (const record of index.records) {
    assert.deepEqual(record.primary.image_categories.map(item => item.label), expectedCategories, record.name);
    assert.equal(record.primary.image_categories.length, 4, record.name);
  }
});

test("collection completion is distinct from repository source ingestion", () => {
  for (const record of index.records) {
    assert.equal(record.primary.collection_status, "COMPLETE", record.name);
    assert.equal(record.ingestion_status, "NOT_IMPORTED", record.name);
    for (const item of record.primary.image_categories) {
      assert.equal(item.status, "COMPLETE", record.name);
      assert.equal(item.source_image_file, null, record.name);
      assert.equal(item.verbatim_transcription_file, null, record.name);
    }
  }
});

test("entry, exit and source-specific values remain unknown rather than guessed", () => {
  for (const record of index.records) {
    for (const event of [record.primary.entry, record.primary.exit]) {
      assert.equal(event.source_date, null, record.name);
      assert.equal(event.source_time, null, record.name);
      assert.equal(event.source_timezone, null, record.name);
      assert.equal(event.wat_date, null, record.name);
      assert.equal(event.wat_time, null, record.name);
    }
    assert.equal(record.primary.moon_sign_source, null, record.name);
    assert.equal(record.primary.dhikr_text, null, record.name);
    assert.equal(record.primary.dhikr_count, null, record.name);
  }
});

test("incomplete variants remain separate from the complete primary collection", () => {
  const variants = index.records.flatMap(record =>
    (record.variants ?? []).map(variant => ({ number: record.number, ...variant }))
  );
  assert.equal(variants.length, 2);
  assert.deepEqual(variants.map(variant => variant.number).sort((a, b) => a - b), [1, 8]);
  for (const variant of variants) {
    assert.equal(variant.status, "INCOMPLETE");
    assert.deepEqual(variant.missing_categories, ["dua_dhikr"]);
  }
});

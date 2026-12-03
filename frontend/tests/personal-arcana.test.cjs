const { test } = require("node:test");
const assert = require("node:assert/strict");
const { calculatePersonalArcana: calculate } = require("../.test-build/lib/personal-arcana.js");
const { majorArcana } = require("../.test-build/data/major-arcana.js");
const today = new Date(2026, 11, 3, 12);

test("rejects malformed, impossible and future dates", () => {
  for (const value of ["", "01/01/2000", "2000-1-01", "0000-01-01",
    "1900-02-29", "2025-02-29", "2024-04-31", "2024-00-01", "2024-13-01",
    "2024-01-00", "2026-12-04", "<script>alert(1)</script>"]) {
    assert.throws(() => calculate(value, today), Error, value);
  }
});
test("accepts leap years, early years and today", () => {
  for (const value of ["2000-02-29", "2024-02-29", "0001-01-01", "0099-01-01", "2026-12-03"]) {
    assert.doesNotThrow(() => calculate(value, today), value);
  }
});
test("preserves digit sum, Strength VIII, Justice XI and Fool 22", () => {
  assert.equal(calculate("2000-01-05", today).number, 8);
  assert.equal(calculate("2000-01-08", today).number, 11);
  assert.equal(calculate("1999-12-31", today).number, 8); // 35 -> 8
  const fool = calculate("1990-01-02", today);
  assert.equal(fool.number, 22);
  assert.equal(fool.name, "O Louco");
});
test("preserves all 22 complete arcana", () => {
  assert.equal(majorArcana.length, 22);
  majorArcana.forEach((arcana, index) => {
    assert.equal(arcana.number, index);
    assert.ok(arcana.article.subtitle);
    assert.equal(arcana.article.sections.length, 7);
    arcana.article.sections.forEach(section => assert.ok(section.title && section.text));
  });
});

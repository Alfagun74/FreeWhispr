const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const repoRoot = path.resolve(__dirname, "../..");

function read(rel) {
  return fs.readFileSync(path.join(repoRoot, rel), "utf8");
}

test("auto-learn has no IPC surface in the preload bridge", () => {
  const preload = read("preload.js");
  for (const channel of [
    "setAutoLearnEnabled",
    "onCorrectionsLearned",
    "undoLearnedCorrections",
    "auto-learn-changed",
    "corrections-learned",
    "undo-learned-corrections",
  ]) {
    assert.equal(preload.includes(channel), false, `preload must not expose ${channel}`);
  }
});

test("auto-learn modules and settings no longer exist", () => {
  for (const rel of [
    "src/helpers/autoLearnSetting.js",
    "src/utils/correctionLearner.js",
    "test/helpers/autoLearnSetting.test.js",
  ]) {
    assert.equal(fs.existsSync(path.join(repoRoot, rel)), false, `${rel} must be deleted`);
  }
  assert.equal(read("src/stores/settingsStore.ts").includes("autoLearn"), false);
  assert.equal(read("src/hooks/useSettings.ts").includes("autoLearn"), false);
});

test("no i18n string mentions auto-learn", () => {
  for (const locale of ["en", "de"]) {
    const translations = read(`src/locales/${locale}/translation.json`);
    assert.equal(
      /auto-?learn/i.test(translations),
      false,
      `${locale} must not carry auto-learn copy`
    );
  }
});

test("the learn path writes no corrections source", () => {
  const database = read("src/helpers/database.js");
  assert.equal(database.includes('"learned"'), false, "database must not record a learned source");
});

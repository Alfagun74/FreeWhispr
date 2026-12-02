#!/usr/bin/env node
/**
 * Fail when removed vendor/cloud/auto-learn surface leaks into shipped sources.
 *
 * Scope: src/**, main.js, preload.js, electron-builder.json, resources/**.
 * Excluded: node_modules, build output, docs, tests, markdown, binary assets and
 * upstream attribution comments (NOTICE/LICENSE text, "upstream", GitHub URLs).
 *
 * Usage: node scripts/check-no-cloud.js
 * Exit code: 0 when clean, 1 when any forbidden occurrence is found.
 */

"use strict";

const fs = require("node:fs");
const path = require("node:path");

const ROOT = path.resolve(__dirname, "..");

const SCAN_TARGETS = ["src", "main.js", "preload.js", "electron-builder.json", "resources"];

const SKIP_DIRS = new Set([
  "node_modules",
  ".git",
  "dist",
  "out",
  "build",
  "release",
  "coverage",
  "docs",
  "test",
  "tests",
  "__tests__",
  "__mocks__",
  ".vite",
  ".cache",
  "openwhispr-mobile",
  "model-registry",
  "patches",
  "native",
  "examples",
  "nix",
]);

const SKIP_EXTENSIONS = new Set([
  ".png",
  ".jpg",
  ".jpeg",
  ".gif",
  ".webp",
  ".bmp",
  ".ico",
  ".icns",
  ".tif",
  ".tiff",
  ".svg",
  ".woff",
  ".woff2",
  ".ttf",
  ".otf",
  ".eot",
  ".mp3",
  ".wav",
  ".ogg",
  ".m4a",
  ".flac",
  ".mp4",
  ".mov",
  ".webm",
  ".zip",
  ".gz",
  ".tar",
  ".7z",
  ".dmg",
  ".exe",
  ".msi",
  ".dll",
  ".so",
  ".dylib",
  ".node",
  ".bin",
  ".wasm",
  ".pdf",
  ".sqlite",
  ".db",
  ".map",
  ".lock",
  ".snap",
]);

// License/attribution files are not shipped behaviour; their OpenWhispr mentions
// are required by the MIT license and are handled explicitly in NOTICE.
const SKIP_FILES = new Set(["NOTICE", "LICENSE", "LICENSE.md", "LICENSE.txt"]);

const MAX_FILE_BYTES = 2 * 1024 * 1024;

const ATTRIBUTION_LINE =
  /github\.com\/openwhispr\/openwhispr|forked from openwhispr|based on openwhispr|\bupstream\b|copyright \(c\) \d{4} openwhispr team|spdx-filecopyrighttext:.*openwhispr/i;

// The vendored model registry (D12) keeps upstream's download sources and the
// registry's legacy section names. Rewriting them would break model downloads
// and the registry checksum, so these two identifiers are allowed.
const UPSTREAM_DATA_LINE =
  /github\.com\/OpenWhispr\/|openwhisprCloudModels|\(k2-fsa\|ggml-org\|OpenWhispr\)|OpenWhispr\/(?:whisper\.cpp|openwhispr)/;

const RULES = [
  { id: "vendor-domain", pattern: /openwhispr\.(?:com|ai)/i },
  { id: "auth-url", pattern: /VITE_AUTH_URL/ },
  { id: "api-url", pattern: /VITE_OPENWHISPR_API_URL/ },
  { id: "auto-learn", pattern: /autoLearnCorrections/ },
  { id: "corrections-learned", pattern: /corrections-learned/ },
  { id: "better-auth", pattern: /better-auth/i },
  { id: "plans-billing", pattern: /plansBilling/ },
  // User-facing brand. Kept case-insensitive so "OPENWHISPR", "OpenWhispr" and
  // "openwhispr" all fail; identifiers that legitimately need the word belong in
  // an upstream-attribution line or should be renamed.
  { id: "brand", pattern: /openwhispr/i },
];

function toPosix(p) {
  return p.split(path.sep).join("/");
}

function displayPath(absPath) {
  return toPosix(path.relative(ROOT, absPath));
}

function isSkippedFile(absPath) {
  const base = path.basename(absPath);
  if (SKIP_FILES.has(base)) return true;
  if (/\.md$/i.test(base)) return true;
  if (/\.test\.[cm]?[jt]sx?$/i.test(base)) return true;
  if (/\.spec\.[cm]?[jt]sx?$/i.test(base)) return true;
  const ext = path.extname(base).toLowerCase();
  if (SKIP_EXTENSIONS.has(ext)) return true;
  try {
    if (fs.statSync(absPath).size > MAX_FILE_BYTES) return true;
  } catch {
    return true;
  }
  return false;
}

function collectFiles() {
  const files = [];

  const walk = (target) => {
    const abs = path.isAbsolute(target) ? target : path.join(ROOT, target);
    let stat;
    try {
      stat = fs.statSync(abs);
    } catch {
      process.stderr.write(`check-no-cloud: skipping missing path ${toPosix(target)}\n`);
      return;
    }
    if (stat.isFile()) {
      if (!isSkippedFile(abs)) files.push(abs);
      return;
    }
    for (const entry of fs.readdirSync(abs, { withFileTypes: true })) {
      if (entry.isDirectory()) {
        if (SKIP_DIRS.has(entry.name)) continue;
        walk(path.join(abs, entry.name));
      } else if (entry.isFile()) {
        const file = path.join(abs, entry.name);
        if (!isSkippedFile(file)) files.push(file);
      }
    }
  };

  for (const target of SCAN_TARGETS) walk(target);
  return files;
}

function readText(file) {
  const buffer = fs.readFileSync(file);
  if (buffer.length >= 2) {
    if (buffer[0] === 0xff && buffer[1] === 0xfe) return buffer.toString("utf16le").slice(1);
    if (buffer[0] === 0xfe && buffer[1] === 0xff) {
      const swapped = Buffer.from(buffer);
      swapped.swap16();
      return swapped.toString("utf16le").slice(1);
    }
  }
  const text = buffer.toString("utf8");
  return text.charCodeAt(0) === 0xfeff ? text.slice(1) : text;
}

function main() {
  const files = collectFiles();
  const hits = [];
  const ruleCounts = new Map();
  const hitFiles = new Set();

  for (const file of files) {
    let text;
    try {
      text = readText(file);
    } catch (error) {
      process.stderr.write(`check-no-cloud: cannot read ${displayPath(file)}: ${error.message}\n`);
      continue;
    }

    const lines = text.split(/\r?\n/);
    for (let i = 0; i < lines.length; i += 1) {
      const line = lines[i];
      if (!line.trim()) continue;
      if (ATTRIBUTION_LINE.test(line) || UPSTREAM_DATA_LINE.test(line)) continue;

      const matched = [];
      for (const rule of RULES) {
        if (rule.pattern.test(line)) matched.push(rule.id);
      }
      if (matched.length === 0) continue;

      for (const id of matched) ruleCounts.set(id, (ruleCounts.get(id) ?? 0) + 1);
      hitFiles.add(file);
      const shown = line.trim().slice(0, 200);
      hits.push({ file: displayPath(file), line: i + 1, rules: matched, text: shown });
    }
  }

  for (const hit of hits) {
    process.stdout.write(`${hit.file}:${hit.line}: [${hit.rules.join(", ")}] ${hit.text}\n`);
  }

  if (hits.length === 0) {
    process.stdout.write(
      `check-no-cloud: clean — 0 forbidden occurrences in ${files.length} shipped files scanned.\n`
    );
    return 0;
  }

  const ruleSummary = [...ruleCounts.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([id, count]) => `${id}: ${count}`)
    .join(", ");
  process.stdout.write(
    `check-no-cloud: FAILED — ${hits.length} forbidden lines in ${hitFiles.size} of ${files.length} shipped files scanned (${ruleSummary}).\n`
  );
  return 1;
}

process.exitCode = main();

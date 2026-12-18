import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

/**
 * Recursively collect all files with a given extension under a directory.
 * @param {string} dir
 * @param {string} ext
 * @returns {string[]}
 */
function collectFiles(dir, ext) {
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectFiles(fullPath, ext));
    } else if (entry.isFile() && entry.name.endsWith(ext)) {
      results.push(fullPath);
    }
  }
  return results;
}

/**
 * Strip fenced code blocks and inline code spans so example snippets are not treated as links.
 * @param {string} markdown
 * @returns {string}
 */
function stripCode(markdown) {
  return markdown
    .replace(/```[\s\S]*?```/g, "")
    .replace(/`[^`\n]+`/g, "");
}

function getMarkdownTargets() {
  return [
    path.join(ROOT, "README.md"),
    path.join(ROOT, "README.ja.md"),
    ...collectFiles(path.join(ROOT, "skills", "agent-devflow"), ".md"),
  ];
}

test("relative markdown links resolve to existing files", () => {
  const files = getMarkdownTargets();
  const linkPattern = /!?\[[^\]]*\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g;
  const broken = [];

  for (const file of files) {
    const content = stripCode(fs.readFileSync(file, "utf8"));
    for (const match of content.matchAll(linkPattern)) {
      const rawTarget = match[1];
      if (
        rawTarget.startsWith("#") ||
        /^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(rawTarget)
      ) {
        continue;
      }
      const targetPath = rawTarget.split("#")[0];
      if (!targetPath) continue;

      const resolved = path.resolve(path.dirname(file), targetPath);
      if (!fs.existsSync(resolved)) {
        broken.push(`${path.relative(ROOT, file)} -> ${rawTarget}`);
      }
    }
  }

  assert.deepEqual(broken, [], `Broken markdown links found:\n${broken.join("\n")}`);
});

test("deprecated PowerShell-only wt.ps1 flags are absent from docs and playbooks", () => {
  const files = getMarkdownTargets();
  const deprecatedFlag = /(?<![A-Za-z0-9_])-(?:Branch|SessionId|Merged)\b/;
  const matches = [];

  for (const file of files) {
    const lines = fs.readFileSync(file, "utf8").split(/\r?\n/);
    for (let i = 0; i < lines.length; i += 1) {
      if (deprecatedFlag.test(lines[i])) {
        matches.push(`${path.relative(ROOT, file)}:${i + 1}: ${lines[i].trim()}`);
      }
    }
  }

  assert.deepEqual(
    matches,
    [],
    `Deprecated PowerShell-only flags found:\n${matches.join("\n")}`,
  );
});

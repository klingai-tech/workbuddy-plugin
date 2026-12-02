import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";
const root = fileURLToPath(new URL("../", import.meta.url));
test("routing reference resolves operational links inside this host package", () => {
  const path = resolve(root, "skills/kling-ai-plugin/references/workflow-routing.md");
  const content = readFileSync(path, "utf8");
  for (const [, target] of content.matchAll(/\[[^\]]*\]\(([^)]+)\)/g)) {
    if (/^[a-z][a-z\d+.-]*:/i.test(target)) continue;
    const [file, anchor] = target.split("#");
    const destination = file ? resolve(dirname(path), file) : path;
    assert.ok(existsSync(destination), `Missing routing reference: ${target}`);
    if (anchor && file) {
      const headings = [...readFileSync(destination, "utf8").matchAll(/^#{1,6} (.+)$/gm)]
        .map(([, title]) => title.toLowerCase().replace(/[^\w -]/g, "").replace(/ /g, "-"));
      assert.ok(headings.includes(anchor), `Missing routing section: ${target}`);
    }
  }
});

test("text-only entry cannot bypass read-only workflow routing", () => {
  const entry = readFileSync(resolve(root, 'skills/kling-ai-plugin/SKILL.md'), "utf8");
  assert.doesNotMatch(entry, /needs no MCP call|只写提示词或分镜时直接交付|仅创作时交付所需文本即结束/);
});

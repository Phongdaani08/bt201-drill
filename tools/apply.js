// Usage: node tools/apply.js patch.json
// patch: { "<id>": [ "answer or null", "opt1 or null", "opt2 or null", "opt3 or null" ] }
// null keeps the existing option. Index 0 is always the correct answer.
const fs = require("fs");
const { FILE, ENTRY, load } = require("./bank");
const patch = JSON.parse(fs.readFileSync(process.argv[2], "utf8"));
const { html, all } = load();
const lines = html.split("\n");
const entryLines = lines.map((l, i) => (ENTRY.test(l) ? i : -1)).filter((i) => i >= 0);
if (entryLines.length !== all.length) throw new Error("entry count mismatch " + entryLines.length + " vs " + all.length);
const OPTS = /o:\[(?:"(?:[^"\\]|\\.)*"\s*,?\s*)+\]/;
let changed = 0;
for (const [id, edits] of Object.entries(patch)) {
  const q = all[Number(id) - 1];
  const idx = entryLines[Number(id) - 1];
  if (!q || !lines[idx].includes('q:' + JSON.stringify(q.q))) throw new Error("id " + id + " does not match its line");
  const next = q.o.map((c, i) => (edits[i] == null ? c : edits[i]));
  if (new Set(next).size !== 4) throw new Error("duplicate options in id " + id);
  if (next.some((c) => !c.trim() || c.includes('"'))) throw new Error("bad option text in id " + id);
  lines[idx] = lines[idx].replace(OPTS, "o:" + JSON.stringify(next));
  changed++;
}
fs.writeFileSync(FILE, lines.join("\n"));
console.log("patched", changed, "questions");

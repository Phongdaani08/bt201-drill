// Usage: node tools/dump.js <subject> [targetPct=28]
// Prints the flagged questions (answer strictly longest) that must change for the
// subject to reach the target, biggest length gap first.
const { load, longestIsAnswer } = require("./bank");
const { all } = load();
const subject = process.argv[2];
const target = Number(process.argv[3] || 28) / 100;
const qs = all.filter((q) => q.s === subject);
const gap = (q) => q.o[0].length / Math.max(...q.o.slice(1).map((c) => c.length));
const flagged = qs.filter(longestIsAnswer).sort((a, b) => gap(b) - gap(a));
const need = Math.max(0, flagged.length - Math.floor(target * qs.length));
console.log("// " + subject + ": fix " + need + " of " + flagged.length + " flagged (" + qs.length + " total)");
flagged.slice(0, need).forEach((q) => {
  console.log("#" + q.id + " " + q.q);
  q.o.forEach((c, i) => console.log("  " + i + " " + c));
});

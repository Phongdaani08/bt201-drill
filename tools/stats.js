const { load, longestIsAnswer, shortestIsAnswer } = require("./bank");
const { all, SUBJECTS } = load();
const pct = (n, d) => Math.round((n / d) * 100) + "%";
console.log("overall longest-is-answer:", pct(all.filter(longestIsAnswer).length, all.length),
  "| shortest-is-answer:", pct(all.filter(shortestIsAnswer).length, all.length));
SUBJECTS.forEach((s) => {
  const qs = all.filter((q) => q.s === s.id);
  console.log(s.id.padEnd(4), pct(qs.filter(longestIsAnswer).length, qs.length).padStart(4), "longest |",
    pct(qs.filter(shortestIsAnswer).length, qs.length).padStart(4), "shortest |", qs.length, s.name);
});

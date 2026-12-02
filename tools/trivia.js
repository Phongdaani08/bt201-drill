// Lists questions that ask about people, years or counts, which the lecturer does not examine.
// Usage: node tools/trivia.js [subject]
const { load } = require("./bank.js");

const RULES = {
  person: /ใคร|ผู้ค้นพบ|ค้นพบ|บัญญัติ|ตั้งชื่อ|นักวิทยาศาสตร์/,
  year: /ค\.ศ|พ\.ศ|ปีใด|ในปี|โนเบล/,
  count: /กี่|จำนวนเท่าใด|ร้อยละ|เปอร์เซ็นต์|%/
};

function tags(q) {
  const text = q.q + " " + q.o[0];
  return Object.keys(RULES).filter((key) => RULES[key].test(key === "count" ? q.q : text));
}

const only = process.argv[2];
const { all } = load();
const hits = all.filter((q) => (!only || q.s === only) && tags(q).length);
const bySubject = {};
hits.forEach((q) => { bySubject[q.s] = (bySubject[q.s] || 0) + 1; });
hits.forEach((q) => console.log("#" + q.id, q.s, tags(q).join(","), "|", q.q, "|", q.o[0]));
console.log("total", hits.length, "of", all.length, JSON.stringify(bySubject));

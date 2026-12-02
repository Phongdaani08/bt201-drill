// Shared loader for the question bank embedded in index.html.
const fs = require("fs");
const path = require("path");
const FILE = path.join(__dirname, "..", "index.html");
const ENTRY = /^\s*\{ (?:h:1, )?d:\d, c:"/;

function load() {
  const html = fs.readFileSync(FILE, "utf8");
  const data = html.slice(html.indexOf("const SUBJECTS"), html.indexOf("const NOTES"));
  const o = new Function(data + "\nreturn {SUBJECTS, CATS, RAW, RAW_MORE, RAW_MORE2, RAW_MORE3, RAW_MORE4};")();
  const all = [].concat(o.RAW, o.RAW_MORE, o.RAW_MORE2, o.RAW_MORE3, o.RAW_MORE4);
  const catSubject = Object.fromEntries(o.CATS.map((c) => [c.id, c.s]));
  all.forEach((q, i) => { q.id = i + 1; q.s = catSubject[q.c]; });
  return { html, all, SUBJECTS: o.SUBJECTS };
}

function longestIsAnswer(q) {
  return q.o.slice(1).every((c) => c.length < q.o[0].length);
}

function shortestIsAnswer(q) {
  return q.o.slice(1).every((c) => c.length > q.o[0].length);
}

module.exports = { FILE, ENTRY, load, longestIsAnswer, shortestIsAnswer };

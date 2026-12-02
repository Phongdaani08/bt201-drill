// Hides trivia questions (people, years, bare numbers) and rewords "how many ... which ones"
// questions so they ask for the items instead of the count.
// Usage: node tools/trim.js            dry run, prints every change
//        node tools/trim.js --write    applies the changes to index.html
const fs = require("fs");
const { FILE, ENTRY, load } = require("./bank.js");

const HIDE_CATS = ["i1", "c2"];
const HIDE_IDS = [
  20, 21, 26, 31, 34, 111,
  142, 148, 169, 183, 185, 194, 195, 196,
  312, 313, 314, 317, 326,
  395, 407, 584, 585, 600, 684
];
const REWORD_IDS = [
  77, 165, 186, 211, 224, 236, 266, 275, 284, 349, 363, 369, 374, 379, 389, 391,
  408, 415, 426, 459, 461, 472, 474, 482, 486, 500, 508, 528, 547, 548, 556, 559,
  566, 592, 598, 602, 604, 611, 628, 669, 710, 713
];

const UNITS = "ชนิด|กลุ่ม|ประเภท|แบบ|วิธี|ส่วน|ด้าน|ระดับ|ระยะ|ขั้นตอน|ลักษณะ|สาย|ด่าน|สัญญาณ|คลาส|Phyla|pathway|subclass";

// Questions whose wording names a person or a count that no rule can strip cleanly.
const MANUAL = {
  349: {
    question: "พรีออน (Prion) คืออะไร",
    options: [
      "โปรตีนก่อโรคที่ถ่ายทอดได้ และไม่มีกรดนิวคลีอิกเป็นองค์ประกอบ",
      "โมเลกุล RNA สายเดี่ยวรูปวงกลมขนาดสั้นที่ก่อโรคในพืช",
      "ไวรัสขนาดเล็กที่สุดที่มีแคปซิดบางและจีโนมสั้นมาก",
      "แบคทีเรียที่ไม่มีผนังเซลล์จึงเปลี่ยนรูปร่างได้"
    ]
  },
  415: { question: "เพนิซิลลินผลิตจากเชื้อราชนิดใด และยับยั้งแบคทีเรียกลุ่มใด" },
  459: { question: "พบเชื้อ Penicillium marneffei ได้ที่ใด และคนติดเชื้อได้อย่างไร" },
  598: {
    question: "ใน Classical pathway C1 จับกับส่วนใดของแอนติบอดี",
    options: [
      "ส่วน Fc ของ IgM หรือ IgG",
      "ส่วน Fab ที่ใช้จับแอนติเจน",
      "ส่วน Fc ของ IgA เท่านั้น",
      "บริเวณ hinge region ตรงกลางโมเลกุล"
    ]
  }
};
const AS_LIST = { ประการ: "อะไรบ้าง", ข้อ: "อะไรบ้าง" };
const COUNT_PREFIX = new RegExp("^\\d+\\s*(?:" + UNITS + ")(?:หลัก)?\\s*(?:คือ|ได้แก่|:)?\\s*", "u");

function rewordQuestion(text) {
  let out = text.replace(new RegExp("(?<!เ)กี่\\s*(" + UNITS + "|ประการ|ข้อ)(หลัก)?", "u"), (m, unit, main) => {
    if (AS_LIST[unit]) return AS_LIST[unit];
    const latin = /^[A-Za-z]/.test(unit);
    return (latin ? " " : "") + unit + (main || "") + (latin ? " " : "") + "ใดบ้าง";
  });
  return out.replace(/\s*(อะไรบ้าง|อะไร)\s*$/u, (m, word) => (/ใดบ้าง|อะไรบ้าง/.test(out.slice(0, -m.length)) ? "" : " " + word));
}

function rewordOptions(options) {
  const stripped = options.map((o) => o.replace(COUNT_PREFIX, "").trim());
  const ok = stripped.every((o) => o.length > 2) && new Set(stripped).size === options.length;
  return ok ? stripped : null;
}

const { html, all } = load();
const hide = new Set(HIDE_IDS.concat(all.filter((q) => HIDE_CATS.includes(q.c)).map((q) => q.id)));
const reword = new Map();
const skipped = [];

REWORD_IDS.forEach((id) => {
  const q = all[id - 1];
  const manual = MANUAL[id] || {};
  const question = manual.question || rewordQuestion(q.q);
  const options = manual.options || rewordOptions(q.o) || q.o;
  if (question === q.q && options === q.o) skipped.push("#" + id + " " + q.q);
  else reword.set(id, { question, options, before: q });
});

let index = 0;
const lines = html.split("\n").map((line) => {
  if (!ENTRY.test(line)) return line;
  index++;
  const id = index;
  let out = line;
  if (hide.has(id)) out = out.replace(/^(\s*\{ )/, "$1h:1, ");
  const change = reword.get(id);
  if (change) {
    out = out.replace(/q:"(?:[^"\\]|\\.)*"/, 'q:"' + change.question + '"');
    out = out.replace(/o:\[(?:"(?:[^"\\]|\\.)*"\s*,?\s*)+\]/,
      "o:[" + change.options.map((o) => JSON.stringify(o)).join(", ") + "]");
  }
  return out;
});

if (process.argv.includes("--write")) {
  fs.writeFileSync(FILE, lines.join("\n"));
  console.log("hidden " + hide.size + ", reworded " + reword.size);
} else {
  reword.forEach((c, id) => {
    console.log("#" + id + "\n  Q- " + c.before.q + "\n  Q+ " + c.question);
    c.options.forEach((o, i) => { if (o !== c.before.o[i]) console.log("  " + i + "- " + c.before.o[i] + "\n  " + i + "+ " + o); });
  });
  console.log("\nhidden " + hide.size + ", reworded " + reword.size);
  if (skipped.length) console.log("SKIPPED " + skipped.length + ":\n" + skipped.join("\n"));
}

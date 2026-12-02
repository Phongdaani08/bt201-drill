// Splits trivia questions into two groups: ones to hide, and "how many ... which ones" ones to reword.
// Usage: node tools/classify.js [hide|reword]
const { load } = require("./bank.js");

const PERSON = /ใคร|ผู้ค้นพบ|ค้นพบโดย|บัญญัติ|ตั้งชื่อ|นักวิทยาศาสตร์|ชาติใด/;
const YEAR = /ค\.ศ|พ\.ศ|ปีใด|ในปี|โนเบล/;
// "กี่" also sits inside "เกี่ยวกับ", so require that it is not preceded by "เ".
const HOW_MANY = "(?<!เ)กี่";
const LIST = new RegExp(HOW_MANY + "[^?]{0,24}?(อะไรบ้าง|ได้แก่|ประกอบด้วย|และ|ใดที่|ใดบ้าง)");
const NUMBER = new RegExp(HOW_MANY + "|ร้อยละ|เปอร์เซ็นต์");

function group(q) {
  if (LIST.test(q.q)) return "reword";
  if (PERSON.test(q.q) || YEAR.test(q.q) || NUMBER.test(q.q)) return "hide";
  if (YEAR.test(q.o[0]) && YEAR.test(q.o[1])) return "hide";
  return null;
}

const want = process.argv[2] || "hide";
const { all } = load();
const picked = all.filter((q) => group(q) === want);
picked.forEach((q) => console.log("#" + q.id, q.s, "|", q.q, "|", q.o[0]));
console.log("total", picked.length);

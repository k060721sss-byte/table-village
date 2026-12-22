/* 함수 지도 만들기: node tools/map.js (tools/stamp.js 가 자동으로 부른다)
   js/ 의 맨 바깥 함수·표를 "이름:줄" 로 MAP.md 에 적는다. 파일을 통째로 읽지 않고 위치를 찾는 용도. */
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..');
const SKIP = ['config.js', 'lang.js', 'en.js']; // 설정·번역: 함수 지도가 필요 없음

// const a = 1, b = x => x; 처럼 한 줄에 여러 개면 모두 뽑는다 (괄호·따옴표 안은 건너뜀)
function declared(line) {
  const s = line.replace(/^(const|let|var)\s+/, ''), out = [];
  let depth = 0, quote = '', head = true;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (quote) { if (c === '\\') i++; else if (c === quote) quote = ''; continue; }
    if (c === '/' && s[i + 1] === '/') break;
    if (head) { const m = /^\s*([A-Za-z_$][\w$]*)/.exec(s.slice(i)); head = false; if (m) { out.push(m[1]); i += m[0].length - 1; continue; } }
    if (c === "'" || c === '"' || c === '`') quote = c;
    else if ('([{'.includes(c)) depth++;
    else if (')]}'.includes(c)) depth--;
    else if (!depth && c === ',') head = true;
    else if (!depth && c === ';') break;
  }
  return out;
}

let md = '# 함수 지도\n\n`node tools/map.js` 로 만든 파일. 손으로 고치지 않는다. 형식: `이름:줄`\n';
for (const f of fs.readdirSync(path.join(root, 'js')).sort()) {
  if (!f.endsWith('.js') || SKIP.includes(f)) continue;
  const items = [];
  fs.readFileSync(path.join(root, 'js', f), 'utf8').split('\n').forEach((line, i) => {
    const fn = /^(?:async\s+)?function\s*\*?\s*([A-Za-z_$][\w$]*)/.exec(line);
    const names = fn ? [fn[1]] : /^(const|let|var)\s/.test(line) ? declared(line) : [];
    for (const n of names) items.push(`${n}:${i + 1}`);
  });
  md += `\n## js/${f}\n${items.join(' · ')}\n`;
}
fs.writeFileSync(path.join(root, 'MAP.md'), md);

/* 배포 전에 한 번: node tools/stamp.js
   서버가 css·js·모형을 브라우저에 4시간 저장하게 하므로, 내용이 바뀌면 주소(?v=)도 바꿔 옛 파일과 섞이지 않게 한다. */
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..'), h = require('crypto').createHash('sha1');
for (const f of ['style.css', ...['js', 'assets'].flatMap(d => fs.readdirSync(path.join(root, d)).sort().map(f => d + '/' + f))]) h.update(f).update(fs.readFileSync(path.join(root, f)));
const v = h.digest('hex').slice(0, 8), p = path.join(root, 'index.html'), s = fs.readFileSync(p, 'utf8');
const o = s.replace(/((?:style\.css|js\/(?:config|lang|en)\.js)\?v=)\w+/g, '$1' + v).replace(/(const VER = ')\w+/, '$1' + v);
fs.writeFileSync(p, o); console.log(v, o === s ? '그대로' : '바뀜');
require('./map.js'); // MAP.md 줄 번호도 같이 맞춘다

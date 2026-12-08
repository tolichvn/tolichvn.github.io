const path = require('path'); const ROOT = path.join(__dirname, '..');
const L = require(path.join(ROOT, 'www/lunar.js'));
// Mỗi tháng âm: [jd ngày mùng 1, tháng, nhuận, năm âm]
const out = []; let prev = null;
const j0 = L.solar2lunar(1, 12, 2025).jd, j1 = L.solar2lunar(31, 12, 2060).jd;
function fromJd(jd){var a=jd+32044,b=Math.floor((4*a+3)/146097),c=a-Math.floor(b*146097/4),d=Math.floor((4*c+3)/1461),e=c-Math.floor(1461*d/4),m=Math.floor((5*e+2)/153);return{d:e-Math.floor((153*m+2)/5)+1,m:m+3-12*Math.floor(m/10),y:b*100+d-4800+Math.floor(m/10)}}
for (let jd = j0; jd <= j1; jd++) { const o = fromJd(jd), u = L.solar2lunar(o.d, o.m, o.y); const key = u.y + "-" + u.m + "-" + u.leap; if (key !== prev) { out.push([jd - u.d + 1, u.m, u.leap, u.y]); prev = key; } }
let s = "// Tạo tự động từ lunar.js của app (ci/gen-lunar-data). Không sửa tay.\n// Mỗi phần tử: ngày Julius của mùng 1, tháng âm, có nhuận không, năm âm.\nlet lunarMonths: [(Int, Int, Int, Int)] = [\n";
for (let i = 0; i < out.length; i += 6) s += "  " + out.slice(i, i + 6).map(r => "(" + r.join(",") + ")").join(", ") + ",\n";
s += "]\n"; require('fs').writeFileSync(path.join(ROOT, 'ios/LichWidget/LunarData.swift'), s);
const t = L.solar2lunar(8, 12, 2026), I = L.dayInfo(8, 12, 2026), T = L.tuoi(I.dayCan, I.dayChi, 2026);
console.log(out.length, out[0], out[out.length-1], JSON.stringify(t), I.day, I.dow, T.hop.map(x=>x.chi), T.ky.map(x=>x.chi), L.goodHoursShort(I.dayChi));

// Kiểm tra tự động trên máy ảo Android: mở app, bấm các mục, thử thông báo, chụp màn hình.
// Điều khiển WebView qua Chrome DevTools (bản debug bật sẵn gỡ lỗi WebView).
import { execSync } from "node:child_process";
import { writeFileSync, mkdirSync } from "node:fs";

const OUT = "out";
mkdirSync(OUT, { recursive: true });
const sh = (c) => execSync(c, { encoding: "utf8" }).trim();
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const shot = (name) => { execSync(`adb exec-out screencap -p > ${OUT}/${name}.png`); console.log("shot", name); };
const report = { steps: [] };
const log = (k, v) => { report.steps.push([k, v]); console.log(k, JSON.stringify(v)); };

const pid = sh("adb shell pidof com.tolichvannien.app");
log("pid", pid);
sh(`adb forward tcp:9222 localabstract:webview_devtools_remote_${pid}`);
let targets = [];
for (let i = 0; i < 20 && !targets.length; i++) {
  try { targets = (await (await fetch("http://127.0.0.1:9222/json")).json()).filter((t) => t.type === "page"); } catch { }
  if (!targets.length) await sleep(1000);
}
log("targets", targets.map((t) => t.url));
const ws = new WebSocket(targets[0].webSocketDebuggerUrl);
await new Promise((r) => ws.addEventListener("open", r, { once: true }));
let seq = 0; const pending = new Map(); const consoleLines = [];
ws.addEventListener("message", (e) => {
  const m = JSON.parse(e.data);
  if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); }
  if (m.method === "Runtime.consoleAPICalled") consoleLines.push(m.params.type + ": " + m.params.args.map((a) => a.value ?? a.description).join(" "));
  if (m.method === "Runtime.exceptionThrown") consoleLines.push("EXCEPTION: " + JSON.stringify(m.params.exceptionDetails).slice(0, 400));
});
const send = (method, params = {}) => new Promise((r) => { const id = ++seq; pending.set(id, r); ws.send(JSON.stringify({ id, method, params })); });
const ev = async (expression) => { const r = await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true }); return r.result?.result?.value ?? r.result?.exceptionDetails?.exception?.description; };
await send("Runtime.enable");

log("native", await ev("window.Capacitor && Capacitor.isNativePlatform()"));
log("plugins", await ev("[typeof capacitorLocalNotifications, typeof capacitorApp, !!(window.Capacitor && Capacitor.Plugins)]"));
log("title", await ev("document.getElementById('title').textContent"));
log("today", await ev("[document.getElementById('s-day').textContent, document.getElementById('s-lday').textContent, document.getElementById('s-cday').textContent]"));
log("fonts", await ev("document.fonts.ready.then(()=>[...document.fonts].filter(f=>f.status==='loaded').map(f=>f.family+' '+f.weight).join(', '))"));
log("insets", await ev("getComputedStyle(document.documentElement).getPropertyValue('--safe-area-inset-top')+' / '+getComputedStyle(document.documentElement).getPropertyValue('--safe-area-inset-bottom')"));
shot("01-hom-nay");
await ev("window.scrollTo(0, 900)"); await sleep(500); shot("02-hom-nay-duoi");
await ev("window.scrollTo(0, 0)"); await sleep(300);

// Chạm thật vào màn hình (adb input tap) để chắc các tab và nút nhận được ngón tay, không chỉ nhận lệnh click bằng mã
// WebView có thể nằm lệch so với màn hình (thanh trạng thái): chạm thử một điểm giữa màn để đo độ lệch
await ev("window.__cy=null;document.addEventListener('click',e=>{window.__cy=[e.clientX,e.clientY]},{capture:true,once:true})");
sh("adb shell input tap 540 1100"); await sleep(800);
const cal = JSON.parse(await ev("JSON.stringify([window.__cy, devicePixelRatio])"));
const off = cal[0] ? [540 - cal[0][0] * cal[1], 1100 - cal[0][1] * cal[1]] : [0, 0];
log("do-lech-cham", { cal, off });
const tapOn = async (sel) => {
  if ((await ev(`(()=>{const e=document.querySelector(${JSON.stringify(sel)});if(!e)return 'null';e.scrollIntoView({block:'center'});return 'ok'})()`)) !== "ok") return false;
  await sleep(400);
  const p = JSON.parse(await ev(`(()=>{const r=document.querySelector(${JSON.stringify(sel)}).getBoundingClientRect();return JSON.stringify([(r.left+r.width/2)*devicePixelRatio,(r.top+r.height/2)*devicePixelRatio])})()`));
  sh(`adb shell input tap ${Math.round(p[0] + off[0])} ${Math.round(p[1] + off[1])}`); await sleep(900); return true;
};
const view = () => ev("[...document.querySelectorAll('.view.on')].map(v=>v.id).join(',')");
await tapOn(".tabs button[data-v=v-month]"); log("tap-lich", await view()); shot("03-lich-thang");
await tapOn(".tabs button[data-v=v-vk]"); log("tap-van-khan", await view()); shot("04-van-khan");
await tapOn(".tabs button[data-v=v-today]"); log("tap-hom-nay", await view());
await tapOn("#go-detail"); log("tap-chi-tiet", await view()); shot("05-chi-tiet-ngay");
sh("adb shell input keyevent KEYCODE_BACK"); await sleep(800); log("back-chi-tiet", await view());

// Xem theo tuổi: nhập 1996, phải có Hợp tuổi, Kỵ tuổi, Hợp làm, Nên tránh, Ngày đẹp sắp tới; chạm Xuất hành phải mở chi tiết
await tapOn("#go-tuoi"); log("tap-xem-tuoi", await view());
await ev("(()=>{const i=document.querySelector('#v-tuoi input');if(i){i.value='1996';i.form.requestSubmit?i.form.requestSubmit():i.form.dispatchEvent(new Event('submit',{cancelable:true}))}})()"); await sleep(800);
const tt = await ev("document.querySelector('#v-tuoi').innerText");
log("tuoi-co-muc", ["Hợp tuổi", "Kỵ tuổi", "Hợp làm", "Nên tránh", "Ngày đẹp sắp tới"].map((k) => k + ":" + String(tt).includes(k)));
shot("06-xem-tuoi");
await ev("window.scrollTo(0, 700)"); await sleep(400); shot("06b-xem-tuoi-duoi");
await ev("[...document.querySelectorAll('#v-tuoi button.tz-row')].find(b=>b.innerText.includes('Xuất hành')).setAttribute('data-t','xh')");
await tapOn("#v-tuoi button[data-t=xh]"); log("tap-xuat-hanh", await ev("(document.querySelector('#v-tuoi h2')||{}).innerText"));
shot("07-xuat-hanh");
await ev("document.querySelector('.tabs button[data-v=v-today]').click()"); await sleep(400);
log("nut-tuoi-hom-nay", await ev("document.getElementById('go-tuoi').textContent"));

// Thông báo: bật nhắc buổi sáng, đếm số lịch nhắc đã hẹn
await ev("document.getElementById('btn-remind').click()"); await sleep(500);
log("remind-truoc", await ev("[document.getElementById('r-morning').checked, document.getElementById('r-evening').checked]"));
await ev("if(!document.getElementById('r-morning').checked)document.getElementById('r-morning').click()"); await sleep(4000);
log("remind-status", await ev("document.getElementById('r-status').textContent"));
shot("08-nhac-ngay");
log("pending", await ev("capacitorLocalNotifications.LocalNotifications.getPending().then(r=>r.notifications.length+' | first: '+JSON.stringify(r.notifications[0]&&{t:r.notifications[0].title,at:r.notifications[0].schedule&&r.notifications[0].schedule.at}))"));
await ev("document.getElementById('r-close').click()");
log("plugins-moi", await ev("['Geolocation','Preferences','Share','Filesystem'].map(n=>n+':'+Capacitor.isPluginAvailable(n))"));
log("test-notif", await ev("Promise.race([new Promise(r=>setTimeout(()=>r('qua 8 giay'),8000)),capacitorLocalNotifications.LocalNotifications.schedule({notifications:[{id:7,title:'Hôm nay rằm tháng Mười một',body:'Ngày Tân Mùi. Giờ hoàng đạo: Dần, Mão, Tỵ, Thân, Tuất, Hợi.',channelId:'nhac-ngay',isExactNotification:false}]}).then(()=>'ok',e=>String(e))])")); // nếu máy ảo không trả lời thì bỏ qua sau 8 giây
await sleep(2500);
sh("adb shell cmd statusbar expand-notifications"); await sleep(2000); shot("09-thong-bao");
sh("adb shell cmd statusbar collapse"); await sleep(800);

log("console", consoleLines.slice(-40));
writeFileSync(`${OUT}/report.json`, JSON.stringify(report, null, 2));
ws.close();
